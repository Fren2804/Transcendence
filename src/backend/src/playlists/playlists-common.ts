import { PrismaService } from '../core/database/prisma/prisma.service';
import { AppException, ErrorCode } from '../common/exceptions';

export class PlaylistsCommon {

    
  static readonly OWNER_WITH_COUNT_INCLUDE = {
    owner: {
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
        bio: true,
        musicalPreferences: true,
      },
    },
    _count: {
      select: { songs: true },
    },
  };


  static readonly PLAYLIST_SONG_SELECT = {
    playlistId: true,
    songId: true,
    addedAt: true,
  };


  static async getPlaylistOrThrow(
    prisma: PrismaService,
    id: string,
  ) {
    const playlist = await prisma.playlist.findUnique({
      where: { id },
    });

    if (!playlist) {
      throw new AppException(ErrorCode.PLAYLIST_NOT_FOUND);
    }

    return playlist;
  }


  static async checkPlaylistOwnership(
    prisma: PrismaService,
    playlistId: string,
    userId: string,
    playlist?: any,
  ): Promise<void> {
    const pl =
      playlist ||
      (await prisma.playlist.findUnique({
        where: { id: playlistId },
      }));

    if (!pl) {
      throw new AppException(ErrorCode.PLAYLIST_NOT_FOUND);
    }

    if (pl.userId !== userId) {
      throw new AppException(ErrorCode.INSUFFICIENT_PERMISSIONS);
    }
  }
}
