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
import { UserChannelsService } from './services/userChannels.service';
import { CreateUserChannelDto } from './dto/create-userChannel.dto';
import { UpdateUserChannelDto } from './dto/update-userChannel.dto';
import { ApiOperation } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('user-channels')
export class UserChannelsController {
  constructor(private readonly userChannelsService: UserChannelsService) {}

  @ApiOperation({ summary: 'Crear una nueva relación entre usuario y canal' })
  @Post()
  create(@Body() createUserChannelDto: CreateUserChannelDto) {
	return this.userChannelsService.create(createUserChannelDto);
  }

  @ApiOperation({ summary: 'Obtener todas las relaciones entre usuarios y canales' })
  @Get()
  findAll() {
	return this.userChannelsService.findAll();
  }

  @ApiOperation({ summary: 'Obtener una relación específica entre usuario y canal' })
  @Get(':channelId/:userId')
  findOne(@Param('channelId') channelId: string, @Param('userId') userId: string) {
	return this.userChannelsService.findOne(channelId, userId);
  }

  @ApiOperation({ summary: 'Actualizar una relación específica entre usuario y canal' })
  @Patch(':channelId/:userId/:roleId')
  update(
	@Param('channelId') channelId: string,
	@Param('userId') userId: string,
	@Param('roleId') roleId: number,
	@Body() updateUserChannelDto: UpdateUserChannelDto,
  ) {
	return this.userChannelsService.update(channelId, userId, roleId, updateUserChannelDto);
  }

  @ApiOperation({ summary: 'Eliminar una relación específica entre usuario y canal' })
  @Delete(':channelId/:userId')
  remove(@Param('channelId') channelId: string, @Param('userId') userId: string) {
	return this.userChannelsService.remove(channelId, userId);
  }
}