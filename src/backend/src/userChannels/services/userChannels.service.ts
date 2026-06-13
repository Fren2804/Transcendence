import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateUserChannelDto } from '../dto/create-userChannel.dto';
import { UpdateUserChannelDto } from '../dto/update-userChannel.dto';

@Injectable()
export class UserChannelsService {
  constructor(private prisma: PrismaService) {}

  async create(createUserChannelDto: CreateUserChannelDto) {
	return this.prisma.userChannel.create({
	  data: createUserChannelDto,
	});
  }

  async findAll() {
	return this.prisma.userChannel.findMany();
  }

  async findOne(idChannel: string, idUser: string) {
	const userChannel = await this.prisma.userChannel.findUnique({
	  where: {
		channelId_userId: {
		  channelId: idChannel,
		  userId: idUser,
		},
	  },
	});
	if (!userChannel) {
	  throw new AppException(ErrorCode.USER_CHANNEL_NOT_FOUND);
	}
	return userChannel;
  }

  async update(idChannel: string, idUser: string, idRole: number, updateUserChannelDto: UpdateUserChannelDto) {
	const userChannel = await this.prisma.userChannel.findUnique({
	  where: {
		channelId_userId: {
		  channelId: idChannel,
		  userId: idUser,
		},
	  },
	});
	if (!userChannel) {
	  throw new AppException(ErrorCode.USER_CHANNEL_NOT_FOUND);
	}
	return this.prisma.userChannel.update({
	  where: {
		channelId_userId: {
		  channelId: idChannel,
		  userId: idUser,
		},
	  },
	  data: {
		...updateUserChannelDto,
		roleId: idRole,
	  },
	});
  }

  async remove(idChannel: string, idUser: string) {
	await this.findOne(idChannel, idUser);
	return this.prisma.userChannel.delete({
	  where: {
		channelId_userId: {
		  channelId: idChannel,
		  userId: idUser,
		},
	  },
	});
  }
}
