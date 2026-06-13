# Rooms Socket.IO - Guide Postman Desktop

This guide documents the Socket.IO contract for the `/rooms` namespace.

The backend is the source of truth, but the frontend should only rely on the canonical events below:

- `room.join`
- `room.leave`
- `room.chat.send`
- `room.vote`
- `room.state.request`
- `room.ping`
- `room.snapshot`
- `room.state`
- `room.error`

Legacy aliases are still accepted during the transition:

- `join_channel` -> `room.join`
- `leave_channel` -> `room.leave`
- `chat.send` and `chat_message` -> `room.chat.send`
- `vote_song` -> `room.vote`
- `ping` -> `room.ping`
- `sync_state` -> `room.state`

The backend also emits the legacy broadcast aliases for now, so existing clients keep working while new clients move to the canonical names.

## 1) Connection

1. Open a Socket.IO connection on the `/rooms` namespace.
2. Send the access token in the handshake:
   - `auth.token = Bearer <ACCESS_TOKEN>`
   - or the `Authorization` header
3. Connect.

Recommended URL:

```text
http://localhost:3000/rooms
```

## 2) Events to listen to

At minimum, the frontend should register these listeners:

- `room.error`
- `room.joined`
- `room.snapshot`
- `room.state`
- `room.state.request`
- `room.presence.updated`
- `room.chat.message`
- `room.chat.ack`
- `room.vote.ack`
- `room.left`

Useful transition listeners still emitted by the backend:

- `chat_message`
- `chat.ack`
- `vote_song.ack`
- `sync_state`
- `next_song_prepared`
- `play_new_song`
- `new_vote_options`

## 3) Recommended frontend flow

The simplest integration flow is:

1. Connect to `/rooms` with a valid JWT.
2. Emit `room.join` with `{ "channelId": "<uuid>" }`.
3. Wait for `room.joined` to confirm the room join.
4. Render the UI from `room.snapshot`.
5. If the UI needs a guaranteed fresh sync after join or reconnect, emit `room.state.request` with the same `channelId`.
6. Initialize playback timing from `room.state`.
7. Listen for `room.chat.message`, `room.presence.updated`, and `room.state` to keep the UI live.

The frontend should not need to know anything about Redis, locks, or lifecycle timers.

## 4) Join / leave

### room.join

Canonical emit:

```json
{
  "channelId": "55cf61b9-f988-4ead-b97e-b7713134091c"
}
```

What to expect:

- `room.joined` ack
- `room.snapshot` with the full initial room state
- `room.state` with the playback clock and current vote state
- `room.presence.updated` for the live member count in `listeningUsers`

### room.state.request

Canonical emit:

```json
{
  "channelId": "55cf61b9-f988-4ead-b97e-b7713134091c"
}
```

What to expect:

- a fresh `room.state` payload from the backend
- the same canonical `room.state` shape used for playback timing and vote counts

### room.leave

Canonical emit:

```json
{
  "channelId": "55cf61b9-f988-4ead-b97e-b7713134091c"
}
```

What to expect:

- `room.left` ack
- `room.presence.updated`

## 5) Chat

### room.chat.send

Canonical emit:

```json
{
  "channelId": "55cf61b9-f988-4ead-b97e-b7713134091c",
  "content": "Salut tout le monde"
}
```

What to expect:

- `room.chat.ack` for the sender
- `room.chat.message` for every socket joined to the room

The payload is normalized server-side, so the backend accepts a few tolerant shapes during the transition, but the frontend should always send the canonical object above.

## 6) Vote

### room.vote

Canonical emit:

```json
{
  "channelId": "55cf61b9-f988-4ead-b97e-b7713134091c",
  "songId": 42
}
```

What to expect:

- `room.vote.ack` for the sender
- `room.state` for every socket joined to the room

The `room.state` payload is the one the frontend should use to update vote counts and playback timing.

## 7) Playback state contract

