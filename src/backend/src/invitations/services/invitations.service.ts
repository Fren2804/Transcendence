import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateInvitationDto } from '../dto/create-invitation.dto';
import { GetInvitationsQueryDto } from '../dto/get-invitations.dto';
import { GetInvitationsSendingQueryDto } from '../dto/get-invitations-sending.dto';
import { MediaService } from 'src/core/storage/media.service';

@Injectable()
export class InvitationsService {
  constructor(private readonly prisma: PrismaService, private readonly media: MediaService) {}

  async create(userIdInviter: string, createInvitationDto: CreateInvitationDto) {
	let existingInvitation;
	if (createInvitationDto.typeId === 1) {
		existingInvitation = await this.prisma.invitation.findFirst({
			where: {
				typeId: 1,
				OR: [
					{
						userIdInviter: userIdInviter,
						userIdInvitee: createInvitationDto.userIdInvitee,
					},
					{
						userIdInviter: createInvitationDto.userIdInvitee,
						userIdInvitee: userIdInviter,
					},
				],
			},
		});
	}

	if (createInvitationDto.typeId === 2) {
		existingInvitation = await this.prisma.invitation.findFirst({
			where: {
				typeId: 2,
				channelId: createInvitationDto.channelId,
				OR: [
					{
						userIdInviter: userIdInviter,
						userIdInvitee: createInvitationDto.userIdInvitee,
					},
					{
						userIdInviter: createInvitationDto.userIdInvitee,
						userIdInvitee: userIdInviter,
					},
				],
			},
		});
	}

	if (existingInvitation) {
	  throw new AppException(ErrorCode.INVITATION_ALREADY_EXISTS);
	}

	if (createInvitationDto.typeId === 1)
	{
		const friendship = await this.prisma.friendship.findFirst({
		where: {
			OR: [
			{
				user1Id: userIdInviter,
				user2Id: createInvitationDto.userIdInvitee,
			},
			{
				user1Id: createInvitationDto.userIdInvitee,
				user2Id: userIdInviter,
			},
			],
		},
		});

		if (friendship) {
			throw new AppException(ErrorCode.ALREADY_FRIENDS);
		}
	}

	return this.prisma.invitation.create({
	  data: { userIdInviter: userIdInviter, ...createInvitationDto,
	  },
	});
  }

  async findAll() {
	const invitations = await this.prisma.invitation.findMany({
		orderBy: { id: 'desc' },
		include: {
			userInviter: {
				select: {
					username: true,
					avatarKey: true,
				},
			},
			userInvitee: {
				select: {
					username: true,
					avatarKey: true,
				},
			},
			typeInvitation: {
				select: {
					type: true,
				},
			},
		},
	});

	return Promise.all(
		invitations.map(async (invitation) => ({
			...invitation,
			userInviter: {
				...invitation.userInviter,
				avatarUrl: await this.media.resolveAvatarUrl(
					invitation.userInviter.avatarKey,
				),
			},
			userInvitee: {
				...invitation.userInvitee,
				avatarUrl: await this.media.resolveAvatarUrl(
					invitation.userInvitee.avatarKey,
				),
			},
		})),
	);
}

  async findByUserIdInviter(userIdInviter: string, query: GetInvitationsSendingQueryDto) {
	const { typeId, page = 1, limit = 20 } = query;

	const skip = (page - 1) * limit;

	const where = {
		userIdInviter,
		...(typeId !== undefined && { typeId }),
	};

	const [data, total] = await Promise.all([
		this.prisma.invitation.findMany({
			where,
			orderBy: {
				createdAt: 'desc',
			},
			skip,
			take: limit,
			include: {
				userInvitee: {
					select: {
						id: true,
						username: true,
						avatarKey: true,
					},
				},
				typeInvitation: {
					select: {
						type: true,
					},
				},
			},
		}),

		this.prisma.invitation.count({
			where,
		}),
	]);

	const invitationsWithAvatar = await Promise.all(
		data.map(async (invitation) => ({
			...invitation,

			userInvitee: {
				...invitation.userInvitee,

				avatarUrl: await this.media.resolveAvatarUrl(
					invitation.userInvitee.avatarKey,
				),
			},
		})),
	);

	return {
		data: invitationsWithAvatar,
		total,
		page,
		limit,
	};
}

  async findByUserIdInvitee(userIdInvitee: string, query: GetInvitationsQueryDto) {
	const { typeId, page = 1, limit = 20 } = query;

	const skip = (page - 1) * limit;

	const where = {
		userIdInvitee,
		...(typeId !== undefined && { typeId }),
	};

	const [data, total] = await Promise.all([
		this.prisma.invitation.findMany({
			where,
			orderBy: {
				createdAt: 'desc',
			},
			skip,
			take: limit,
			include: {
				userInviter: {
					select: {
						id: true,
						username: true,
						avatarKey: true,
					},
				},
				typeInvitation: {
					select: {
						type: true,
					},
				},
			},
		}),

		this.prisma.invitation.count({
			where,
		}),
	]);

	const invitationsWithAvatar = await Promise.all(
		data.map(async (invitation) => ({
			...invitation,
			userInviter: {
				...invitation.userInviter,
				avatarUrl: await this.media.resolveAvatarUrl(
					invitation.userInviter.avatarKey,
				),
			},
		})),
	);

	return {
		data: invitationsWithAvatar,
		total,
		page,
		limit,
	};
}

  /*async findByUserIdInvitee(userIdInvitee: string) {
	return this.prisma.invitation.findMany({
	  where: { userIdInvitee },
	  orderBy: { id: 'asc' },
	});
  }*/

  async delete(id: number) {
	return this.prisma.invitation.delete({
	  where: { id },
	});
  }



}
