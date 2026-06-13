import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { InvitationsService } from './services/invitations.service';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { ApiOperation } from '@nestjs/swagger';
import { GetInvitationsQueryDto } from './dto/get-invitations.dto';
import { GetInvitationsSendingQueryDto } from './dto/get-invitations-sending.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';
import { UserId } from 'src/common/decorators/user-id.decorator';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('invitations')
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @ApiOperation({ summary: 'Creamos una invitación' })
  @Post()
  create(@UserId() userId: string, @Body() createInvitationDto: CreateInvitationDto) {
	return this.invitationsService.create(userId, createInvitationDto);
  }

  @ApiOperation({ summary: 'Obtenemos todas las invitaciones' })
  @Get()
  findAll() {
	return this.invitationsService.findAll();
  }

  @ApiOperation({ summary: 'Obtenemos las invitaciones enviadas' })
  @Get('send')
  findByUserIdInviter(@UserId() userId: string, @Query() query: GetInvitationsSendingQueryDto) {
  return this.invitationsService.findByUserIdInviter(userId, query);
  }

  @ApiOperation({ summary: 'Obtenemos las invitaciones recibidas' })
  @Get('received')
  findByUserIdInvitee(@UserId() userId: string, @Query() query: GetInvitationsQueryDto) {
	return this.invitationsService.findByUserIdInvitee(userId, query);
  }

  @ApiOperation({ summary: 'Obtenemos las invitaciones que un usuario ha recibido' })
  @Get('received/:userId')
  findReceivedByUser(@Param('userId') userId: string, @Query() query: GetInvitationsQueryDto) {
	return this.invitationsService.findByUserIdInvitee(userId, query);
  }

  @ApiOperation({ summary: 'Eliminamos una invitación por su id' })
  @Delete(':id')
  delete(@Param('id') id: number) {
	return this.invitationsService.delete(id);
  }

}