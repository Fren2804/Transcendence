# Rooms Frontend Integration Guide (English)

Overview
- Purpose: guide a frontend developer to integrate the "music rooms" realtime feature (chat, vote, playback sync) using React + TypeScript + socket.io-client.
- Backend entrypoints: Socket.IO namespace `/rooms` and REST endpoints for room bootstrap/ membership.

Key concepts
- Socket.IO namespace `/rooms` isolates room events from other realtime features.
- Handshake: include `auth.token = Bearer <JWT>` (or `Authorization` header) in socket connection.
- The backend is authoritative: UI must rely on `room.snapshot` and `room.state` pushed by server.

Canonical events (client → server)
- `room.join` { channelId }
- `room.leave` { channelId }
- `room.chat.send` { channelId, content }
- `room.vote` { channelId, songId }
- `room.ping` { any }

Canonical events (server → client)
- `room.joined` (ack)
- `room.snapshot` (full initial payload)
- `room.state` (lightweight realtime state)
- `room.chat.message` (broadcast)
- `room.chat.ack`, `room.vote.ack` (acks)
- `room.presence.updated`
- `room.error` { code, message, details }

Quick integration flow
1. Connect socket to `http://<host>/rooms` with JWT in handshake.
2. Emit `room.join` with `{ channelId }`.
3. Wait for `room.joined` ack and `room.snapshot` to render initial UI.
4. Initialize playback using `room.state`'s `serverNow` and `syncState.startedAt`.
5. Listen to `room.state`, `room.chat.message`, `room.presence.updated`, `room.error`.

Computing local playhead (clock sync)
- `serverNow` is a server timestamp (ms). Compute local drift: `drift = Date.now() - serverNow`.
- Current playhead (ms) = `Date.now() - drift - syncState.startedAt`.
- Use `requestAnimationFrame` or a `setInterval(250ms)` to update UI.

Practical file layout (what you will create)
- `src/frontend/src/services/rooms.ts` — socket client, normalization, typed APIs.
- `src/frontend/src/context/RoomsContext.tsx` — provider for current room state and actions.
- `src/frontend/src/hooks/*` — `useRooms`, `useRoomState`, `useChat`, `useVoting`, `useSyncPlayback`.
- `src/frontend/src/components/*` — `RoomPlayer.tsx`, `ChatBox.tsx`, `VotePanel.tsx`, `RoomCard.tsx`.
- `src/frontend/docs/frontend-rooms.md` — condensed copy of this guide.

rooms.ts (example skeleton)
```ts
// src/services/rooms.ts
import { io, Socket } from 'socket.io-client';

export type RoomState = { /* ... */ };

let socket: Socket | null = null;

export function initSocket(token: string, opts: { legacyMode?: boolean } = {}) {
  if (socket) return socket;
  socket = io('/rooms', {
    auth: { token: `Bearer ${token}` },
    autoConnect: true,
  });
  return socket;
}

export async function joinRoom(channelId: string) {
  if (!socket) throw new Error('Socket not initialized');
  socket.emit('room.join', { channelId });
}

export function disconnect() {
  socket?.disconnect();
  socket = null;
}
```

RoomsContext (usage highlights)
- Provide `join(channelId)`, `leave()`, `sendChat(content)`, `vote(songId)`.
- Keep canonical types in context; do not expose raw socket events to components.

Hooks
- `useSyncPlayback(syncState)` — returns `{ playheadMs, isPlaying, timeLeftMs }` and updates frequently.
- `useChat()` — returns `messages[]` and `send(message)` wrapper.
- `useVoting()` — returns `options[]` and `submitVote(songId)`.

Error handling
- All socket errors come as `room.error` with `code` (machine value) and `message` (human).
- Map codes to actions:
  - `UNAUTHORIZED` → show login
  - `CHANNEL_ACCESS_DENIED` → call `POST /rooms/:channelId/members` or show request access
  - `INVALID_VOTE_OPTION` → refresh poll state
  - `POLL_NOT_ACTIVE` → notify user

Postman quick checklist
- Connect to `http://localhost:3000/rooms` and set handshake `auth.token = Bearer <JWT>`.
- Emit `room.join` with `{ channelId }`.
- Listen `room.snapshot`, `room.state`, `room.chat.message`, `room.error`.

Troubleshooting
- No chat on other clients: ensure both clients received `room.joined` and `room.snapshot` and are listening to `room.chat.message`.
- `INVALID_INPUT` or `id: undefined`: ensure the payload is a JSON object with `channelId` key.
- After reconnect, re-emit `room.join` to rejoin the Socket.IO room.

Best practices
- Centralize socket in one service to avoid multiple open connections.
- Keep server authoritative: reflect votes and play changes from `room.state`.
- Avoid optimistic UI for votes — show feedback then wait for `room.state`.
- Use virtualization for message lists in large rooms.

Quick code snippet: compute playhead
```ts
function computePlayhead(serverNow: number, startedAt: number) {
  const drift = Date.now() - serverNow;
  return Date.now() - drift - startedAt; // ms
}
```

If you want, I can now scaffold the `rooms.ts` and `RoomsContext.tsx` files in the frontend and add the short markdown guide to `src/frontend/docs`.
