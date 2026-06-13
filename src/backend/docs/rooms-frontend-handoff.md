# Frontend Handoff: Music Rooms Realtime Fixes

The room reload bug usually happens when the client misses the first realtime sync after entering a room. The backend now supports an explicit `room.state.request` event, so the frontend can ask for a fresh sync payload after join or reconnect instead of relying only on the initial push.

## What changed

- `room.state.request` is now available on the `/rooms` namespace.
- `room.state` is the canonical source for playback timing and vote counts.
- `room.presence.updated` now sends `listeningUsers`.
- The backend can return a fresh `room.state` whenever the frontend asks for it.

## What the frontend should do

1. Register socket listeners before emitting `room.join`.
2. After joining a room, emit `room.state.request` if you need a guaranteed fresh playback sync.
3. Use `room.state` as the source of truth for playback timing and vote counts.
4. Read `listeningUsers` from `room.presence.updated`, not `activeUsersCount`.
5. If the issue still appears, verify that the socket is initialized and connected before the join emit.

## Recommended flow

1. Open or reuse the `/rooms` socket with a valid JWT.
2. Attach listeners for `room.snapshot`, `room.state`, `room.chat.message`, `room.presence.updated`, and `room.error`.
3. Emit `room.join` with `{ channelId }`.
4. If playback sync feels stale or the UI mounted late, emit `room.state.request` with the same `channelId`.
5. Render from `room.snapshot`, then keep the UI synced with `room.state`.

## Bug fix checklist

- Ensure `init()` runs before any emit.
- Keep a single shared socket instance in the app.
- Do not depend on `room.presence.updated.activeUsersCount`.
- Do not treat `room.snapshot` as the only sync source after join.
- Prefer `room.state` after reconnects and tab switches.

## Short team note

The client bug is usually a timing issue, not a data issue. If the UI sometimes works only after a reload, the frontend should request `room.state` explicitly after join/reconnect and rely on `room.state` + `listeningUsers` as the canonical realtime data.