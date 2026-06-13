import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateHistorialSongDto } from '../dto/create-historialSong.dto';
import { GetHistorialSongsQueryDto } from '../dto/get-songs-historials.dto';
import { MediaService } from 'src/core/storage/media.service';

@Injectable()
export class HistorialSongsService {
  constructor(private readonly prisma: PrismaService, private readonly media: MediaService) {}

  //Agregamos una canción al historial de un usuario
  async create(historialId: string, CreateHistorialSongDto: CreateHistorialSongDto) {
	return this.prisma.historialSong.create({
		data: {
			historialId,
			songId: CreateHistorialSongDto.songId,
			
		},
	});
  }

  //Obtenemos todas las canciones del historial de un usuario
  async findAll() {
	return this.prisma.historialSong.findMany({
	  orderBy: { historialId: 'asc' },
	});
  }

  //Obtenemos todas las canciones del historial de un usuario ordenadas por fecha de adición
  async findByUserIdByAddedAt(userId: string, query: GetHistorialSongsQueryDto) {
	const { page = 1, limit = 20 } = query;

	const skip = (page - 1) * limit;

	const [data, total] = await Promise.all([
		this.prisma.historialSong.findMany({
			where: {
				historial: {
					userId,
				},
			},
			orderBy: {
				playedAt: 'desc',
			},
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
		this.prisma.historialSong.count({
			where: {
				historial: {
					userId,
				},
			},
		}),
	]);

	const localSongs = data
		.map((item) => item.song)
		.filter((song): song is NonNullable<typeof song> => song !== null);

	const songsWithUrls = await this.media.withSongUrlsList(localSongs as any);

	const songByKey = new Map(
		songsWithUrls.map((song) => [song.songKey, song]),
	);

	const dataWithUrls = data.map((item) => {
		if (!item.song) return item;

		const songWithUrls = songByKey.get(item.song.songKey);

		return {
			...item,
			song: {
				...item.song,
				songUrl: songWithUrls?.songUrl ?? null,
				coverUrl: songWithUrls?.coverUrl ?? null,
			},
		};
	});

	return {
		data: dataWithUrls,
		total,
		page,
		limit,
	};
}

  //Eliminamos una canción del historial de un usuario
  async delete(id: number) {
	const historialSong = await this.prisma.historialSong.findFirst({
	  where: { id },
	});

	if (!historialSong) {
	  throw new AppException(ErrorCode.HISTORIAL_SONG_NOT_FOUND);
	}

	return this.prisma.historialSong.deleteMany({
	  where: { id },
	});
  }


}
