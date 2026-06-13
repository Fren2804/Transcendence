import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { MediaService } from 'src/core/storage/media.service';
import { MailService } from 'src/mail/services/mail.service';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService, private readonly media: MediaService, private readonly mail: MailService) {}


  async getCurrentMonthStats(userId: string) {
	const now = new Date();

	const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
	const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

	const where = {
		historial: {
			userId,
		},
		songId: {
			not: null,
		},
		playedAt: {
			gte: startOfMonth,
			lt: startOfNextMonth,
		},
	};

	const songs = await this.prisma.historialSong.findMany({
		where,
		include: {
			song: {
				include: {
					artist: true,
					musicGenre: true,
				},
			},
		},
	});

	const localSongs = songs
	.map((item) => item.song)
	.filter((song): song is NonNullable<typeof song> => song !== null);

	const songsWithUrls = await this.media.withSongUrlsList(localSongs as any);

	const songByKey = new Map(
		songsWithUrls.map((song) => [song.songKey, song]),
	);

	const songMap = new Map();
	const artistMap = new Map();
	const genreMap = new Map();

	for (const item of songs) {
		if (!item.song) continue;

		const songWithUrls = songByKey.get(item.song.songKey);

		const song = {
			...item.song,
			songUrl: songWithUrls?.songUrl ?? null,
			coverUrl: songWithUrls?.coverUrl ?? null,
		};

		songMap.set(song.id, {
			song,
			plays: (songMap.get(song.id)?.plays ?? 0) + 1,
		});

		if (song.artist) {
			artistMap.set(song.artist.id, {
				artist: song.artist,
				plays: (artistMap.get(song.artist.id)?.plays ?? 0) + 1,
			});
		}

		if (song.musicGenre) {
			genreMap.set(song.musicGenre.id, {
				genre: song.musicGenre,
				plays: (genreMap.get(song.musicGenre.id)?.plays ?? 0) + 1,
			});
		}
	}

		return {
			totalSongs: songs.length,
			mostPlayedSong: [...songMap.values()].sort((a, b) => b.plays - a.plays)[0] ?? null,
			mostPlayedArtist: [...artistMap.values()].sort((a, b) => b.plays - a.plays)[0] ?? null,
			mostPlayedGenre: [...genreMap.values()].sort((a, b) => b.plays - a.plays)[0] ?? null,
		};
	}

async requestData(userId: string) {
	//console.log(`Data request received for user ${userId}`);

	const exportResult = await this.exportData(userId);
	const user = exportResult.user;

	const totalPlays = user.historial?.entries?.length ?? 0;

	const emailText = `
Hello ${user.username ?? 'user'},

We have received your request to export your listening history data.

Export summary:
- Username: ${user.username ?? 'N/A'}
- Export date: ${exportResult.exportedAt.toISOString()}
- Total historial entries: ${totalPlays}

Your listening history:

${
	user.historial?.entries?.length
		? user.historial.entries
				.map((entry, index) => {
					return `${index + 1}. ${entry.song?.title ?? 'Deleted song'}
   Artist: ${entry.song?.artist?.name ?? 'Unknown'}
   Genre: ${entry.song?.musicGenre?.name ?? 'Unknown'}
   Played at: ${entry.playedAt.toISOString()}`;
				})
				.join('\n\n')
		: 'No listening history found.'
}

Regards,
Transcendence Team
`.trim();

	await this.mail.send({
		to: user.email,
		subject: 'Transcendence - Your listening history export',
		text: emailText,
	});

	return {
		message: 'Data export generated. Confirmation email sent.',
	};
}

async exportData(userId: string) {
	const user = await this.prisma.user.findUnique({
		where: { id: userId },
		select: {
			email: true,
			username: true,
			historial: {
				select: {
					entries: {
						orderBy: {
							playedAt: 'desc',
						},
						take: 50,
						select: {
							songId: true,
							playedAt: true,
							song: {
								select: {
									title: true,
									artist: {
										select: { name: true },
									},
									musicGenre: {
										select: { name: true },
									},
								},
							},
						},
					},
				},
			},
		},
	});

	if (!user) {
		throw new AppException(ErrorCode.USER_NOT_FOUND);
	}

	return {
		exportedAt: new Date(),
		user,
	};
}


async requestDelete(userId: string) {
	const user = await this.prisma.user.findUnique({
		where: { id: userId },
		select: {
			id: true,
			email: true,
		},
	});

	if (!user) {
		throw new AppException(ErrorCode.USER_NOT_FOUND);
	}

	const deleteRequest = await this.prisma.deleteRequest.findUnique({
		where: {
			userId: user.id,
		},
	});

	const now = new Date();
	const fiveMinutes = 5 * 60 * 1000;

	let expires = false;

	if (deleteRequest)
	{
		if (deleteRequest.expiresAt.getTime() - now.getTime() <= fiveMinutes) {
			expires = true;
			await this.prisma.deleteRequest.delete({
				where: { id: deleteRequest.id }
			});
		}
	}

	let code;

	if (!deleteRequest || expires)
	{
		function generateCode() {
			return Array.from(
			  { length: 6 },
			  () => Math.floor(Math.random() * 10)
			).join("");
		  }
		
		code = generateCode();

		console.log(code);

		await this.prisma.deleteRequest.create({
		data: {
			userId: user.id,
			ping: code,
			expiresAt: new Date(Date.now() + 1000 * 60 * 30),
			},
		});
	}
	else
	{
		code = deleteRequest.ping;
	}

	await this.mail.send({
		to: user.email,
		subject: 'Confirm history deletion',
		text: `Confirm deletion with this code: ${code}`,
	});

	return {
		message: 'Deletion confirmation email sent.',
	};
}

async confirmDelete(userId: string, ping: string) {
	try {
		const request = await this.prisma.deleteRequest.findUnique({
			where: { userId }
		});

		console.log(request);

		if (!request || request.ping != ping || request.expiresAt < new Date()) {
			throw new AppException(ErrorCode.INVALID_PING);
		}

		await this.prisma.historialSong.deleteMany({
			where: { historialId: request.userId },
		});

		await this.prisma.deleteRequest.delete({
			where: { id: request.id },
		});

		return {
			message: 'Listening history deleted successfully.',
		};
		
	} catch (error) {
		console.log(error);
		return error;
	}
	
}

}
