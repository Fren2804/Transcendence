import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreatePlaylistSongDto } from '../dto/create-playlistSong.dto';
import { MediaService } from 'src/core/storage/media.service';

@Injectable()
export class PlaylistSongsService {
	constructor(
		private prisma: PrismaService,
		private readonly media: MediaService,
	) {}

  async create(createPlaylistSongDto: CreatePlaylistSongDto) {
	try {
	return await this.prisma.playlistSong.create({
	  data: createPlaylistSongDto,
	});
	} catch (error) {
	  	console.log(error);
  		return error;
	}
  }

  async findAll() {
	return this.prisma.playlistSong.findMany({
	  orderBy: { playlistId: 'asc' },
	});
  }

  async findByPlaylistId(playlistId: string) {
	return this.prisma.playlistSong.findMany({
	  where: { playlistId },
	  orderBy: { songId: 'asc' },
	});
  }

  async isSongFavorite(userId: string, songId: number) {
  const favorite = await this.prisma.playlistSong.findFirst({
    where: {
      songId,
      playlist: {
        userId,
        fav: true,
      },
    },
  });

  return !!favorite;
}

  async findByPlaylistIdByAddedAt(playlistId: string, page: number = 1, limit: number = 20) {
	const skip = (page - 1) * limit;

	const [data, total] = await Promise.all([
	this.prisma.playlistSong.findMany({
		where: { playlistId },
		orderBy: { addedAt: 'desc' },
		skip,
		take: limit,
		include: {
		song: {
			select: {
			id: true,
			title: true,
			duration: true,
			songKey: true,
			coverKey: true,
			artist: {
				select: {
				name: true,
				},
			},
			musicGenre: {
				select: {
				name: true,
				},
			},
			},
		},
		},
	}),
	this.prisma.playlistSong.count({
		where: { playlistId },
	}),
	]);

	const dataWithUrls = await this.media.withSongUrlsList(data.map((row) => row.song));

	return {
		data: data.map((row, index) => ({
			...row,
			song: dataWithUrls[index],
		})),
		meta: {
		total,
		page,
		limit,
		totalPages: Math.ceil(total / limit),
		},
	};
	}

  async delete(playlistId: string, songId: number) {
	try {
	const playlistSong = await this.prisma.playlistSong.findUnique({
	  where: { playlistId_songId: { playlistId, songId } },
	});

	if (!playlistSong) {
	  throw new AppException(ErrorCode.PLAYLIST_SONG_NOT_FOUND);
	}

	return this.prisma.playlistSong.delete({
	  where: { playlistId_songId: { playlistId, songId } },
	});
	} catch (error) {
	  	console.log(error);
  		return error;
	}
  }

}
