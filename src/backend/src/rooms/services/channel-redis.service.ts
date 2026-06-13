import { Injectable } from '@nestjs/common';
import { AppException, ErrorCode } from 'src/common/exceptions';
import { RedisService } from 'src/core/cache/redis.service';
import type { ChannelSyncState } from '../types/room-realtime.types';

@Injectable()
export class ChannelRedisService {
  private static readonly CHANNEL_TTL_SECONDS = 60 * 60 * 4;

  constructor(private readonly redis: RedisService) {}

  private stateKey(channelId: string): string {
    return `channel:${channelId}:state`;
  }

  private votesKey(channelId: string): string {
    return `channel:${channelId}:votes`;
  }

  private votersKey(channelId: string): string {
    return `channel:${channelId}:voters`;
  }

  private membersKey(channelId: string): string {
    return `channel:${channelId}:members`;
  }

  private lifecycleLockKey(
    channelId: string,
    phase: 'prepare' | 'end',
    startedAt: number,
  ): string {
    return `channel:${channelId}:lifecycle-lock:${phase}:${startedAt}`;
  }

  async setChannelState(
    channelId: string,
    payload: {
      playingSongId: number;
      startedAt: number;
      voteSongIds: number[];
    },
    ttlSeconds = ChannelRedisService.CHANNEL_TTL_SECONDS,
  ): Promise<void> {
    const voteSongIds = this.normalizeVoteSongIds(payload.voteSongIds);
    const tx = this.redis.multi();

    tx.hSet(this.stateKey(channelId), 'playingSongId', String(payload.playingSongId));
    tx.hSet(this.stateKey(channelId), 'startedAt', String(payload.startedAt));
    tx.hSet(this.stateKey(channelId), 'voteSongIds', JSON.stringify(voteSongIds));
    tx.hDel(this.stateKey(channelId), 'preparedSongId');
    tx.expire(this.stateKey(channelId), ttlSeconds);

    tx.del(this.votesKey(channelId));
    tx.del(this.votersKey(channelId));

    for (const songId of voteSongIds) {
      tx.hSet(this.votesKey(channelId), String(songId), '0');
    }

    tx.expire(this.votesKey(channelId), ttlSeconds);
    tx.expire(this.votersKey(channelId), ttlSeconds);

    await tx.exec();
  }

  async getChannelState(channelId: string): Promise<ChannelSyncState | null> {
    const rawState = await this.redis.hGetAll(this.stateKey(channelId));

    if (!rawState.playingSongId || !rawState.startedAt) {
      return null;
    }

    const voteSongIds = this.parseVoteSongIds(rawState.voteSongIds);
    const countsMap = await this.redis.hGetAll(this.votesKey(channelId));
    const preparedSongId = rawState.preparedSongId
      ? Number(rawState.preparedSongId)
      : null;

    const playingSongId = Number(rawState.playingSongId);

    return {
      playingSongId,
      startedAt: Number(rawState.startedAt),
      preparedSongId,
      voteOptions: voteSongIds.map((songId) => ({
        songId,
        votes: Number(countsMap[String(songId)] ?? 0),
      })),
    };
  }

  async setPreparedNextSong(channelId: string, songId: number): Promise<void> {
    await this.redis.hSet(this.stateKey(channelId), 'preparedSongId', String(songId));
  }

  async getPreparedNextSong(channelId: string): Promise<number | null> {
    const raw = await this.redis.hGet(this.stateKey(channelId), 'preparedSongId');
    if (!raw) {
      return null;
    }

    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      return null;
    }

    return parsed;
  }

  async acquireLifecycleLock(
    channelId: string,
    phase: 'prepare' | 'end',
    startedAt: number,
    ttlSeconds = 20,
  ): Promise<boolean> {
    const token = `${Date.now()}:${Math.random()}`;
    return this.redis.setIfNotExists(
      this.lifecycleLockKey(channelId, phase, startedAt),
      token,
      ttlSeconds,
    );
  }

  async setUserVote(
    channelId: string,
    userId: string,
    songId: number,
  ): Promise<ChannelSyncState> {
    const state = await this.getChannelState(channelId);

    if (!state) {
      throw new AppException(
        ErrorCode.POLL_NOT_ACTIVE,
        undefined,
        'Channel sync state is not initialized',
      );
    }

    const isAllowedOption = state.voteOptions.some((option) => option.songId === songId);
    if (!isAllowedOption) {
      throw new AppException(ErrorCode.INVALID_VOTE_OPTION);
    }

    const votesKey = this.votesKey(channelId);
    const votersKey = this.votersKey(channelId);
    const nextVote = String(songId);
    const previousVote = await this.redis.hGet(votersKey, userId);

    if (previousVote !== nextVote) {
      const tx = this.redis.multi();

      if (previousVote) {
        tx.hIncrBy(votesKey, previousVote, -1);
      }

      tx.hSet(votersKey, userId, nextVote);
      tx.hIncrBy(votesKey, nextVote, 1);
      tx.expire(votesKey, ChannelRedisService.CHANNEL_TTL_SECONDS);
      tx.expire(votersKey, ChannelRedisService.CHANNEL_TTL_SECONDS);

      await tx.exec();
    }

    const updatedState = await this.getChannelState(channelId);
    if (!updatedState) {
      throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
    }

    return updatedState;
  }

  async getWinningSongId(channelId: string): Promise<number | null> {
    const state = await this.getChannelState(channelId);
    if (!state || !state.voteOptions.length) {
      return null;
    }

    let winner = state.voteOptions[0];

    for (const option of state.voteOptions) {
      if (option.votes > winner.votes) {
        winner = option;
      }
    }

    return winner.songId;
  }

  async addPresence(channelId: string, userId: string): Promise<number> {
    await this.redis.sAdd(this.membersKey(channelId), userId);
    await this.redis.expire(
      this.membersKey(channelId),
      ChannelRedisService.CHANNEL_TTL_SECONDS,
    );
    return this.redis.sCard(this.membersKey(channelId));
  }

  async removePresence(channelId: string, userId: string): Promise<number> {
    await this.redis.sRem(this.membersKey(channelId), userId);
    return this.redis.sCard(this.membersKey(channelId));
  }

  async getPresenceCount(channelId: string): Promise<number> {
    return this.redis.sCard(this.membersKey(channelId));
  }

  async purgeChannel(channelId: string): Promise<void> {
    const managedKeys = [
      this.stateKey(channelId),
      this.votesKey(channelId),
      this.votersKey(channelId),
    ];

    const legacyRoomKeys = await this.redis.keys(`room:${channelId}:*`);
    await this.redis.delMany([...managedKeys, ...legacyRoomKeys]);
  }

  private normalizeVoteSongIds(songIds: number[]): number[] {
    const normalized = [...new Set(songIds)].filter(
      (songId) => Number.isInteger(songId) && songId > 0,
    );

    if (normalized.length !== 3) {
      throw new AppException(
        ErrorCode.INVALID_INPUT,
        undefined,
        'Channel state requires exactly 3 distinct vote songs',
      );
    }

    return normalized;
  }

  private parseVoteSongIds(rawVoteSongIds: string | undefined): number[] {
    if (!rawVoteSongIds) {
      return [];
    }

    try {
      const parsed = JSON.parse(rawVoteSongIds) as unknown;
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed
        .map((songId) => Number(songId))
        .filter((songId) => Number.isInteger(songId) && songId > 0);
    } catch {
      return [];
    }
  }
  async purgePresenceOnly(channelId: string): Promise<void> {
    await this.redis.delMany([this.membersKey(channelId)]);
  }
}