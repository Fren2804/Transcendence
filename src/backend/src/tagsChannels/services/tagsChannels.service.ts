import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateTagsChannelDto } from '../dto/create-tagsChannel.dto';
import { UpdateTagsChannelDto } from '../dto/update-tagsChannel.dto';

@Injectable()
export class TagsChannelsService {
  constructor(private prisma: PrismaService) {}

  async create(createTagsChannelDto: CreateTagsChannelDto) {
	return this.prisma.tagsChannel.create({
	  data: createTagsChannelDto,
	});
  }

  async findAll() {
	return this.prisma.tagsChannel.findMany();
  }

  async findOne(id: number) {
	const tagsChannel = await this.prisma.tagsChannel.findUnique({
	  where: { id },
	});
	if (!tagsChannel) {
	  throw new AppException(ErrorCode.TAG_CHANNEL_NOT_FOUND);
	}
	return tagsChannel;
  }

  async update(id: number, updateTagsChannelDto: UpdateTagsChannelDto) {
	await this.findOne(id);
	return this.prisma.tagsChannel.update({
	  where: { id },
	  data: updateTagsChannelDto,
	});
  }

  async remove(id: number) {
	await this.findOne(id);
	return this.prisma.tagsChannel.delete({
	  where: { id },
	});
  }
}
