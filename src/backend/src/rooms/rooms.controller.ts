import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiBody,
  ApiBearerAuth,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';
import { UserId } from 'src/common/decorators/user-id.decorator';
import { OptionalImageUploadPipe } from 'src/common/pipes/file-upload.pipes';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { RoomsService } from './services/rooms.service';

type UploadedImageFile = {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
};

@ApiTags('rooms')
@Controller('rooms')
@ApiBearerAuth('JWT')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  /**
   * Creates a persistent room (channel) and adds current user as owner.
   * Frontend can call this endpoint from a "Create room" form.
   */
  @Post('create')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new room' })
  @ApiOkResponse({ description: 'Returns created room card payload' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string', maxLength: 120 },
        playlistId: { type: 'integer', minimum: 1 },
        frontImageFile: { type: 'string', format: 'binary' },
        tag1: { type: 'integer', minimum: 1 },
        tag2: { type: 'integer', minimum: 1 },
        tag3: { type: 'integer', minimum: 1 },
      },
      required: ['title', 'playlistId'],
    },
  })
  @UseInterceptors(FileInterceptor('frontImageFile'))
  async createRoom(
    @UserId() userId: string,
    @Body() dto: CreateRoomDto,
    @UploadedFile(OptionalImageUploadPipe) frontImageFile?: UploadedImageFile,
  ) {
    return this.roomsService.createRoom(userId, dto, frontImageFile);
  }

  /**
   * Updates room metadata such as title, visual banner, tags, and now playing song.
   * Authorization is restricted to room managers (owner/admin role).
   */
  @Patch(':channelId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Patch room metadata' })
  @ApiParam({ name: 'channelId', type: String, description: 'Channel UUID' })
  @ApiOkResponse({ description: 'Returns the updated room metadata' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string', maxLength: 120 },
        playlistId: { type: 'integer', minimum: 1 },
        frontImageFile: { type: 'string', format: 'binary' },
        tag1: { type: 'integer', minimum: 1 },
        tag2: { type: 'integer', minimum: 1 },
        tag3: { type: 'integer', minimum: 1 },
      },
    },
  })
  @UseInterceptors(FileInterceptor('frontImageFile'))
  async updateRoom(
    @Param('channelId') channelId: string,
    @UserId() userId: string,
    @Body() dto: UpdateRoomDto,
    @UploadedFile(OptionalImageUploadPipe) frontImageFile?: UploadedImageFile,
  ) {
    return this.roomsService.updateRoom(userId, channelId, dto, frontImageFile);
  }

  /**
   * Deletes a room and all dependent membership links.
   * Authorization is restricted to room managers (owner/admin role).
   */
  @Delete(':channelId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete a room' })
  @ApiParam({ name: 'channelId', type: String, description: 'Channel UUID' })
  @ApiOkResponse({ description: 'Returns deletion confirmation payload' })
  async deleteRoom(@Param('channelId') channelId: string, @UserId() userId: string) {
    return this.roomsService.deleteRoom(userId, channelId);
  }

  /**
   * Returns every created room so frontend can power room discovery/search views.
   * Each card includes currently playing song, static member count, and live active users count.
   */
  @Get()
  @ApiOperation({ summary: 'List all created rooms' })
  @ApiOkResponse({
    description: 'All room cards with now-playing and live online counts',
  })
  async findRooms() {
    return this.roomsService.listRooms();
  }

  /**
   * Returns all state the frontend needs to render a room on initial load:
   * channel metadata, live counts, recent messages, and current poll state.
   */
  @Get(':channelId/snapshot')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get complete room snapshot for initial UI render' })
  @ApiParam({ name: 'channelId', type: String, description: 'Channel UUID' })
  @ApiOkResponse({
    description:
      'Initial room payload containing metadata, recent chat messages, and active poll state',
  })
  async getSnapshot(
    @Param('channelId') channelId: string,
    @UserId() userId: string,
  ) {
    const snapshot = await this.roomsService.getSnapshot(userId, channelId);

    // Simplify the HTTP snapshot response: remove signed URLs and
    // exclude currently playing song from vote options for clarity.
    const nowPlaying = snapshot.nowPlaying
      ? {
          id: snapshot.nowPlaying.id,
          title: snapshot.nowPlaying.title,
          artist: snapshot.nowPlaying.artist,
          duration: snapshot.nowPlaying.duration,
          songKey: snapshot.nowPlaying.songKey,
          coverKey: snapshot.nowPlaying.coverKey,
        }
      : null;

    const ss = snapshot.syncState;
    const syncState = ss
      ? {
          ...ss,
        }
      : null;

    return {
      channelId: snapshot.channelId,
      playlistId: snapshot.playlistId,
      title: snapshot.title,
      frontImage: snapshot.frontImage,
      tag1: snapshot.tag1,
      tag2: snapshot.tag2,
      tag3: snapshot.tag3,
      nowPlaying,
      membersCount: snapshot.membersCount,
      activeUsersCount: snapshot.activeUsersCount,
      syncState,
      messages: snapshot.messages,
      activePoll: snapshot.activePoll,
    };
  }

  @Post(':channelId/members')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Join room as current authenticated user' })
  @ApiParam({ name: 'channelId', type: String, description: 'Channel UUID' })
  @ApiOkResponse({ description: 'Returns created or existing membership for current user' })
  async addMember(
    @Param('channelId') channelId: string,
    @UserId() userId: string,
  ) {
    return this.roomsService.addMember(userId, channelId);
  }

  /**
   * Check if the current authenticated user is a member or admin of a specific room.
   * Returns membership status and role information.
   */
  @UseGuards(JwtAuthGuard)
  @Get(':channelId/member-status')
  @ApiOperation({ summary: 'Check if current user is member or admin of room' })
  @ApiParam({ name: 'channelId', type: String, description: 'Channel UUID' })
  @ApiOkResponse({
    description: 'Returns member status, admin status, and role',
    schema: {
      type: 'object',
      properties: {
        isMember: { type: 'boolean' },
        isAdmin: { type: 'boolean' },
        role: { type: 'string', nullable: true },
      },
    },
  })
  async getMemberStatus(
    @Param('channelId') channelId: string,
    @UserId() userId: string,
  ) {
    return this.roomsService.getUserMemberStatus(userId, channelId);
  }

  @Get(':channelId/isMember/:userId')
  @ApiOperation({ summary: 'Check if current user is member of the room' })
  async isMember(@Param('channelId') channelId: string, @Param('userId') userId: string) {
    return this.roomsService.isMembership(userId, channelId);
  }

  @Get(':channelId/channel')
  @ApiOperation({ summary: 'Get room metadata by channelId' })
  async getRoomById(@Param('channelId') channelId: string) {
    return this.roomsService.getRoomById(channelId);
  }
}


