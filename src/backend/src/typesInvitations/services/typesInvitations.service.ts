import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateTypeInvitationDto } from '../dto/create-typesInvitation.dto';

@Injectable()
export class TypesInvitationsService {
  constructor(private readonly prisma: PrismaService) {}

  //Creamos un tipo de invitación
  async create(createTypeInvitationDto: CreateTypeInvitationDto) {
	return this.prisma.typesInvitation.create({
	  data: createTypeInvitationDto,
	});
  }

  //Obtenemos todos los tipos de invitación, ordenados por el id
  async findAll() {
	return this.prisma.typesInvitation.findMany({
	  orderBy: { id: 'asc' },
	});
  }

  //Obtenemos un tipo de invitación por su id
  async findOne(id: number) {
	const typeInvitation = await this.prisma.typesInvitation.findUnique({
	  where: { id },
	});

	if (!typeInvitation) {
	  throw new AppException(ErrorCode.TYPE_INVITATION_NOT_FOUND);
	}

	return typeInvitation;
  }

  async delete(id: number) {
	const typeInvitation = await this.prisma.typesInvitation.findUnique({
	  where: { id },
	});

	if (!typeInvitation) {
	  throw new AppException(ErrorCode.TYPE_INVITATION_NOT_FOUND);
	}

	return this.prisma.typesInvitation.delete({
	  where: { id },
	});
  }

}
