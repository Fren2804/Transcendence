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
import { RolesUserChannelsService } from './services/rolesUserChannels.service';
import { CreateRolesUserChannelDto } from './dto/create-rolesUserChannel.dto';
import { UpdateRolesUserChannelDto } from './dto/update-rolesUserChannel.dto';
import { ApiOperation } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('roles-user-channels')
export class RolesUserChannelsController {
  constructor(private readonly rolesUserChannelsService: RolesUserChannelsService) {}

  @ApiOperation({ summary: 'Creamos un rol de usuario en un canal' })
  @Post()
  create(@Body() createRolesUserChannelDto: CreateRolesUserChannelDto) {
	return this.rolesUserChannelsService.create(createRolesUserChannelDto);
  }

  @ApiOperation({ summary: 'Obtenemos todos los roles de usuario en canales' })
  @Get()
  findAll() {
	return this.rolesUserChannelsService.findAll();
  }

  @ApiOperation({ summary: 'Obtenemos un rol de usuario en un canal por su id' })
  @Get(':id')
  findOne(@Param('id') id: number) {
	return this.rolesUserChannelsService.findOne(id);
  }

  @ApiOperation({ summary: 'Actualizamos un rol de usuario en un canal por su id' })
  @Patch(':id')
  update(@Param('id') id: number, @Body() updateRolesUserChannelDto: UpdateRolesUserChannelDto) {
	return this.rolesUserChannelsService.update(id, updateRolesUserChannelDto);
  }

  @ApiOperation({ summary: 'Eliminamos un rol de usuario en un canal por su id' })
  @Delete(':id')
  remove(@Param('id') id: number) {
	return this.rolesUserChannelsService.remove(id);
  }
}