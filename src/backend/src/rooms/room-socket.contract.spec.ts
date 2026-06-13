import { AppException, ErrorCode } from '../common/exceptions';
import {
  buildRoomSocketErrorPayload,
  buildRoomSyncPayload,
  normalizeRoomChatPayload,
  normalizeRoomJoinPayload,
  normalizeRoomVotePayload,
} from './room-socket.contract';

describe('room-socket.contract', () => {
  it('normalizes join payloads from multiple socket shapes', () => {
    expect(normalizeRoomJoinPayload({ channelId: '  4b10d37e-3ed6-4a9b-9151-2f2a9209f54f ' })).toEqual(
      { channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f' },
    );
    expect(normalizeRoomJoinPayload({ data: { channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f' } })).toEqual(
      { channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f' },
    );
    expect(normalizeRoomJoinPayload(['{"channelId":"4b10d37e-3ed6-4a9b-9151-2f2a9209f54f"}'])).toEqual(
      { channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f' },
    );
    expect(normalizeRoomJoinPayload({})).toBeNull();
  });

  it('normalizes chat payloads and trims content', () => {
    expect(
      normalizeRoomChatPayload({
        channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
        content: '  Hello room  ',
      }),
    ).toEqual({
      channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
      content: 'Hello room',
    });

    expect(
      normalizeRoomChatPayload({
        data: {
          channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
          message: 'Hi',
        },
      }),
    ).toEqual({
      channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
      content: 'Hi',
    });

    expect(
      normalizeRoomChatPayload({
        channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
        content: ' ',
      }),
    ).toBeNull();
  });

  it('normalizes vote payloads with string or numeric song ids', () => {
    expect(
      normalizeRoomVotePayload({
        channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
        songId: '42',
      }),
    ).toEqual({
      channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
      songId: 42,
    });

    expect(
      normalizeRoomVotePayload({
        data: {
          channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
          voteSongId: 99,
        },
      }),
    ).toEqual({
      channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
      songId: 99,
    });

    expect(
      normalizeRoomVotePayload({
        channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
        songId: 0,
      }),
    ).toBeNull();
  });

  it('builds a stable sync payload with server timestamp', () => {
    const now = Date.now();
    const payload = buildRoomSyncPayload(
      {
        channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
        title: 'Room',
        frontImage: null,
        signedFrontImageUrl: null,
        nowPlaying: null,
        membersCount: 2,
        activeUsersCount: 1,
        syncState: null,
        messages: [],
        activePoll: null,
      },
      7,
      now,
    );

    expect(payload).toEqual({
      channelId: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f',
      listeningUsers: 7,
      serverNow: now,
      nowPlaying: null,
      syncState: null,
    });
  });

  it('normalizes socket errors into a stable payload', () => {
    expect(
      buildRoomSocketErrorPayload(
        new AppException(ErrorCode.INVALID_INPUT, undefined, 'Bad payload', { field: 'channelId' }),
        'JOIN_ROOM_FAILED',
        'Unable to join room',
      ),
    ).toEqual({
      code: ErrorCode.INVALID_INPUT,
      message: 'Bad payload',
      details: { field: 'channelId' },
    });
  });
});