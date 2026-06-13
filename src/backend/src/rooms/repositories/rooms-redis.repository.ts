import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { RedisService } from 'src/core/cache/redis.service';
import type { PollOptionState, RoomChatMessage, RoomPollState } from '../types/room-realtime.types';

interface PollMeta {
  pollId: string;
  channelId: string;
  createdBy: string;
  createdAt: string;
  endsAt: string;
  status: 'active' | 'closed';
  options: Array<{ optionId: string; songId: number; label: string }>;
}

@Injectable()
export class RoomsRedisRepository {
  private static readonly ROOM_TTL_SECONDS = 60 * 60 * 4;
  private static readonly MESSAGE_TTL_SECONDS = 60 * 60 * 2;
  private static readonly MAX_MESSAGES = 100;

  constructor(private readonly redis: RedisService) {}

  private messagesKey(channelId: string): string {
    return `room:${channelId}:messages`;
  }

  private currentPollKey(channelId: string): string {
    return `room:${channelId}:poll:current`;
  }

  private pollMetaKey(channelId: string, pollId: string): string {
    return `room:${channelId}:poll:${pollId}:meta`;
  }

  private pollCountsKey(channelId: string, pollId: string): string {
    return `room:${channelId}:poll:${pollId}:counts`;
  }

  async appendMessage(channelId: string, message: RoomChatMessage): Promise<void> {
    await this.redis.lPush(this.messagesKey(channelId), JSON.stringify(message));
    await this.redis.lTrim(this.messagesKey(channelId), 0, RoomsRedisRepository.MAX_MESSAGES - 1);
    await this.redis.expire(this.messagesKey(channelId), RoomsRedisRepository.MESSAGE_TTL_SECONDS);
  }

  async getRecentMessages(channelId: string, limit = 30): Promise<RoomChatMessage[]> {
    const raw = await this.redis.lRange(this.messagesKey(channelId), 0, limit - 1);

    // Messages are prepended with LPUSH, so we reverse for chronological UI rendering.
    return raw
      .map((entry) => JSON.parse(entry) as RoomChatMessage)
      .reverse();
  }

  async startPoll(
    channelId: string,
    createdBy: string,
    options: Array<{ songId: number; label: string }>,
    durationSec: number,
  ): Promise<RoomPollState> {
    const pollId = randomUUID();
    const now = new Date();
    const endsAt = new Date(now.getTime() + durationSec * 1000);

    const normalizedOptions = options.map((option) => ({
      optionId: randomUUID(),
      songId: option.songId,
      label: option.label,
    }));

    const meta: PollMeta = {
      pollId,
      channelId,
      createdBy,
      createdAt: now.toISOString(),
      endsAt: endsAt.toISOString(),
      status: 'active',
      options: normalizedOptions,
    };

    await this.redis.set(this.currentPollKey(channelId), pollId, RoomsRedisRepository.ROOM_TTL_SECONDS);
    await this.redis.set(
      this.pollMetaKey(channelId, pollId),
      JSON.stringify(meta),
      RoomsRedisRepository.ROOM_TTL_SECONDS,
    );

    for (const option of normalizedOptions) {
      await this.redis.hSet(this.pollCountsKey(channelId, pollId), option.optionId, '0');
    }

    await this.redis.expire(this.pollCountsKey(channelId, pollId), RoomsRedisRepository.ROOM_TTL_SECONDS);

    return this.toPollState(meta, {});
  }

  async getActivePoll(channelId: string): Promise<RoomPollState | null> {
    const pollId = await this.redis.get(this.currentPollKey(channelId));
    if (!pollId) {
      return null;
    }

    const meta = await this.getPollMeta(channelId, pollId);
    if (!meta) {
      return null;
    }

    const countsMap = await this.redis.hGetAll(this.pollCountsKey(channelId, pollId));
    return this.toPollState(meta, countsMap);
  }

  private async getPollMeta(channelId: string, pollId: string): Promise<PollMeta | null> {
    const rawMeta = await this.redis.get(this.pollMetaKey(channelId, pollId));
    if (!rawMeta) {
      return null;
    }

    return JSON.parse(rawMeta) as PollMeta;
  }

  private toPollState(meta: PollMeta, countsMap: Record<string, string>): RoomPollState {
    const options: PollOptionState[] = meta.options.map((option) => ({
      optionId: option.optionId,
      songId: option.songId,
      label: option.label,
      votes: Number(countsMap[option.optionId] ?? 0),
    }));

    const totalVotes = options.reduce((sum, option) => sum + option.votes, 0);

    return {
      pollId: meta.pollId,
      channelId: meta.channelId,
      createdBy: meta.createdBy,
      createdAt: meta.createdAt,
      endsAt: meta.endsAt,
      status: meta.status,
      totalVotes,
      options,
    };
  }
}
