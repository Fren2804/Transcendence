import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateSettingsDto } from '../dto/create-settings.dto';
import { UpdateSettingsDto } from '../dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async create(createSettingsDto: CreateSettingsDto) {
	return this.prisma.settings.create({
	  data: createSettingsDto,
	});
  }

  async findByUserId(userId: string) {
	const settings = await this.prisma.settings.findUnique({
	  where: { userId },
	});
	if (!settings) {
	  throw new AppException(ErrorCode.SETTINGS_NOT_FOUND);
	}
	return settings;
  }

  async updateByUserId(userId: string, updateSettingsDto: UpdateSettingsDto) {
	const settings = await this.prisma.settings.findUnique({
	  where: { userId },
	});
	if (!settings) {
	  throw new AppException(ErrorCode.SETTINGS_NOT_FOUND);
	}
	return this.prisma.settings.update({
	  where: { userId },
	  data: updateSettingsDto,
	});
  }

  async deleteByUserId(userId: string) {
	const settings = await this.prisma.settings.findUnique({
	  where: { userId },
	});
	if (!settings) {
	  throw new AppException(ErrorCode.SETTINGS_NOT_FOUND);
	}
	return this.prisma.settings.delete({
	  where: { userId },
	});
  }

}
