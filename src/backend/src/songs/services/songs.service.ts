import { Injectable } from '@nestjs/common';
import { parseBuffer } from 'music-metadata';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { MediaService } from 'src/core/storage/media.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateSongDto } from '../dto/create-song.dto';
import { UpdateSongDto } from '../dto/update-song.dto';
import { ReplaceSongDto } from '../dto/replace-song.dto';
import { GetSongsQueryDto } from '../dto/get-songs-query.dto';

@Injectable()
export class SongsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
  ) {}

  //Creamos una cancion, tiene que existir el artista y el genero musical
  async create(
    createSongDto: CreateSongDto,
    trackFile?: Express.Multer.File,
    coverFile?: Express.Multer.File,
  ) {
    if (!trackFile || !coverFile) {
      throw new AppException(ErrorCode.MISSING_FILES);
    }

    const {
      artistId,
      genreId,
      track: _track,
      cover: _cover,
      ...rest
    } = createSongDto as CreateSongDto & { track?: string; cover?: string };
    const duration = await this.getTrackDuration(trackFile);

    let songKey: string | undefined;
    let coverKey: string | undefined;

    try {
      songKey = await this.media.uploadFromFile(trackFile, 'tracks');
      coverKey = await this.media.uploadFromFile(coverFile, 'covers');
    } catch (error) {
      if (songKey) {
        await this.media.deleteIfExists(songKey);
      }
      if (coverKey) {
        await this.media.deleteIfExists(coverKey);
      }
      throw error;
    }

    if (!songKey || !coverKey) {
      throw new AppException(ErrorCode.MISSING_FILES);
    }

    try {
      const song = await this.prisma.song.create({
        data: {
          ...rest,
          duration,
          songKey,
          coverKey,
          artist: {
            connect: { id: artistId },
          },
          musicGenre: {
            connect: { id: genreId },
          },
        },
      });

      return this.media.withSongUrls(song);
    } catch (error) {
      if (songKey) {
        await this.media.deleteIfExists(songKey);
      }
      if (coverKey) {
        await this.media.deleteIfExists(coverKey);
      }
      throw error;
    }
  }

  //Obtenemos todas las canciones con paginacion, ordenacion y filtrado por genero musical, duracion y busqueda por titulo o nombre del artista
  async findAll(query: GetSongsQueryDto) {
    const {
      page = 1,
      limit = 20,
      sortBy = 'title',
      order = 'asc',
      genreId,
      minDuration,
      maxDuration,
      search,
    } = query;

    if (
      minDuration !== undefined &&
      maxDuration !== undefined &&
      minDuration > maxDuration
    ) {
      throw new AppException(ErrorCode.INVALID_PARAMETER);
    }

    const skip = (page - 1) * limit;

    const where: any = {};

    if (genreId && genreId.length > 0) {
      where.genreId = {
        in: genreId,
      };
    }

    if (minDuration !== undefined || maxDuration !== undefined) {
      where.duration = {};

      if (minDuration !== undefined) {
        where.duration.gte = minDuration;
      }

      if (maxDuration !== undefined) {
        where.duration.lte = maxDuration;
      }
    }

    if (search) {
      if (sortBy === 'title') {
        where.title = {
          contains: search,
          mode: 'insensitive',
        };
      } else if (sortBy === 'artist') {
        where.artist = {
          name: {
            contains: search,
            mode: 'insensitive',
          },
        };
      }
    }

    let orderBy: any;

    if (sortBy === 'title') {
      orderBy = { title: order };
    } else {
      orderBy = {
        artist: {
          name: order,
        },
      };
    }

    const [data, total] = await Promise.all([
      this.prisma.song.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          artist: true,
          musicGenre: true,
        },
      }),
      this.prisma.song.count({ where }),
    ]);

    const dataWithUrls = await this.media.withSongUrlsList(data);

    return {
		data: dataWithUrls,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        sortBy,
        order,
        genreId: genreId ?? null,
        minDuration: minDuration ?? null,
        maxDuration: maxDuration ?? null,
        search: search ?? null,
      },
    };
  }


  //Obtenemos una cancion por su id, si no existe lanzamos una excepcion
  async findOne(id: number) {
  const song = await this.prisma.song.findUnique({
	    where: { id },
			select: {
				id: true,
				title: true,
				duration: true,
				songKey: true,
				coverKey: true,
				artist: {
					select: { name: true },
				},
        musicGenre: {
          select: { name: true },
        },
			},
	});

	if (!song) {
	  throw new AppException(ErrorCode.SONG_NOT_FOUND);
	}

  return this.media.withSongUrls(song);
  }

  //Obtenemos una cancion por su nombre, buscando por coincidencia parcial e ignorando mayusculas y minusculas, si no existe lanzamos una excepcion
  async findByTitle(title: string) {
    const song = await this.prisma.song.findMany({
      where: { title:
        {
          contains: title,
          mode: 'insensitive',
        }
       },
    });

    if (!song || song.length === 0) {
      throw new AppException(ErrorCode.SONG_NOT_FOUND);
    }

  return this.media.withSongUrlsList(song);
  }

  //Obtenemos todas las canciones de un artista, si no existe el artista lanzamos una excepcion
  async findByArtist(artistName: string) {
  const songs = await this.prisma.song.findMany({
		select: {
			id: true,
			title: true,
			duration: true,
			songKey: true,
			coverKey: true,
			artist: {
				select: { name: true },
			 },
		},
		where: { artist: { name: { contains: artistName, mode: 'insensitive' } } },
	});

	if (!songs || songs.length === 0) {
	  throw new AppException(ErrorCode.ARTIST_NOT_FOUND);
	}

  return this.media.withSongUrlsList(songs);
  }

  //Obtenemos todas las canciones de un genero musical, si no existe el genero musical lanzamos una excepcion
  async findByGenre(musicGenreName: string) {
  const songs = await this.prisma.song.findMany({
		select: {
			id: true,
			title: true,
			duration: true,
			songKey: true,
			coverKey: true,
			musicGenre: {
				select: { name: true },
			 },
		},
		where: { musicGenre: { name: { contains: musicGenreName, mode: 'insensitive' } } },
	});

	if (!songs || songs.length === 0) {
	  throw new AppException(ErrorCode.MUSIC_GENRE_NOT_FOUND);
	}

  return this.media.withSongUrlsList(songs);
  }


  //Actualizamos una cancion, si no existe lanzamos una excepcion
  async update(
    id: number,
    updateSongDto: UpdateSongDto,
    trackFile?: Express.Multer.File,
    coverFile?: Express.Multer.File,
  ) {
  const existing = await this.prisma.song.findUnique({
    where: { id },
    select: { id: true, songKey: true, coverKey: true },
  });
  if (!existing) {
    throw new AppException(ErrorCode.SONG_NOT_FOUND);
  }

  const newDuration = trackFile
    ? await this.getTrackDuration(trackFile)
    : undefined;

  let newSongKey: string | undefined;
  let newCoverKey: string | undefined;

  try {
    if (trackFile) {
      newSongKey = await this.media.uploadFromFile(trackFile, 'tracks');
    }
    if (coverFile) {
      newCoverKey = await this.media.uploadFromFile(coverFile, 'covers');
    }
  } catch (error) {
    if (newSongKey) {
      await this.media.deleteIfExists(newSongKey);
    }
    if (newCoverKey) {
      await this.media.deleteIfExists(newCoverKey);
    }
    throw error;
  }

  const { track: _track, cover: _cover, ...rest } =
    updateSongDto as UpdateSongDto & { track?: string; cover?: string };
  const data = {
    ...rest,
  } as UpdateSongDto & {
    songKey?: string;
    coverKey?: string;
    duration?: number;
  };
  if (newSongKey) {
    data.songKey = newSongKey;
    if (newDuration !== undefined) {
      data.duration = newDuration;
    }
  }
  if (newCoverKey) {
    data.coverKey = newCoverKey;
  }

  let updated;
  try {
    updated = await this.prisma.song.update({
      where: { id },
      data,
    });
  } catch (error) {
    if (newSongKey) {
      await this.media.deleteIfExists(newSongKey);
    }
    if (newCoverKey) {
      await this.media.deleteIfExists(newCoverKey);
    }
    throw error;
  }

  if (newSongKey && existing.songKey && existing.songKey !== newSongKey) {
    await this.media.deleteIfExists(existing.songKey);
  }
  if (newCoverKey && existing.coverKey && existing.coverKey !== newCoverKey) {
    await this.media.deleteIfExists(existing.coverKey);
  }

  return this.media.withSongUrls(updated);
  }

  async replace(
    id: number,
    replaceSongDto: ReplaceSongDto,
    trackFile?: Express.Multer.File,
    coverFile?: Express.Multer.File,
  ) {
    return this.update(id, replaceSongDto, trackFile, coverFile);
  }

  //Eliminamos una cancion, si no existe lanzamos una excepcion
  async remove(id: number) {
  await this.findOne(id);

  const deleted = await this.prisma.song.delete({
    where: { id },
  });
  return this.media.withSongUrls(deleted);
  }

  private async getTrackDuration(
    trackFile: Express.Multer.File,
  ): Promise<number> {
    if (!trackFile?.buffer || trackFile.size === 0) {
      throw new AppException(ErrorCode.MISSING_FILES);
    }

    const metadata = await parseBuffer(trackFile.buffer, trackFile.mimetype);
    const duration = metadata.format.duration;
    if (!duration || !Number.isFinite(duration)) {
      throw new AppException(ErrorCode.INVALID_AUDIO_FILE);
    }

    return Math.max(1, Math.round(duration));
  }
}
