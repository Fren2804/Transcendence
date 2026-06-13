import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { MediaService } from 'src/core/storage/media.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

const USER_PUBLIC_SELECT = {
	id: true,
	email: true,
	username: true,
	createdAt: true,
	updatedAt: true,
	firstName: true,
	lastName: true,
	birthDate: true,
	bio: true,
	avatarKey: true,
} as const;

@Injectable()
export class UsersService {
	constructor(
		private prisma: PrismaService,
		@Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
		private readonly media: MediaService,
	) {}

	private async withAvatarUrl<T extends { avatarKey?: string | null }>(
		user: T,
	): Promise<T & { avatarUrl: string }> {
		const avatarUrl = await this.media.resolveAvatarUrl(user.avatarKey);
		return { ...user, avatarUrl };
	}

	private async withAvatarUrls<T extends { avatarKey?: string | null }>(
		users: T[],
	): Promise<Array<T & { avatarUrl: string }>> {
		return Promise.all(users.map((user) => this.withAvatarUrl(user)));
	}

	async create(createUserDto: CreateUserDto, avatarFile?: Express.Multer.File) {
		let avatarKey = createUserDto.avatarKey;

		if (avatarFile) {
			avatarKey = await this.media.uploadFromFile(avatarFile, 'profiles');
		}

		try {
			const result = await this.prisma.client.$transaction(async (prisma) => {
				const user = await prisma.user.create({
					data: {
						...createUserDto,
						avatarKey,
					},
					select: USER_PUBLIC_SELECT,
				});

				const playlist = await prisma.playlist.create({
					data: {
						userId: user.id,
						title: user.username || user.email,
						fav: true,
						coverKey: '/src/assets/images/playlists/likedtrackslogo.png',
					},
				});

				const settings = await prisma.settings.create({
					data: {
						userId: user.id,
						theme: 'light',
						language: 'en',
						pushNotifications: false,
						emailNotifications: false,
					},
				});

				const historial = await prisma.historial.create({
					data: {
						id: user.id,
						userId: user.id,
					},
				});

				return {
					user,
					playlist,
					settings,
					historial,
				};
			});

			return {
				...result,
				user: await this.withAvatarUrl(result.user),
			};
		} catch (error) {
			if (avatarFile && avatarKey) {
				await this.media.deleteIfExists(avatarKey);
			}
			throw error;
		}
	}

	async findAll() {
		const users = await this.prisma.user.findMany({
			orderBy: { id: 'asc' },
			select: USER_PUBLIC_SELECT,
		});
		return this.withAvatarUrls(users);
	}

	async findTheRestOfTheUsers(userId: string) {
	const users = await this.prisma.user.findMany({
		where: {
			id: {
				not: userId,
			},
		},
		orderBy: {
			id: 'asc',
		},
		select: {
			id: true,
			username: true,
			avatarKey: true,
		},
	});

	return Promise.all(
		users.map(async (user) => ({
			...user,
			avatarUrl: await this.media.resolveAvatarUrl(
				user.avatarKey,
			),
		})),
	);
}

	async findOne(id: string) {
		const user = await this.prisma.user.findUnique({
			where: { id },
			select: USER_PUBLIC_SELECT,
		});
		if (!user) {
			throw new AppException(ErrorCode.USER_NOT_FOUND);
		}
		return this.withAvatarUrl(user);
	}

	async findMe(userId: string) {
		return this.findOne(userId);
	}

	async update(
		id: string,
		updateUserDto: UpdateUserDto,
		avatarFile?: Express.Multer.File,
	) {
		const user = await this.prisma.user.findUnique({
			where: { id },
			select: { id: true, avatarKey: true },
		});
		if (!user) {
			throw new AppException(ErrorCode.USER_NOT_FOUND);
		}

		let newAvatarKey: string | undefined;
		if (avatarFile) {
			newAvatarKey = await this.media.uploadFromFile(avatarFile, 'profiles');
		}

		const data = { ...updateUserDto };
		if (newAvatarKey) {
			data.avatarKey = newAvatarKey;
		}

		let updatedUser;
		try {
			updatedUser = await this.prisma.user.update({
				where: { id },
				data,
				select: USER_PUBLIC_SELECT,
			});
		} catch (error) {
			if (newAvatarKey) {
				await this.media.deleteIfExists(newAvatarKey);
			}

			if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
				throw new AppException(ErrorCode.USERNAME_ALREADY_IN_USE);
			}


			throw error;
		}

		if (newAvatarKey && user.avatarKey && user.avatarKey !== newAvatarKey) {
			await this.media.deleteIfExists(user.avatarKey);
		}

		return this.withAvatarUrl(updatedUser);
	}

	async updateMe(
		userId: string,
		updateUserDto: UpdateUserDto,
		avatarFile?: Express.Multer.File,
	) {
		return this.update(userId, updateUserDto, avatarFile);
	}

	async delete(id: string) {
		const user = await this.prisma.user.findUnique({
			where: { id },
			select: { id: true },
		});
		if (!user) {
			throw new AppException(ErrorCode.USER_NOT_FOUND);
		}
		const deletedUser = await this.prisma.user.delete({
			where: { id },
			select: USER_PUBLIC_SELECT,
		});
		await this.markUserAsDeleted(id);
		return this.withAvatarUrl(deletedUser);
	}

	async deleteMe(userId: string) {
		return this.delete(userId);
	}

	private async markUserAsDeleted(userId: string) {
		await this.cacheManager.set(`deleted_user:${userId}`, true);
	}
}