### room.snapshot

This is the full initial state for the UI. It contains:

- room metadata
- `nowPlaying`
- recent messages
- active poll summary
- current sync state

The public `activePoll` is intentionally slim. It exposes only metadata and labels:

```json
{
  "pollId": "fe2fca80-ef78-4402-b4bc-28575fda8bb3",
  "endsAt": "2026-04-30T15:25:31.034Z",
  "status": "active",
  "totalVotes": 0,
  "options": [
    { "songId": 78, "label": "toccata-in-c-minor-bwv-911" },
    { "songId": 5, "label": "brandenburg-concerto-no-1-in-f-bwv-1046-2-adagio" },
    { "songId": 27, "label": "brandenburg-concerto-no-2-in-f-bwv-1047-2-andante" }
  ]
}
```

Vote counts stay in `room.state.syncState.voteOptions`, so the frontend does not have to reconcile duplicate vote data.

### room.state

This is the lightweight realtime playback payload. It contains:

```json
{
  "channelId": "55cf61b9-f988-4ead-b97e-b7713134091c",
  "listeningUsers": 12,
  "serverNow": 1714396800000,
  "nowPlaying": {
    "id": 42,
    "title": "Song title",
    "artist": "Artist",
    "duration": 180,
    "songKey": "rooms/song.mp3",
    "coverKey": null,
    "signedSongUrl": "https://...",
    "signedCoverUrl": null
  },
  "syncState": {
    "playingSongId": 42,
    "startedAt": 1714396785000,
    "preparedSongId": null,
    "voteOptions": [
      { "songId": 42, "votes": 3 },
      { "songId": 17, "votes": 1 },
      { "songId": 91, "votes": 0 }
    ]
  }
}
```

Frontend usage:

- compute clock drift from `serverNow`
- compute the current playhead from `syncState.startedAt` and the audio duration
- render vote counts directly from `syncState.voteOptions`

Important:

- `room.presence.updated` now exposes `listeningUsers`, not `activeUsersCount`.
- If the frontend misses the first realtime sync after joining, it should emit `room.state.request` and wait for the next `room.state` payload.

## 8) Errors

All Socket.IO errors are emitted as `room.error` with a stable payload:

```json
{
  "code": "INVALID_INPUT",
  "message": "Payload must contain channelId UUID. Example: {\"channelId\":\"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx\"}",
  "details": {}
}
```

The frontend should treat `code` as the stable machine-readable value and `message` as the user-facing fallback.

Common room-related codes to expect:

- `INVALID_INPUT`
- `UNAUTHORIZED`
- `CHANNEL_NOT_FOUND`
- `CHANNEL_ACCESS_DENIED`
- `INSUFFICIENT_PERMISSIONS`
- `POLL_NOT_ACTIVE`
- `INVALID_VOTE_OPTION`
- `JOIN_ROOM_FAILED`
- `LEAVE_ROOM_FAILED`
- `CHAT_SEND_FAILED`
- `VOTE_FAILED`

## 9) Quick Postman checklist

- Connect on `/rooms`
- Send a valid JWT in the handshake
- Listen to `room.error`, `room.snapshot`, `room.state`, `room.chat.message`
- Emit `room.join` with a UUID `channelId`
- Use `room.chat.send` to post chat
- Use `room.vote` to vote for the next song
- Use `room.leave` to leave the room

## 10) Two-user smoke check

1. Open two Socket.IO tabs in Postman.
2. Connect both tabs to `/rooms` with valid tokens.
3. Emit `room.join` from both tabs with the same `channelId`.
4. Verify both tabs receive `room.snapshot` and `room.state`.
5. Send `room.chat.send` from tab A.
6. Verify tab B receives `room.chat.message`.
7. Emit `room.vote` from either tab and verify both tabs receive `room.state`.

That is the recommended frontend integration path: one join emit, one snapshot listener, one state listener, and a small set of action emits.
