import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { TagsChannelsService } from './services/tagsChannels.service';
import { CreateTagsChannelDto } from './dto/create-tagsChannel.dto';
import { UpdateTagsChannelDto } from './dto/update-tagsChannel.dto';
import { ApiOperation } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('tagsChannels')
export class TagsChannelsController {
  constructor(private readonly tagsChannelsService: TagsChannelsService) {}

  @ApiOperation({ summary: 'Creamos una etiqueta para un canal' })
  @Post()
  create(@Body() createTagsChannelDto: CreateTagsChannelDto) {
	return this.tagsChannelsService.create(createTagsChannelDto);
  }

  @ApiOperation({ summary: 'Obtenemos todas las etiquetas de canales' })
  @Get()
  findAll() {
	return this.tagsChannelsService.findAll();
  }

  @ApiOperation({ summary: 'Obtenemos una etiqueta de canal por su id' })
  @Get(':id')
  findOne(@Param('id') id: number) {
	return this.tagsChannelsService.findOne(id);
  }
  
  @ApiOperation({ summary: 'Actualizamos una etiqueta de canal por su id' })
  @Patch(':id')
  update(@Param('id') id: number, @Body() updateTagsChannelDto: UpdateTagsChannelDto) {
	return this.tagsChannelsService.update(id, updateTagsChannelDto);
  }

  @ApiOperation({ summary: 'Eliminamos una etiqueta de canal por su id' })
  @Delete(':id')
  remove(@Param('id') id: number) {
	return this.tagsChannelsService.remove(id);
  }


}