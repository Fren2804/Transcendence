import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { HttpException, Logger, UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { AppException, ErrorCode } from 'src/common/exceptions';
import {
  buildRoomSocketErrorPayload,
  buildRoomSyncPayload,
  normalizeRoomChatPayload,
  normalizeRoomJoinPayload,
  normalizeRoomLeavePayload,
  normalizeRoomVotePayload,
  ROOM_SOCKET_EVENTS,
} from './room-socket.contract';
import { RoomsService } from './services/rooms.service';
import { WsJwtAuthGuard } from './guards/ws-jwt-auth.guard';
import { WsJoinRoomDto } from './dto/ws-join-room.dto';
import { WsLeaveRoomDto } from './dto/ws-leave-room.dto';
import { WsChatMessageDto } from './dto/ws-chat-message.dto';
import { WsVoteSongDto } from './dto/ws-vote-song.dto';
import type { RoomSnapshot } from './types/room-realtime.types';

interface SocketUserData {
  userId: string;
  email: string;
}

@WebSocketGateway({
  namespace: 'rooms',
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  },
})
export class ChannelGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(ChannelGateway.name);
  private readonly lifecycleTimers = new Map<
    string,
    { preEndTimer: NodeJS.Timeout; endTimer: NodeJS.Timeout }
  >();

  constructor(
    private readonly roomsService: RoomsService,
    private readonly wsJwtAuthGuard: WsJwtAuthGuard,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      await this.wsJwtAuthGuard.authenticateClient(client);

      const user = client.data.user as SocketUserData;
      const requestedRoomId = this.extractHandshakeRoomId(client);

      if (requestedRoomId) {
        await this.roomsService.getSnapshot(user.userId, requestedRoomId);
      }

      this.logger.log(`Socket connected: ${client.id}`);
    } catch (error) {
      this.emitSocketError(
        client,
        error,
        'UNAUTHORIZED',
        'Invalid websocket authentication or room access',
      );
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket): Promise<void> {
    const user = client.data.user as SocketUserData | undefined;
    const joinedChannels = client.data.joinedChannels as string[] | undefined;

    if (!user || !joinedChannels?.length) {
      return;
    }

    for (const channelId of joinedChannels) {
      try {
        const activeUsersCount = await this.roomsService.leaveRealtimeRoom(
          user.userId,
          channelId,
        );

        this.broadcastPresenceUpdate(channelId, activeUsersCount);

        if (activeUsersCount === 0) {
          this.clearSongLifecycle(channelId);
        }
      } catch (error) {
        this.logger.warn(
          `Disconnect cleanup failed for socket=${client.id} channel=${channelId}: ${String(error)}`,
        );
      }
    }
  }

  /**
   * Joins the socket to a channel room and pushes a full initial snapshot.
   * Frontend can render directly from this payload after a successful join.
   */
  @SubscribeMessage(ROOM_SOCKET_EVENTS.join)
  @UseGuards(WsJwtAuthGuard)
  async joinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: WsJoinRoomDto,
  ) {
    const user = client.data.user as SocketUserData;
    const normalizedPayload = normalizeRoomJoinPayload(payload);

    if (!normalizedPayload) {
      const socketError = this.emitSocketError(
        client,
        new AppException(
          ErrorCode.INVALID_INPUT,
          undefined,
          'Payload must contain channelId UUID. Example: {"channelId":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}',
        ),
        'INVALID_INPUT',
        'Invalid join room payload',
      );

      return {
        event: ROOM_SOCKET_EVENTS.error,
        data: socketError,
      };
    }

    const { channelId } = normalizedPayload;

    try {
      const snapshot = await this.roomsService.joinRealtimeRoom(
        user.userId,
        channelId,
      );

      await client.join(`channel:${channelId}`);

      const existing = (client.data.joinedChannels as string[] | undefined) ?? [];
      if (!existing.includes(channelId)) {
        client.data.joinedChannels = [...existing, channelId];
      }

      this.broadcastPresenceUpdate(channelId, snapshot.activeUsersCount);

      client.emit(ROOM_SOCKET_EVENTS.snapshot, snapshot);
      this.broadcastRoomState(snapshot);
      this.scheduleSongLifecycle(
        channelId,
        snapshot.nowPlaying,
        snapshot.syncState,
      );

      return {
        event: ROOM_SOCKET_EVENTS.joined,
        data: {
          channelId,
        },
      };
    } catch (error) {
      const socketError = this.emitSocketError(
        client,
        error,
        'JOIN_ROOM_FAILED',
        'Unable to join room',
      );

      return {
        event: ROOM_SOCKET_EVENTS.error,
        data: socketError,
      };
    }
  }

  @SubscribeMessage(ROOM_SOCKET_EVENTS.joinLegacy)
  @UseGuards(WsJwtAuthGuard)
  async joinChannel(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: WsJoinRoomDto,
  ) {
    return this.joinRoom(client, payload);
  }

  @SubscribeMessage(ROOM_SOCKET_EVENTS.stateRequest)
  @UseGuards(WsJwtAuthGuard)
  async requestRoomState(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: WsJoinRoomDto,
  ) {
    const user = client.data.user as SocketUserData;
    const normalizedPayload = normalizeRoomJoinPayload(payload);

    if (!normalizedPayload) {
      const socketError = this.emitSocketError(
        client,
        new AppException(
          ErrorCode.INVALID_INPUT,
          undefined,
          'Payload must contain channelId UUID. Example: {"channelId":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}',
        ),
        'INVALID_INPUT',
        'Invalid room state request payload',
      );

      return {
        event: ROOM_SOCKET_EVENTS.error,
        data: socketError,
      };
    }

    try {
      const snapshot = await this.roomsService.getSnapshot(
        user.userId,
        normalizedPayload.channelId,
      );

      const payload = buildRoomSyncPayload(snapshot, snapshot.activeUsersCount);
      client.emit(ROOM_SOCKET_EVENTS.state, payload);
      client.emit(ROOM_SOCKET_EVENTS.stateLegacy, payload);

      return {
        event: ROOM_SOCKET_EVENTS.state,
        data: payload,
      };
    } catch (error) {
      const socketError = this.emitSocketError(
        client,
        error,
        'STATE_REQUEST_FAILED',
        'Unable to load room state',
      );

      return {
        event: ROOM_SOCKET_EVENTS.error,
        data: socketError,
      };
    }
  }

  @SubscribeMessage(ROOM_SOCKET_EVENTS.pingLegacy)
  @UseGuards(WsJwtAuthGuard)
  async ping(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload?: unknown,
  ) {
    const user = client.data.user as SocketUserData;
    const response = {
      pong: true,
      timestamp: new Date().toISOString(),
      userId: user.userId,
      echo: payload ?? null,
    };

    client.emit(ROOM_SOCKET_EVENTS.pong, response);

    return {
      event: ROOM_SOCKET_EVENTS.pong,
      data: response,
    };
  }

  @SubscribeMessage(ROOM_SOCKET_EVENTS.ping)
  @UseGuards(WsJwtAuthGuard)
  async roomPing(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload?: unknown,
  ) {
    return this.ping(client, payload);
  }

  @SubscribeMessage(ROOM_SOCKET_EVENTS.leave)
  @UseGuards(WsJwtAuthGuard)
  async leaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: WsLeaveRoomDto,
  ) {
    const user = client.data.user as SocketUserData;
    const normalizedPayload = normalizeRoomLeavePayload(payload);

    if (!normalizedPayload) {
      const socketError = this.emitSocketError(
        client,
        new AppException(
          ErrorCode.INVALID_INPUT,
          undefined,
          'Payload must contain channelId UUID. Example: {"channelId":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}',
        ),
        'INVALID_INPUT',
        'Invalid leave room payload',
      );

      return {
        event: ROOM_SOCKET_EVENTS.error,
        data: socketError,
      };
    }

    try {
      await client.leave(`channel:${normalizedPayload.channelId}`);

      const joinedChannels = ((client.data.joinedChannels as string[] | undefined) ?? []).filter(
        (id) => id !== normalizedPayload.channelId,
      );
      client.data.joinedChannels = joinedChannels;

      const activeUsersCount = await this.roomsService.leaveRealtimeRoom(
        user.userId,
        normalizedPayload.channelId,
      );

      this.broadcastPresenceUpdate(normalizedPayload.channelId, activeUsersCount);

      if (activeUsersCount === 0) {
        this.clearSongLifecycle(normalizedPayload.channelId);
      }

      return {
        event: ROOM_SOCKET_EVENTS.left,
        data: {
          channelId: normalizedPayload.channelId,
        },
      };
    } catch (error) {
      const socketError = this.emitSocketError(
        client,
        error,
        'LEAVE_ROOM_FAILED',
        'Unable to leave room',
      );

      return {
        event: ROOM_SOCKET_EVENTS.error,
        data: socketError,
      };
    }
  }

  @SubscribeMessage(ROOM_SOCKET_EVENTS.leaveLegacy)
  @UseGuards(WsJwtAuthGuard)
  async leaveChannel(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: WsLeaveRoomDto,
  ) {
    return this.leaveRoom(client, payload);
  }

  @SubscribeMessage(ROOM_SOCKET_EVENTS.chatSend)
  @UseGuards(WsJwtAuthGuard)
  async sendChatMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: WsChatMessageDto,
  ) {
    const user = client.data.user as SocketUserData;
    const normalizedPayload = normalizeRoomChatPayload(payload);

    if (!normalizedPayload) {
      const socketError = this.emitSocketError(
        client,
        new AppException(
          ErrorCode.INVALID_INPUT,
          undefined,
          'Payload must contain channelId UUID and a non-empty content string up to 500 characters.',
        ),
        'INVALID_INPUT',
        'Invalid chat payload',
      );

      return {
        event: ROOM_SOCKET_EVENTS.error,
        data: socketError,
      };
    }

    try {
      const message = await this.roomsService.sendChatMessage(
        user.userId,
        normalizedPayload.channelId,
        normalizedPayload.content,
      );

      this.server.to(`channel:${normalizedPayload.channelId}`).emit(ROOM_SOCKET_EVENTS.chatMessage, message);
      this.server.to(`channel:${normalizedPayload.channelId}`).emit(ROOM_SOCKET_EVENTS.chatMessageLegacy, message);

      return {
        event: ROOM_SOCKET_EVENTS.chatAck,
        data: {
          messageId: message.id,
          channelId: normalizedPayload.channelId,
        },
      };
    } catch (error) {
      const socketError = this.emitSocketError(
        client,
        error,
        'CHAT_SEND_FAILED',
        'Unable to send chat message',
      );

      return {
        event: ROOM_SOCKET_EVENTS.error,
        data: socketError,
      };
    }
  }

  @SubscribeMessage(ROOM_SOCKET_EVENTS.chatSendLegacy)
  @UseGuards(WsJwtAuthGuard)
  async chatMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: WsChatMessageDto,
  ) {
    return this.sendChatMessage(client, payload);
  }

  @SubscribeMessage(ROOM_SOCKET_EVENTS.chatSendVeryLegacy)
  @UseGuards(WsJwtAuthGuard)
  async chatMessageVeryLegacy(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: WsChatMessageDto,
  ) {
    return this.sendChatMessage(client, payload);
  }

  @SubscribeMessage(ROOM_SOCKET_EVENTS.vote)
  @UseGuards(WsJwtAuthGuard)
  async voteSong(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: WsVoteSongDto,
  ) {
    const user = client.data.user as SocketUserData;
    const normalizedPayload = normalizeRoomVotePayload(payload);

    if (!normalizedPayload) {
      const socketError = this.emitSocketError(
        client,
        new AppException(
          ErrorCode.INVALID_INPUT,
          undefined,
          'Payload must contain channelId UUID and a positive songId.',
        ),
        'INVALID_INPUT',
        'Invalid vote payload',
      );

      return {
        event: ROOM_SOCKET_EVENTS.error,
        data: socketError,
      };
    }

    try {
      const voteResult = await this.roomsService.submitSongVote(
        user.userId,
        normalizedPayload.channelId,
        normalizedPayload.songId,
      );

      this.broadcastRoomState({
        channelId: normalizedPayload.channelId,
        playlistId: voteResult.playlistId,
        title: '',
        frontImage: null,
        signedFrontImageUrl: null,
        tag1: voteResult.tag1,
        tag2: voteResult.tag2,
        tag3: voteResult.tag3,
        nowPlaying: voteResult.nowPlaying,
        membersCount: 0,
        activeUsersCount: voteResult.activeUsersCount,
        syncState: voteResult.syncState,
        messages: [],
        activePoll: null,
      });

      return {
        event: ROOM_SOCKET_EVENTS.voteAck,
        data: {
          channelId: normalizedPayload.channelId,
          songId: normalizedPayload.songId,
        },
      };
    } catch (error) {
      const socketError = this.emitSocketError(
        client,
        error,
        'VOTE_FAILED',
        'Unable to submit vote',
      );

      return {
        event: ROOM_SOCKET_EVENTS.error,
        data: socketError,
      };
    }
  }

  @SubscribeMessage(ROOM_SOCKET_EVENTS.voteLegacy)
  @UseGuards(WsJwtAuthGuard)
  async voteSongLegacy(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: WsVoteSongDto,
  ) {
    return this.voteSong(client, payload);
  }

  private extractHandshakeRoomId(client: Socket): string | null {
    const authRoomId = client.handshake.auth?.roomId;
    if (typeof authRoomId === 'string' && authRoomId.trim()) {
      return authRoomId.trim();
    }

    const queryRoomId = client.handshake.query?.roomId;
    if (typeof queryRoomId === 'string' && queryRoomId.trim()) {
      return queryRoomId.trim();
    }

    return null;
  }

  private extractChannelIdFromPayload(payload: unknown): string | null {
    const direct = this.tryReadChannelIdFromObject(payload);
    if (direct) {
      return direct;
    }

    if (Array.isArray(payload) && payload.length > 0) {
      return this.extractChannelIdFromPayload(payload[0]);
    }

    if (typeof payload === 'string') {
      const trimmed = payload.trim();
      if (!trimmed) {
        return null;
      }

      if (this.isUuid(trimmed)) {
        return trimmed;
      }

      try {
        const parsed = JSON.parse(trimmed) as unknown;
        return this.extractChannelIdFromPayload(parsed);
      } catch {
        return null;
      }
    }

    return null;
  }

  private tryReadChannelIdFromObject(payload: unknown): string | null {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return null;
    }

    const directChannelId = (payload as { channelId?: unknown }).channelId;
    if (typeof directChannelId === 'string') {
      const trimmed = directChannelId.trim();
      if (this.isUuid(trimmed)) {
        return trimmed;
      }
    }

    const nestedData = (payload as { data?: unknown }).data;
    if (!nestedData || typeof nestedData !== 'object' || Array.isArray(nestedData)) {
      return null;
    }

    const nestedChannelId = (nestedData as { channelId?: unknown }).channelId;
    if (typeof nestedChannelId === 'string') {
      const trimmed = nestedChannelId.trim();
      if (this.isUuid(trimmed)) {
        return trimmed;
      }
    }

    return null;
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    );
  }

  private emitSocketError(
    client: Socket,
    error: unknown,
    fallbackCode: string,
    fallbackMessage: string,
  ): {
    code: string;
    message: string;
    details?: unknown;
  } {
    const payload = this.toSocketErrorPayload(error, fallbackCode, fallbackMessage);
    client.emit(ROOM_SOCKET_EVENTS.error, payload);
    this.logger.warn(
      `Socket error [${payload.code}] socket=${client.id} message=${payload.message}`,
    );
    return payload;
  }

  private toSocketErrorPayload(
    error: unknown,
    fallbackCode: string,
    fallbackMessage: string,
  ): {
    code: string;
    message: string;
    details?: unknown;
  } {
    return buildRoomSocketErrorPayload(error, fallbackCode, fallbackMessage);
  }

  private buildSyncStatePayload(snapshot: RoomSnapshot) {
    return buildRoomSyncPayload(snapshot);
  }

  private broadcastPresenceUpdate(channelId: string, activeUsersCount: number): void {
    this.server.to(`channel:${channelId}`).emit(ROOM_SOCKET_EVENTS.presenceUpdated, {
      channelId,
      listeningUsers: activeUsersCount,
    });
  }

  private broadcastRoomState(snapshot: RoomSnapshot): void {
    const payload = this.buildSyncStatePayload(snapshot);

    this.server.to(`channel:${snapshot.channelId}`).emit(ROOM_SOCKET_EVENTS.state, payload);
    this.server.to(`channel:${snapshot.channelId}`).emit(ROOM_SOCKET_EVENTS.stateLegacy, payload);
  }

  private scheduleSongLifecycle(
    channelId: string,
    nowPlaying: RoomSnapshot['nowPlaying'],
    syncState: RoomSnapshot['syncState'],
  ): void {
    if (!nowPlaying || !syncState) {
      return;
    }

    const songEndAt = syncState.startedAt + nowPlaying.duration * 1000;
    const preEndDelayMs = Math.max(0, songEndAt - Date.now() - 10_000);
    const endDelayMs = Math.max(0, songEndAt - Date.now());

    this.clearSongLifecycle(channelId);

    const preEndTimer = setTimeout(() => {
      void this.handlePreEndPhase(channelId, syncState.startedAt);
    }, preEndDelayMs);

    const endTimer = setTimeout(() => {
      void this.handleEndPhase(channelId, syncState.startedAt);
    }, endDelayMs);

    this.lifecycleTimers.set(channelId, { preEndTimer, endTimer });
  }

  private clearSongLifecycle(channelId: string): void {
    const timers = this.lifecycleTimers.get(channelId);
    if (!timers) {
      return;
    }

    clearTimeout(timers.preEndTimer);
    clearTimeout(timers.endTimer);
    this.lifecycleTimers.delete(channelId);
  }

  private async handlePreEndPhase(
    channelId: string,
    startedAt: number,
  ): Promise<void> {
    const lockAcquired = await this.roomsService.acquireLifecycleLock(
      channelId,
      'prepare',
      startedAt,
    );

    if (!lockAcquired) {
      return;
    }

    const preparedSongId = await this.roomsService.prepareNextSongFromVotes(channelId);

    if (!preparedSongId) {
      return;
    }

    this.server.to(`channel:${channelId}`).emit(ROOM_SOCKET_EVENTS.nextSongPrepared, {
      channelId,
      songId: preparedSongId,
    });
  }

  private async handleEndPhase(channelId: string, startedAt: number): Promise<void> {
    const lockAcquired = await this.roomsService.acquireLifecycleLock(
      channelId,
      'end',
      startedAt,
    );

    if (!lockAcquired) {
      return;
    }

    const state = await this.roomsService.playPreparedNextSong(channelId);

    if (!state || !state.syncState) {
      return;
    }

    this.server.to(`channel:${channelId}`).emit(ROOM_SOCKET_EVENTS.playNewSong, {
      channelId,
      nowPlaying: state.nowPlaying,
    });

    this.server.to(`channel:${channelId}`).emit(ROOM_SOCKET_EVENTS.newVoteOptions, {
      channelId,
      pollId: state.activePoll.pollId,
      endsAt: state.activePoll.endsAt,
      voteOptions: state.activePoll.options,
    });

    this.broadcastRoomState({
      channelId,
      playlistId: state.playlistId,
      title: '',
      frontImage: null,
      signedFrontImageUrl: null,
      tag1: state.tag1,
      tag2: state.tag2,
      tag3: state.tag3,
      nowPlaying: state.nowPlaying,
      membersCount: 0,
      activeUsersCount: state.activeUsersCount,
      syncState: state.syncState,
      messages: [],
      activePoll: state.activePoll,
    });

    this.scheduleSongLifecycle(channelId, state.nowPlaying, state.syncState);
  }
}
