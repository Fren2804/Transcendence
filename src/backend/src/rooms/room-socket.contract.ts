import { HttpException } from '@nestjs/common';
import { AppException } from '../common/exceptions';
import type { ChannelSyncState, RoomSnapshot } from './types/room-realtime.types';

export const ROOM_SOCKET_EVENTS = {
  join: 'room.join',
  joinLegacy: 'join_channel',
  joined: 'room.joined',
  leave: 'room.leave',
  leaveLegacy: 'leave_channel',
  left: 'room.left',
  chatSend: 'room.chat.send',
  chatSendLegacy: 'chat.send',
  chatSendVeryLegacy: 'chat_message',
  chatMessage: 'room.chat.message',
  chatMessageLegacy: 'chat_message',
  chatAck: 'room.chat.ack',
  chatAckLegacy: 'chat.ack',
  vote: 'room.vote',
  voteLegacy: 'vote_song',
  voteAck: 'room.vote.ack',
  voteAckLegacy: 'vote_song.ack',
  state: 'room.state',
  stateRequest: 'room.state.request',
  stateLegacy: 'sync_state',
  snapshot: 'room.snapshot',
  presenceUpdated: 'room.presence.updated',
  error: 'room.error',
  ping: 'room.ping',
  pingLegacy: 'ping',
  pong: 'pong',
  pongLegacy: 'room.pong',
  nextSongPrepared: 'next_song_prepared',
  playNewSong: 'play_new_song',
  newVoteOptions: 'new_vote_options',
} as const;

export interface RoomSocketErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export interface RoomJoinPayload {
  channelId: string;
}

export interface RoomLeavePayload {
  channelId: string;
}

export interface RoomChatPayload {
  channelId: string;
  content: string;
}

export interface RoomVotePayload {
  channelId: string;
  songId: number;
}

export interface RoomSyncPayload {
  channelId: string;
  listeningUsers: number;
  serverNow: number;
  nowPlaying: RoomSnapshot['nowPlaying'];
  syncState: ChannelSyncState | null;
}

export function normalizeRoomJoinPayload(payload: unknown): RoomJoinPayload | null {
  const channelId = readChannelId(payload);
  return channelId ? { channelId } : null;
}

export function normalizeRoomLeavePayload(payload: unknown): RoomLeavePayload | null {
  const channelId = readChannelId(payload);
  return channelId ? { channelId } : null;
}

export function normalizeRoomChatPayload(payload: unknown): RoomChatPayload | null {
  const channelId = readChannelId(payload);
  const content = readStringField(payload, ['content', 'message', 'text']);

  if (!channelId || content === null) {
    return null;
  }

  const trimmedContent = content.trim();
  if (!trimmedContent || trimmedContent.length > 500) {
    return null;
  }

  return {
    channelId,
    content: trimmedContent,
  };
}

export function normalizeRoomVotePayload(payload: unknown): RoomVotePayload | null {
  const channelId = readChannelId(payload);
  const songId = readNumberField(payload, ['songId', 'voteSongId', 'id']);

  if (!channelId || songId === null) {
    return null;
  }

  return {
    channelId,
    songId,
  };
}

export function buildRoomSyncPayload(
  snapshot: RoomSnapshot,
  listeningUsers = snapshot.activeUsersCount,
  serverNow = Date.now(),
): RoomSyncPayload {
  return {
    channelId: snapshot.channelId,
    listeningUsers,
    serverNow,
    nowPlaying: snapshot.nowPlaying,
    syncState: snapshot.syncState,
  };
}

export function buildRoomSocketErrorPayload(
  error: unknown,
  fallbackCode: string,
  fallbackMessage: string,
): RoomSocketErrorPayload {
  if (error instanceof AppException) {
    return normalizeHttpLikeError(error.getResponse(), fallbackCode, fallbackMessage);
  }

  if (error instanceof HttpException) {
    return normalizeHttpLikeError(error.getResponse(), fallbackCode, fallbackMessage);
  }

  if (error instanceof Error) {
    return {
      code: fallbackCode,
      message: error.message || fallbackMessage,
    };
  }

  return {
    code: fallbackCode,
    message: fallbackMessage,
  };
}

function normalizeHttpLikeError(
  response: unknown,
  fallbackCode: string,
  fallbackMessage: string,
): RoomSocketErrorPayload {
  if (typeof response === 'string') {
    return {
      code: fallbackCode,
      message: response,
    };
  }

  if (response && typeof response === 'object') {
    const typedResponse = response as {
      code?: unknown;
      message?: unknown;
      details?: unknown;
    };

    return {
      code: typeof typedResponse.code === 'string' ? typedResponse.code : fallbackCode,
      message:
        typeof typedResponse.message === 'string'
          ? typedResponse.message
          : fallbackMessage,
      details: typedResponse.details,
    };
  }

  return {
    code: fallbackCode,
    message: fallbackMessage,
  };
}

function readChannelId(payload: unknown): string | null {
  return readStringField(payload, ['channelId']);
}

function readStringField(payload: unknown, fieldNames: string[]): string | null {
  const record = readPayloadRecord(payload);
  if (!record) {
    return null;
  }

  const direct = findStringField(record, fieldNames);
  if (direct !== null) {
    return direct;
  }

  const nested = record.data;
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
    return findStringField(nested as Record<string, unknown>, fieldNames);
  }

  return null;
}

function readNumberField(payload: unknown, fieldNames: string[]): number | null {
  const record = readPayloadRecord(payload);
  if (!record) {
    return null;
  }

  const direct = findNumberField(record, fieldNames);
  if (direct !== null) {
    return direct;
  }

  const nested = record.data;
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
    return findNumberField(nested as Record<string, unknown>, fieldNames);
  }

  return null;
}

function readPayloadRecord(payload: unknown): Record<string, unknown> | null {
  const normalized = unwrapSocketPayload(payload);

  if (!normalized || typeof normalized !== 'object' || Array.isArray(normalized)) {
    return null;
  }

  return normalized as Record<string, unknown>;
}

function unwrapSocketPayload(payload: unknown): unknown {
  if (Array.isArray(payload)) {
    return payload.length > 0 ? unwrapSocketPayload(payload[0]) : null;
  }

  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    if (!trimmed) {
      return null;
    }

    try {
      return unwrapSocketPayload(JSON.parse(trimmed) as unknown);
    } catch {
      return trimmed;
    }
  }

  return payload;
}

function findStringField(
  record: Record<string, unknown>,
  fieldNames: string[],
): string | null {
  for (const fieldName of fieldNames) {
    const value = record[fieldName];
    if (typeof value !== 'string') {
      continue;
    }

    const trimmed = value.trim();
    if (trimmed) {
      return trimmed;
    }
  }

  return null;
}

function findNumberField(
  record: Record<string, unknown>,
  fieldNames: string[],
): number | null {
  for (const fieldName of fieldNames) {
    const value = record[fieldName];

    if (typeof value === 'number' && Number.isInteger(value) && value > 0) {
      return value;
    }

    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value);
      if (Number.isInteger(parsed) && parsed > 0) {
        return parsed;
      }
    }
  }

  return null;
}