import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from 'src/core/database/prisma/prisma.service';
import { AppException, ErrorCode } from 'src/common/exceptions';
import { RoomsRedisRepository } from '../repositories/rooms-redis.repository';
import type {
  ChannelSyncState,
  RoomChatMessage,
  RoomPollState,
  RoomSnapshot,
  RoomPollSummary,
  RoomTag,
} from '../types/room-realtime.types';
import { CreateRoomDto } from '../dto/create-room.dto';
import { UpdateRoomDto } from '../dto/update-room.dto';
import { RoomsStorageService } from './rooms-storage.service';
import { ChannelRedisService } from './channel-redis.service';
import { MusicProviderService } from './music-provider.service';

type UploadedImageFile = {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
};

type SongLike = {
  id: number;
  title: string;
  artist: {
    name: string;
  };
  duration: number;
  songKey: string;
  coverKey: string | null;
};

type PlaylistSongCandidate = {
  songId: number;
  title: string;
  artist: string;
};

type RoomChannel = {
  id: string;
  title: string;
  coverKey: string | null;
  playlistId: string;
  tag1: number | null;
  tag2: number | null;
  tag3: number | null;
  playingSong: SongLike | null;
  firstTag: RoomTag | null;
  secondTag: RoomTag | null;
  thirdTag: RoomTag | null;
  connectedUsers: Array<unknown>;
};

