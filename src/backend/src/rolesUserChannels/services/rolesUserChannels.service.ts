import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateRolesUserChannelDto } from '../dto/create-rolesUserChannel.dto';
import { UpdateRolesUserChannelDto } from '../dto/update-rolesUserChannel.dto';

@Injectable()
export class RolesUserChannelsService {
  constructor(private readonly prisma: PrismaService) {}

  //Creamos un rol de usuario en un canal
  async create(createRolesUserChannelDto: CreateRolesUserChannelDto) {
	return this.prisma.rolesUserChannel.create({
	  data: createRolesUserChannelDto,
	});
  }

  //Obtenemos todos los roles de usuario en canales
  async findAll() {
	return this.prisma.rolesUserChannel.findMany();
  }

  //Obtenemos un rol de usuario en un canal por su id
  async findOne(id: number) {
	const roleUserChannel = await this.prisma.rolesUserChannel.findUnique({
	  where: { id },
	});

	if (!roleUserChannel) {
	  throw new AppException(ErrorCode.ROLE_USER_CHANNEL_NOT_FOUND);
	}

	return roleUserChannel;
  }

  //Actualizamos un rol de usuario en un canal por su id
  async update(id: number, updateRolesUserChannelDto: UpdateRolesUserChannelDto) {
	const roleUserChannel = await this.prisma.rolesUserChannel.update({
	  where: { id },
	  data: updateRolesUserChannelDto,
	});

	if (!roleUserChannel) {
	  throw new AppException(ErrorCode.ROLE_USER_CHANNEL_NOT_FOUND);
	}

	return roleUserChannel;
  }

  //Eliminamos un rol de usuario en un canal por su id
  async remove(id: number) {
	const roleUserChannel = await this.prisma.rolesUserChannel.delete({
	  where: { id },
	});

	if (!roleUserChannel) {
	  throw new AppException(ErrorCode.ROLE_USER_CHANNEL_NOT_FOUND);
	}

	return roleUserChannel;
  }
}
