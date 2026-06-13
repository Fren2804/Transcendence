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
import { TypesInvitationsService } from './services/typesInvitations.service';
import { CreateTypeInvitationDto } from './dto/create-typesInvitation.dto';
import { ApiOperation } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('types-invitations')
export class TypesInvitationsController {
  constructor(private readonly typesInvitationsService: TypesInvitationsService) {}

  @ApiOperation({ summary: 'Creamos un tipo de invitación' })
  @Post()
  create(@Body() createTypeInvitationDto: CreateTypeInvitationDto) {
	return this.typesInvitationsService.create(createTypeInvitationDto);
  }

  @ApiOperation({ summary: 'Obtenemos todos los tipos de invitación, ordenados por el id' })
  @Get()
  findAll() {
	return this.typesInvitationsService.findAll();
  }

  @ApiOperation({ summary: 'Obtenemos un tipo de invitación por su id' })
  @Get(':id')
  findOne(@Param('id') id: number) {
	return this.typesInvitationsService.findOne(id);
  }

  @ApiOperation({ summary: 'Eliminamos un tipo de invitación por su id' })
  @Delete(':id')
  delete(@Param('id') id: number) {
	return this.typesInvitationsService.delete(id);
  }


}