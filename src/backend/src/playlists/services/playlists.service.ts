import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { MediaService } from 'src/core/storage/media.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreatePlaylistDto } from '../dto/create-playlist.dto';
import { UpdatePlaylistDto } from '../dto/update-playlist.dto';
import { GetFavoriteQueryDto } from '../dto/favorite-playlist.dto';
import { GetPlaylistsQueryDto } from '../dto/get-playlists.dto';

@Injectable()
export class PlaylistsService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly media: MediaService,
	) {}


  async create(userdId: string, createPlaylistDto: CreatePlaylistDto) {
	const random = Math.floor(Math.random() * 24) + 1;

	const coverKey = createPlaylistDto.fav
		? `/src/assets/images/playlists/likedtrackslogo.png`
		: `/src/assets/images/playlists/${random}.png`;

	const playlist = await this.prisma.playlist.create({
		data: {
		...createPlaylistDto,
		fav: createPlaylistDto.fav ?? false,
		coverKey,
		userId: userdId,
		},
	});

	return this.media.withCoverUrl(playlist);
	}

  async findAll() {
	const playlists = await this.prisma.playlist.findMany({
	  orderBy: { id: 'asc' },
	});
	return this.media.withCoverUrls(playlists);
  }

  async findAllByTitle() {
	const playlists = await this.prisma.playlist.findMany({
	  orderBy: { title: 'asc' },
	});
	return this.media.withCoverUrls(playlists);
  }

  async getFavoriteSongs(userId: string, query: GetFavoriteQueryDto) {
	const {
		page = 1,
		limit = 20,
		order = 'desc',
		title,
	} = query;

	const skip = (page - 1) * limit;

	const playlist = await this.prisma.playlist.findFirst({
		where: {
		userId,
		fav: true,
		},
	});

	if (!playlist) {
		return {
		data: [],
		meta: {
			total: 0,
			page,
			limit,
			totalPages: 0,
			order,
			title: title ?? null,
		},
		};
	}

	const where: any = {
		playlistId: playlist.id,
	};

	if (title) {
		where.song = {
		title: {
			contains: title,
			mode: 'insensitive',
		},
		};
		query.order = 'asc';
	}

	let orderBy: any;


	orderBy = { addedAt: order };


	const [rows, total] = await Promise.all([
		this.prisma.playlistSong.findMany({
		where,
		orderBy,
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
				artist: true,
				musicGenre: true,
			},
			},
		},
		}),
		this.prisma.playlistSong.count({ where }),
	]);

	const data = rows.map((row) => ({
		addedAt: row.addedAt,
		...row.song,
	}));

	const dataWithUrls = await this.media.withSongUrlsList(data);

	return {
		data: dataWithUrls,
		meta: {
		total,
		page,
		limit,
		totalPages: Math.ceil(total / limit),
		order,
		title: title ?? null,
		playlistId: playlist.id,
		},
	};
	}

  async findAllPlaylistsUser(userId: string, query: GetPlaylistsQueryDto) {
	const { page = 1, limit = 20} = query;

	const skip = (page - 1) * limit;

	const [playlists, total] = await this.prisma.client.$transaction([
		this.prisma.client.playlist.findMany({
			where: {
				userId,
				fav: false,
			},
			skip,
			take: limit,
			orderBy: {
				title: 'asc',
			},
			select: {
				id: true,
				title: true,
				fav: true,
				coverKey: true,
				createdAt: true,

				user: {
					select: {
						username: true,
					},
				},

				_count: {
					select: {
						songs: true,
					},
				},
			},
		}),

		this.prisma.client.playlist.count({
			where: {
				userId,
				fav: false,
			},
		}),
	]);

	return {
		data: playlists.map((playlist) => ({
			id: playlist.id,
			title: playlist.title,
			fav: playlist.fav,
			coverKey: playlist.coverKey,
			createdAt: playlist.createdAt,
			username: playlist.user.username,
			songsCount: playlist._count.songs,
		})),
		meta: {
			total,
			page,
			limit,
			totalPages: Math.ceil(total / limit),
		},
	};
}

  async findAllByCreatedAt() {
	const playlists = await this.prisma.playlist.findMany({
	  orderBy: { createdAt: 'asc' },
	});
	return this.media.withCoverUrls(playlists);
  }

  async findOne(id: string) {
	const playlist = await this.prisma.playlist.findUnique({
	  where: { id },
	});

	if (!playlist) {
	  throw new AppException(ErrorCode.PLAYLIST_NOT_FOUND);
	}

	return this.media.withCoverUrl(playlist);
  }

  async update(id: string, updatePlaylistDto: UpdatePlaylistDto) {
	const playlist = await this.prisma.playlist.findUnique({
	  where: { id },
	});

	if (!playlist) {
	  throw new AppException(ErrorCode.PLAYLIST_NOT_FOUND);
	}

	const updated = await this.prisma.playlist.update({
	  where: { id },
	  data: updatePlaylistDto,
	});
	return this.media.withCoverUrl(updated);
  }

  async remove(id: string) {
	const playlist = await this.prisma.playlist.findUnique({
	  where: { id },
	});

	if (!playlist) {
	  throw new AppException(ErrorCode.PLAYLIST_NOT_FOUND);
	}

	const removed = await this.prisma.playlist.delete({
	  where: { id },
	});
	return this.media.withCoverUrl(removed);
  }
}
