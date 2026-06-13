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
import { FriendshipsService } from './services/friendships.service';
import { CreateFriendshipDto } from './dto/create-friendship.dto';
import { ApiOperation } from '@nestjs/swagger';
import { GetFriendsQueryDto } from './dto/get-friends.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';
import { UserId } from 'src/common/decorators/user-id.decorator';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('friendships')
export class FriendshipsController {
  constructor(private readonly friendshipsService: FriendshipsService) {}

  @ApiOperation({ summary: 'Creamos una amistad entre dos usuarios' })
  @Post()
  create(@UserId() userId: string, @Body() createFriendshipDto: CreateFriendshipDto) {
	return this.friendshipsService.create(userId, createFriendshipDto);
  }

  @ApiOperation({ summary: 'Obtenemos los amigos de un usuario con paginación' })
  @Get()
  findFriends(@UserId() userId: string, @Query() query: GetFriendsQueryDto) {
  return this.friendshipsService.findFriends(userId, query);
  }


  @ApiOperation({ summary: 'Buscamos una amistad entre dos usuarios' })
  @Get(':userId2')
  findFriend(@UserId() userId: string, @Param('userId2') userId2: string) {
	return this.friendshipsService.findFriend(userId, userId2);
  }

  @ApiOperation({ summary: 'Eliminamos una amistad entre dos usuarios' })
  @Delete(':userId')
  remove(@UserId() userId: string, @Param('userId2') userId2: string) {
	return this.friendshipsService.remove(userId, userId2);
  }

}