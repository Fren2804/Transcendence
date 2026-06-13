# Frontend Implementation Prompt (English)

You are an expert engineering assistant. Implement a complete, production-ready frontend integration for the "music rooms" real-time module described below. Target stack: React + TypeScript (Vite), using Context + hooks, and socket.io-client. Follow DRY and KISS. Provide full, copy-pasteable files, tests where reasonable, and a short README with run/test steps.

Context
- Backend Socket.IO namespace: `/rooms`.
- Canonical Socket events (use these names; the backend keeps legacy aliases temporarily): `room.join`, `room.leave`, `room.chat.send`, `room.vote`, `room.ping`, `room.snapshot`, `room.state`, `room.error`.
- JWT authentication: send `auth.token = Bearer <JWT>` at the handshake (or Authorization header).
- `room.snapshot` = full initial UI payload (metadata, nowPlaying, messages, activePoll, syncState).
- `room.state` = lightweight realtime payload with `serverNow` for clock sync and `syncState` for vote/play state.
- `room.error` = `{ code, message, details }`. Treat `code` as the stable machine-readable value.

Deliverables (exact files)
1. `src/frontend/src/services/rooms.ts` — TypeScript module:
   - Initialize `socket.io-client` with token and optional `legacyMode`.
   - Exports: `initSocket(token, opts?)`, `joinRoom(channelId)`, `leaveRoom(channelId)`, `sendChat(channelId, content)`, `vote(channelId, songId)`, `ping()`, `disconnect()`.
   - Centralize listener registration/unregistration, input normalization, and error mapping.
   - Provide TypeScript types for `RoomSnapshot`, `RoomState`, `ChatMessage`, `PollState`, `SyncState`, etc.

2. `src/frontend/src/context/RoomsContext.tsx` — React Context (TSX):
   - Provide state: `currentChannelId`, `snapshot`, `state`, `messages[]`, `activePoll`, `listeningUsers`, `isJoined`, `errors`.
   - Provide actions calling `rooms.ts` API and expose optimistic updates where safe.
   - Subscribe to socket events and update context accordingly.

3. Hooks (TS): `useRooms.ts`, `useRoomState.ts`, `useChat.ts`, `useVoting.ts`, `useSyncPlayback.ts` — typed helpers to access context and encapsulate common logic.

4. Example components (TSX): `RoomPlayer.tsx`, `ChatBox.tsx`, `VotePanel.tsx`, `RoomCard.tsx` — minimal but complete examples showing usage.

5. `src/frontend/docs/frontend-rooms.md` — frontend integration guide (copyable snippets), quick-start, troubleshooting.

6. Basic unit tests for payload normalization and one lightweight integration test mocking socket events.

Requirements & rules
- Centralize input normalization in `rooms.ts`. Accept a few tolerant shapes but normalize once.
- Keep output contracts strict and canonical for context/hooks/components.
- Use socket.io-client reconnection defaults; expose a flag to toggle auto-reconnect.
- Implement `useSyncPlayback` to compute a local playhead from `serverNow` and `syncState.startedAt`.
- Map `room.error.code` values to typed exceptions or error objects the UI can use.
- Keep legacy compatibility optional via `legacyMode` only if needed.
- Provide JSDoc/TSDoc comments and example usage for each exported API.

Acceptance criteria
- Files compile under the frontend TypeScript config.
- Hooks and Context include clear types and short examples.
- README includes commands to install (use existing frontend `package.json`), start dev server, and run tests.
- Provide a short transition note describing alias deprecation plan and risk notes.

Work method
1. Generate the `rooms.ts` service with types and normalization logic.
2. Generate `RoomsContext` provider and main hooks.
3. Generate example components and the markdown guide.
4. Add lightweight tests for normalization and key flows.
5. Provide README for usage and Postman check steps.

Deliver the created files as ready-to-add patches and include brief usage examples.