@Injectable()
export class RoomsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly roomsRedisRepository: RoomsRedisRepository,
    private readonly channelRedisService: ChannelRedisService,
    private readonly roomsStorageService: RoomsStorageService,
    private readonly musicProviderService: MusicProviderService,
  ) {}

  async createRoom(
    userId: string,
    dto: CreateRoomDto,
    frontImageFile?: UploadedImageFile,
  ) {
    const title = dto.title.trim();
    if (!title) {
      throw new AppException(
        ErrorCode.INVALID_INPUT,
        undefined,
        'Room title cannot be empty',
      );
    }

    const normalizedTags = await this.resolveOrCreateTags(dto.tag1, dto.tag2, dto.tag3);
    const playlist = await this.assertOwnedPlaylist(userId, dto.playlistId);
    const playlistSongs = await this.getOrderedPlaylistSongCandidates(playlist.id);

    if (!playlistSongs.length) {
      throw new AppException(
        ErrorCode.INVALID_INPUT,
        undefined,
        'Playlist must contain at least one song to create a room',
      );
    }

    if (playlistSongs.length < 3) {
      throw new AppException(
        ErrorCode.INVALID_INPUT,
        undefined,
        'Playlist must contain at least 3 songs to auto-start a poll',
      );
    }

    const firstPlaylistSongId = playlistSongs[0].songId;
    const autoPollOptions = this.pickRandomPollOptions(playlistSongs, 3);

    const ownerRole = await this.prisma.rolesUserChannel.upsert({
      where: { name: 'owner' },
      update: {},
      create: { name: 'owner' },
    });

    let uploadedFrontImageKey: string | undefined;

    if (frontImageFile) {
      uploadedFrontImageKey = await this.roomsStorageService.uploadRoomFrontImage(
        frontImageFile,
        frontImageFile.originalname,
        userId,
      );
    }

    let channel: RoomChannel | null = null;

    let autoStartedPoll: RoomPollState | null = null;

    try {
      channel = await this.prisma.channel.create({
        data: {
          title,
          coverKey: uploadedFrontImageKey ?? null,
          playingSongId: firstPlaylistSongId,
          tag1: normalizedTags.tag1,
          tag2: normalizedTags.tag2,
          tag3: normalizedTags.tag3,
          playlistId: playlist.id,
        },
        include: {
          firstTag: true,
          secondTag: true,
          thirdTag: true,
          connectedUsers: true,
          playingSong: {
            select: {
              id: true,
              title: true,
              artist: {
                select: {
                  name: true,
                },
              },
              duration: true,
              songKey: true,
              coverKey: true,
            },
          },
        },
      });

      await this.prisma.userChannel.create({
        data: {
          channelId: channel.id,
          userId,
          roleId: ownerRole.id,
        },
      });

      autoStartedPoll = await this.roomsRedisRepository.startPoll(
        channel.id,
        userId,
        autoPollOptions,
        45,
      );

      await this.channelRedisService.setChannelState(channel.id, {
        playingSongId: firstPlaylistSongId,
        startedAt: Date.now(),
        voteSongIds: autoPollOptions.map((option) => option.songId),
      });
    } catch (error) {
      if (channel) {
        await this.prisma.channel
          .delete({ where: { id: channel.id } })
          .catch(() => undefined);
      }

      if (uploadedFrontImageKey) {
        await this.roomsStorageService.deleteRoomFrontImage(uploadedFrontImageKey);
      }

      throw error;
    }

    if (!channel) {
      throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
    }

    const [signedFrontImageUrl, nowPlaying, syncState] = await Promise.all([
      this.roomsStorageService.generateSignedFrontImageUrl(channel.coverKey),
      this.buildNowPlaying(channel.playingSong),
      this.channelRedisService.getChannelState(channel.id),
    ]);

    return {
      channelId: channel.id,
      playlistId: playlist.id,
      title: channel.title,
      frontImage: channel.coverKey,
      signedFrontImageUrl,
      tag1: this.mapRoomTag(channel.firstTag),
      tag2: this.mapRoomTag(channel.secondTag),
      tag3: this.mapRoomTag(channel.thirdTag),
      nowPlaying,
      syncState,
      activePoll: this.toPublicPollSummary(autoStartedPoll),
      membersCount: 1,
      activeUsersCount: 0,
    };
  }

  async updateRoom(
    userId: string,
    channelId: string,
    dto: UpdateRoomDto,
    frontImageFile?: UploadedImageFile,
  ) {
    await this.assertCanManageRoom(userId, channelId);

    const existingChannel = await this.prisma.channel.findUnique({
      where: { id: channelId },
      select: {
        title: true,
        coverKey: true,
        playlistId: true,
      },
    });

    if (!existingChannel) {
      throw new AppException(ErrorCode.CHANNEL_NOT_FOUND);
    }

    const sanitizedTitle = dto.title?.trim();
    if (dto.title !== undefined && !sanitizedTitle) {
      throw new AppException(
        ErrorCode.INVALID_INPUT,
        undefined,
        'Room title cannot be empty',
      );
    }

    const normalizedTags = await this.resolveOrCreateTags(dto.tag1, dto.tag2, dto.tag3);

    let selectedPlaylistId: string | undefined;
    let nextPlayingSongId: number | undefined;
    let nextVoteOptions: Array<{ songId: number; label: string }> | undefined;

    if (dto.playlistId !== undefined) {
      const playlist = await this.assertOwnedPlaylist(userId, dto.playlistId);
      const playlistSongs = await this.getOrderedPlaylistSongCandidates(playlist.id);

      if (!playlistSongs.length) {
        throw new AppException(
          ErrorCode.INVALID_INPUT,
          undefined,
          'Playlist must contain at least one song to create a room',
        );
      }

      if (playlistSongs.length < 3) {
        throw new AppException(
          ErrorCode.INVALID_INPUT,
          undefined,
          'Playlist must contain at least 3 songs to reset room voting state',
        );
      }

      selectedPlaylistId = playlist.id;
      nextPlayingSongId = playlistSongs[0].songId;
      nextVoteOptions = this.pickRandomPollOptions(playlistSongs, 3);
    }

    let uploadedFrontImageKey: string | undefined;
    if (frontImageFile) {
      uploadedFrontImageKey = await this.roomsStorageService.uploadRoomFrontImage(
        frontImageFile,
        sanitizedTitle ?? existingChannel.title,
        userId,
      );
    }
    
    let updatedChannel;

    try {
      updatedChannel = await this.prisma.channel.update({
        where: { id: channelId },
        data: {
          title: sanitizedTitle,
          coverKey: uploadedFrontImageKey ?? undefined,
          playingSongId: nextPlayingSongId,
          tag1: normalizedTags.tag1,
          tag2: normalizedTags.tag2,
          tag3: normalizedTags.tag3,
          playlistId: selectedPlaylistId,
        },
        include: {
          firstTag: true,
          secondTag: true,
          thirdTag: true,
          playingSong: {
            select: {
              id: true,
              title: true,
              artist: {
                select: {
                  name: true,
                },
              },
              duration: true,
              songKey: true,
              coverKey: true,
            },
          },
          connectedUsers: true,
        },
      });

      if (nextPlayingSongId !== undefined && nextVoteOptions) {
        const pollCreatedBy = await this.resolvePollAuthorId(channelId);

        await Promise.all([
          this.channelRedisService.setChannelState(channelId, {
            playingSongId: nextPlayingSongId,
            startedAt: Date.now(),
            voteSongIds: nextVoteOptions.map((option) => option.songId),
          }),
          this.roomsRedisRepository.startPoll(
            channelId,
            pollCreatedBy,
            nextVoteOptions,
            45,
          ),
        ]);
      }
    } catch (error) {
      if (uploadedFrontImageKey) {
        await this.roomsStorageService.deleteRoomFrontImage(uploadedFrontImageKey);
      }

      throw error;
    }

    if (
      existingChannel.coverKey &&
      existingChannel.coverKey !== updatedChannel.coverKey
    ) {
      await this.roomsStorageService.deleteRoomFrontImage(existingChannel.coverKey);
    }

    const activePlaylist =
      selectedPlaylistId !== undefined
        ? { playlistId: selectedPlaylistId }
        : { playlistId: updatedChannel.playlistId };

    const [activeUsersCount, signedFrontImageUrl, nowPlaying] = await Promise.all([
      this.channelRedisService.getPresenceCount(channelId),
      this.roomsStorageService.generateSignedFrontImageUrl(updatedChannel.coverKey),
      this.buildNowPlaying(updatedChannel.playingSong),
    ]);

    return {
      channelId: updatedChannel.id,
      playlistId: activePlaylist?.playlistId ?? null,
      title: updatedChannel.title,
      frontImage: updatedChannel.coverKey,
      signedFrontImageUrl,
      tag1: this.mapRoomTag(updatedChannel.firstTag),
      tag2: this.mapRoomTag(updatedChannel.secondTag),
      tag3: this.mapRoomTag(updatedChannel.thirdTag),
      nowPlaying,
      membersCount: updatedChannel.connectedUsers.length,
      activeUsersCount,
    };
  }

  async deleteRoom(userId: string, channelId: string) {
    await this.assertCanManageRoom(userId, channelId);

    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
      select: {
        coverKey: true,
      },
    });

    if (!channel) {
      throw new AppException(ErrorCode.CHANNEL_NOT_FOUND);
    }

    await this.prisma.channel.delete({
      where: { id: channelId },
    });

    if (channel.coverKey) {
      await this.roomsStorageService.deleteRoomFrontImage(channel.coverKey);
    }

    await this.channelRedisService.purgeChannel(channelId);

    return {
      success: true,
      channelId,
    };
  }

  async listRooms() {
    const channels = await this.prisma.channel.findMany({
      include: {
        firstTag: true,
        secondTag: true,
        thirdTag: true,
        playingSong: {
          select: {
            id: true,
            title: true,
            artist: {
              select: {
                name: true,
              },
            },
            duration: true,
            songKey: true,
            coverKey: true,
          },
        },
        connectedUsers: true,
      },
      orderBy: [{ title: 'asc' }, { id: 'asc' }],
    });

    return Promise.all(
      channels.map(async (channel) => {
        const [activeUsersCount, signedFrontImageUrl, nowPlaying] = await Promise.all([
          this.channelRedisService.getPresenceCount(channel.id),
          this.roomsStorageService.generateSignedFrontImageUrl(channel.coverKey),
          this.buildNowPlaying(channel.playingSong),
        ]);

        return {
          channelId: channel.id,
          playlistId: channel.playlistId,
          title: channel.title,
          frontImage: channel.coverKey,
          signedFrontImageUrl,
          tag1: this.mapRoomTag(channel.firstTag),
          tag2: this.mapRoomTag(channel.secondTag),
          tag3: this.mapRoomTag(channel.thirdTag),
          nowPlaying,
          membersCount: channel.connectedUsers.length,
          activeUsersCount,
        };
      }),
    );
  }

  async getSnapshot(userId: string, channelId: string): Promise<RoomSnapshot> {
    const channel = await this.assertMembership(userId, channelId);

    await this.ensurePlaybackProgression(
      channelId,
      channel.playingSong?.duration,
    );

    const refreshedChannel = await this.assertMembership(userId, channelId);

    const [messages, activePoll, activeUsersCount, syncState] = await Promise.all([
      this.roomsRedisRepository.getRecentMessages(channelId),
      this.roomsRedisRepository.getActivePoll(channelId),
      this.channelRedisService.getPresenceCount(channelId),
      this.channelRedisService.getChannelState(channelId),
    ]);

    const [signedFrontImageUrl, nowPlaying] = await Promise.all([
      this.roomsStorageService.generateSignedFrontImageUrl(refreshedChannel.coverKey),
      this.buildNowPlaying(refreshedChannel.playingSong),
    ]);

    return {
      channelId: refreshedChannel.id,
      playlistId: refreshedChannel.playlistId,
      title: refreshedChannel.title,
      frontImage: refreshedChannel.coverKey,
      signedFrontImageUrl,
      tag1: this.mapRoomTag(refreshedChannel.firstTag),
      tag2: this.mapRoomTag(refreshedChannel.secondTag),
      tag3: this.mapRoomTag(refreshedChannel.thirdTag),
      nowPlaying,
      membersCount: refreshedChannel.connectedUsers.length,
      activeUsersCount,
      syncState,
      messages,
      activePoll: this.toPublicPollSummary(activePoll),
    };
  }

  async joinRealtimeRoom(userId: string, channelId: string): Promise<RoomSnapshot> {
    await this.assertMembership(userId, channelId);
    const activeUsersCount = await this.channelRedisService.addPresence(
      channelId,
      userId,
    );

    await this.syncListeningUsersCounter(channelId, activeUsersCount);
    return this.getSnapshot(userId, channelId);
  }

  async leaveRealtimeRoom(userId: string, channelId: string): Promise<number> {
    await this.assertMembership(userId, channelId);
    const activeUsersCount = await this.channelRedisService.removePresence(
      channelId,
      userId,
    );

    if (activeUsersCount > 0) {
      await this.syncListeningUsersCounter(channelId, activeUsersCount);
      return activeUsersCount;
    }

    // Do NOT delete the channel when the last realtime user leaves.
    // Keep the channel persistent in the database; only purge realtime
    // presence/state stored in Redis so the room can be reopened later.
    // Purge seulement la présence, pas le syncState ni le poll
    await this.channelRedisService.purgePresenceOnly(channelId);

    return 0;
  }

  async sendChatMessage(userId: string, channelId: string, content: string): Promise<RoomChatMessage> {
    await this.assertMembership(userId, channelId);

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true },
    });

    if (!user) {
      throw new AppException(ErrorCode.USER_NOT_FOUND);
    }

    const message: RoomChatMessage = {
      id: randomUUID(),
      channelId,
      userId,
      username: user.username ?? 'anonymous',
      content,
      timestamp: new Date().toISOString(),
    };

    await this.roomsRedisRepository.appendMessage(channelId, message);
    return message;
  }

  async addMember(userId: string, channelId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new AppException(ErrorCode.USER_NOT_FOUND);
    }

    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
      select: { id: true },
    });

    if (!channel) {
      throw new AppException(ErrorCode.CHANNEL_NOT_FOUND);
    }

    const role = await this.prisma.rolesUserChannel.upsert({
      where: { name: 'member' },
      update: {},
      create: { name: 'member' },
    });

    const membership = await this.prisma.userChannel.upsert({
      where: {
        channelId_userId: {
          channelId,
          userId,
        },
      },
      update: {},
      create: {
        channelId,
        userId,
        roleId: role.id,
      },
      include: {
        roleUserChannel: {
          select: {
            name: true,
          },
        },
      },
    });

    return {
      channelId,
      userId,
      role: membership.roleUserChannel.name,
    };
  }

  async getUserMemberStatus(userId: string, channelId: string) {
    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
      select: { id: true },
    });

    if (!channel) {
      throw new AppException(ErrorCode.CHANNEL_NOT_FOUND);
    }

    const membership = await this.prisma.userChannel.findUnique({
      where: {
        channelId_userId: {
          channelId,
          userId,
        },
      },
      include: {
        roleUserChannel: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!membership) {
      return {
        isMember: false,
        isAdmin: false,
        role: null,
      };
    }

    const roleName = membership.roleUserChannel.name.toLowerCase();
    const isAdmin = roleName === 'admin' || roleName === 'owner';

    return {
      isMember: true,
      isAdmin,
      role: membership.roleUserChannel.name,
    };
  }

  async submitSongVote(
    userId: string,
    channelId: string,
    songId: number,
  ): Promise<{
    playlistId: string;
    syncState: ChannelSyncState;
    activeUsersCount: number;
    tag1: RoomTag | null;
    tag2: RoomTag | null;
    tag3: RoomTag | null;
    nowPlaying: RoomSnapshot['nowPlaying'];
  }> {
    await this.assertMembership(userId, channelId);

    const [syncState, activeUsersCount, channel] = await Promise.all([
      this.channelRedisService.setUserVote(channelId, userId, songId),
      this.channelRedisService.getPresenceCount(channelId),
      this.prisma.channel.findUnique({
        where: { id: channelId },
        select: {
          playlistId: true,
          firstTag: true,
          secondTag: true,
          thirdTag: true,
          playingSong: {
            select: {
              id: true,
              title: true,
              artist: {
                select: {
                  name: true,
                },
              },
              duration: true,
              songKey: true,
              coverKey: true,
            },
          },
        },
      }),
    ]);

    if (!channel) {
      throw new AppException(ErrorCode.CHANNEL_NOT_FOUND);
    }

    return {
      playlistId: channel.playlistId,
      syncState,
      activeUsersCount,
      tag1: this.mapRoomTag(channel.firstTag),
      tag2: this.mapRoomTag(channel.secondTag),
      tag3: this.mapRoomTag(channel.thirdTag),
      nowPlaying: await this.buildNowPlaying(channel.playingSong),
    };
  }

  async acquireLifecycleLock(
    channelId: string,
    phase: 'prepare' | 'end',
    startedAt: number,
  ): Promise<boolean> {
    return this.channelRedisService.acquireLifecycleLock(
      channelId,
      phase,
      startedAt,
    );
  }

  async prepareNextSongFromVotes(channelId: string): Promise<number | null> {
    const winningSongId = await this.channelRedisService.getWinningSongId(channelId);

    if (!winningSongId) {
      return null;
    }

    await this.channelRedisService.setPreparedNextSong(channelId, winningSongId);
    return winningSongId;
  }

  async playPreparedNextSong(channelId: string): Promise<{
    channelId: string;
    playlistId: string;
    tag1: RoomTag | null;
    tag2: RoomTag | null;
    tag3: RoomTag | null;
    nowPlaying: RoomSnapshot['nowPlaying'];
    syncState: ChannelSyncState | null;
    activePoll: RoomPollSummary;
    activeUsersCount: number;
  } | null> {
    const preparedSongId =
      (await this.channelRedisService.getPreparedNextSong(channelId)) ??
      (await this.channelRedisService.getWinningSongId(channelId));

    if (!preparedSongId) {
      return null;
    }

    const [playlistLink, nextSong] = await Promise.all([
      this.prisma.channel.findUnique({
        where: { id: channelId },
        select: {
          playlistId: true,
          firstTag: true,
          secondTag: true,
          thirdTag: true,
        },
      }),
      this.prisma.song.findUnique({
        where: { id: preparedSongId },
        select: {
          id: true,
          title: true,
          artist: {
            select: {
              name: true,
            },
          },
          duration: true,
          songKey: true,
          coverKey: true,
        },
      }),
    ]);

    if (!playlistLink || !nextSong) {
      return null;
    }

    const playlistSongs = await this.getOrderedPlaylistSongCandidates(
      playlistLink.playlistId,
    );

    if (playlistSongs.length < 3) {
      return null;
    }

    const nextVoteOptions = this.pickRandomPollOptions(playlistSongs, 3);
    const pollCreatedBy = await this.resolvePollAuthorId(channelId);

    const [, , activePoll] = await Promise.all([
      this.prisma.channel
        .update({
          where: { id: channelId },
          data: { playingSongId: preparedSongId },
        })
        .catch(() => undefined),
      this.channelRedisService.setChannelState(channelId, {
        playingSongId: preparedSongId,
        startedAt: Date.now(),
        voteSongIds: nextVoteOptions.map((option) => option.songId),
      }),
      this.roomsRedisRepository.startPoll(
        channelId,
        pollCreatedBy,
        nextVoteOptions,
        45,
      ),
    ]);

    const [activeUsersCount, nowPlaying, syncState] = await Promise.all([
      this.channelRedisService.getPresenceCount(channelId),
      this.buildNowPlaying(nextSong),
      this.channelRedisService.getChannelState(channelId),
    ]);

    await this.syncListeningUsersCounter(channelId, activeUsersCount);

    return {
      channelId,
      playlistId: playlistLink.playlistId,
      tag1: this.mapRoomTag(playlistLink.firstTag),
      tag2: this.mapRoomTag(playlistLink.secondTag),
      tag3: this.mapRoomTag(playlistLink.thirdTag),
      nowPlaying,
      syncState,
      activePoll: this.toPublicPollSummary(activePoll)!,
      activeUsersCount,
    };
  }

  private toPublicPollSummary(
    poll: RoomPollState | null,
  ): RoomPollSummary | null {
    if (!poll) {
      return null;
    }

    return {
      pollId: poll.pollId,
      endsAt: poll.endsAt,
      status: poll.status,
      totalVotes: poll.totalVotes,
      options: poll.options.map((option) => ({
        songId: option.songId,
        label: option.label,
      })),
    };
  }

  private async assertCanManageRoom(userId: string, channelId: string) {
    const membership = await this.prisma.userChannel.findUnique({
      where: {
        channelId_userId: {
          channelId,
          userId,
        },
      },
      include: {
        roleUserChannel: true,
      },
    });

    if (!membership) {
      throw new AppException(ErrorCode.CHANNEL_ACCESS_DENIED);
    }

    const roleName = membership.roleUserChannel.name.toLowerCase();
    if (roleName !== 'owner' && roleName !== 'admin') {
      throw new AppException(ErrorCode.INSUFFICIENT_PERMISSIONS);
    }
  }

  private async assertOwnedPlaylist(userId: string, playlistId: string) {
    const playlist = await this.prisma.playlist.findUnique({
      where: { id: playlistId },
      select: { id: true, userId: true },
    });

    if (!playlist) {
      throw new AppException(ErrorCode.PLAYLIST_NOT_FOUND);
    }

    if (playlist.userId !== userId) {
      throw new AppException(
        ErrorCode.INSUFFICIENT_PERMISSIONS,
        undefined,
        'Only playlist owner can attach this playlist to a room',
      );
    }

    return playlist;
  }

  private async getOrderedPlaylistSongCandidates(
    playlistId: string,
  ): Promise<PlaylistSongCandidate[]> {
    const playlistSongs = await this.prisma.playlistSong.findMany({
      where: { playlistId },
      orderBy: [{ addedAt: 'asc' }, { songId: 'asc' }],
      select: {
        songId: true,
        song: {
        select: {
          title: true,
          artist: {
            select: {
              name: true,
            },
          },
        },
      },
      },
    });


    return playlistSongs.map((entry) => ({
      songId: entry.songId,
      title: entry.song.title,
      artist: entry.song.artist.name,
    }));
  }

  private pickRandomPollOptions(
    songs: PlaylistSongCandidate[],
    count: number,
  ): Array<{ songId: number; label: string }> {
    const shuffled = [...songs];

    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled.slice(0, count).map((song) => ({
      songId: song.songId,
      label: `${song.title} - ${song.artist}`,
    }));
  }

  private async buildNowPlaying(song: SongLike | null) {
    if (!song) {
      return null;
    }

    const [signedSongUrl, signedCoverUrl] = await Promise.all([
      this.musicProviderService.generateSignedSongUrl(song.songKey),
      song.coverKey
        ? this.musicProviderService.generateSignedCoverUrl(song.coverKey)
        : Promise.resolve(null),
    ]);

    return {
      id: song.id,
      title: song.title,
      artist: song.artist.name,
      duration: song.duration,
      songKey: song.songKey,
      coverKey: song.coverKey,
      signedSongUrl,
      signedCoverUrl,
    };
  }

  private mapRoomTag(tag: RoomTag | null): RoomTag | null {
    if (!tag) {
      return null;
    }

    return {
      id: tag.id,
      name: tag.name,
    };
  }

  private async resolveOrCreateTags(
    tag1?: number | null,
    tag2?: number | null,
    tag3?: number | null,
  ) {
    const requested = [tag1, tag2, tag3];
    const normalized: Array<number | null | undefined> = [tag1, tag2, tag3];

    const requestedTagIds = requested.filter((tag): tag is number => typeof tag === 'number');
    if (!requestedTagIds.length) {
      return {
        tag1,
        tag2,
        tag3,
      };
    }

    const existingTags = await this.prisma.tagsChannel.findMany({
      where: { id: { in: [...new Set(requestedTagIds)] } },
      select: { id: true },
    });

    const existingIdSet = new Set(existingTags.map((tag) => tag.id));

    for (let i = 0; i < requested.length; i += 1) {
      const requestedId = requested[i];
      if (typeof requestedId !== 'number') {
        continue;
      }

      if (existingIdSet.has(requestedId)) {
        normalized[i] = requestedId;
        continue;
      }

      // Front-oriented fallback: if a provided tag id does not exist,
      // create a safe placeholder tag and keep room creation/update successful.
      const createdTag = await this.prisma.tagsChannel.create({
        data: {
          name: `auto-tag-${requestedId}-${Date.now()}-${i}`,
        },
        select: { id: true },
      });

      normalized[i] = createdTag.id;
    }

    return {
      tag1: normalized[0],
      tag2: normalized[1],
      tag3: normalized[2],
    };
  }

  private async assertMembership(userId: string, channelId: string) {
    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
      select: {
        id: true,
        title: true,
        coverKey: true,
        playlistId: true,
        firstTag: true,
        secondTag: true,
        thirdTag: true,
        playingSong: {
          select: {
            id: true,
            title: true,
            artist: {
              select: {
                name: true,
              },
            },
            duration: true,
            songKey: true,
            coverKey: true,
          },
        },
        connectedUsers: true,
      },
    });

    if (!channel) {
      throw new AppException(ErrorCode.CHANNEL_NOT_FOUND);
    }

    const membership = await this.prisma.userChannel.findUnique({
      where: {
        channelId_userId: {
          channelId,
          userId,
        },
      },
    });

    if (!membership) {
      throw new AppException(ErrorCode.CHANNEL_ACCESS_DENIED);
    }

    return channel;
  }

  private async syncListeningUsersCounter(
    channelId: string,
    activeUsersCount: number,
  ): Promise<void> {
    await this.prisma.channel
      .update({
        where: { id: channelId },
        data: {
          listeningUsers: Math.max(0, activeUsersCount),
        },
      })
      .catch(() => undefined);
  }

  private async ensurePlaybackProgression(
    channelId: string,
    currentSongDurationSec?: number,
  ): Promise<void> {
    if (!currentSongDurationSec || currentSongDurationSec <= 0) {
      return;
    }

    const syncState = await this.channelRedisService.getChannelState(channelId);
    if (!syncState) {
      return;
    }

    const songEndAtMs = syncState.startedAt + currentSongDurationSec * 1000;
    if (Date.now() < songEndAtMs) {
      return;
    }

    const lockAcquired = await this.channelRedisService.acquireLifecycleLock(
      channelId,
      'end',
      syncState.startedAt,
    );

    if (!lockAcquired) {
      return;
    }

    await this.playPreparedNextSong(channelId);
  }

  private async resolvePollAuthorId(channelId: string): Promise<string> {
    const ownerMembership = await this.prisma.userChannel.findFirst({
      where: {
        channelId,
        roleUserChannel: {
          name: 'owner',
        },
      },
      select: {
        userId: true,
      },
    });

    if (ownerMembership?.userId) {
      return ownerMembership.userId;
    }

    const firstMembership = await this.prisma.userChannel.findFirst({
      where: { channelId },
      orderBy: { userId: 'asc' },
      select: { userId: true },
    });

    return firstMembership?.userId ?? 'system';
  }

  async isMembership(userId: string, channelId: string) {
    const membership = await this.prisma.userChannel.findUnique({
      where: {
        channelId_userId: {
          channelId,
          userId,
        },
      },
    });

    return !!membership;
  }

  async getRoomById(channelId: string) {
    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        firstTag: true,
        secondTag: true,
        thirdTag: true,
      },
    });

    if (!channel) {
      throw new AppException(ErrorCode.CHANNEL_NOT_FOUND);
    }

    const { coverKey, ...room } = channel;
    const coverUrl = await this.roomsStorageService.generateSignedFrontImageUrl(coverKey);

    return {
      ...room,
      coverUrl,
    };
  }

  

}



