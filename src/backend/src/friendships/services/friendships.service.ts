import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateFriendshipDto } from '../dto/create-friendship.dto';
import { GetFriendsQueryDto } from '../dto/get-friends.dto';
import { MediaService } from 'src/core/storage/media.service';

@Injectable()
export class FriendshipsService {
  constructor(private readonly prisma: PrismaService, private readonly media: MediaService) {}

  //Creamos una amistad entre dos usuarios
  async create(user1Id: string, createFriendshipDto: CreateFriendshipDto) {
	const { user2Id } = createFriendshipDto;

	const friendship1 = await this.prisma.friendship.create({
	  data: {
		user1Id,
		user2Id,
	  },
	});

	const friendship2 = await this.prisma.friendship.create({
	  data: {
		user1Id: user2Id,
		user2Id: user1Id,
	  },
	});

	return { friendship1, friendship2 };
  }

  //Obtenemos los amigos de un usuario con paginación
  /*async findFriends(query: GetFriendsQueryDto, userId: string) {
	const { page = 1, limit = 20} = query;

	const friendships = await this.prisma.friendship.findMany({
		where: {
		user1Id: userId,
		},
		include: {
		user2: true, // el amigo
		},
		orderBy: {
		user2: {
			username: 'asc',
		},
		},
		skip: (page - 1) * limit,
		take: limit,
	});

	return friendships;
	}*/

	async findFriends(user1Id: string, query: GetFriendsQueryDto) {
	const { page = 1, limit = 20 } = query;

	const friendships = await this.prisma.friendship.findMany({
		where: {
			user1Id,
		},
		include: {
			user2: {
				select: {
					id: true,
					username: true,
					avatarKey: true,
				},
			},
		},
		orderBy: {
			user2: {
				username: 'asc',
			},
		},
		skip: (page - 1) * limit,
		take: limit,
	});

	return Promise.all(
		friendships.map(async (friendship) => ({
			...friendship,
			user2: {
				...friendship.user2,
				avatarUrl: await this.media.resolveAvatarUrl(
					friendship.user2.avatarKey,
				),
			},
		})),
	);
}

  //Buscamos una amistad entre dos usuarios
  async findFriend(userId1: string, userId2: string) {
	const friendship = await this.prisma.friendship.findFirst({
	  where: {
		user1Id: userId1,
		user2Id: userId2,
	  },
	});

	return !!friendship;
  }

  //Eliminamos una amistad entre dos usuarios
  async remove(user1Id: string, user2Id: string) {
	const friendship1 = await this.prisma.friendship.deleteMany({
	  where: {
		user1Id,
		user2Id,
	  },
	});

	const friendship2 = await this.prisma.friendship.deleteMany({
	  where: {
		user1Id: user2Id,
		user2Id: user1Id,
	  },
	});

	return { friendship1, friendship2 };
  }

}
