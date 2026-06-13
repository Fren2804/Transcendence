# 🔌 WebSocket Implementation — Evaluation Guide

This document outlines the real-time functionality of the application, powered by Socket.IO. It guides evaluators and peers through the connection lifecycle, available events, and how to test the integration using Postman.

The implementation focuses on the `/rooms` namespace, which isolates room-related events (chat, voting, playback synchronization) from other real-time features.

## 1. Connection and Authentication

The backend is the single source of truth. To interact with the rooms, the client (or Postman) must connect to the dedicated namespace and provide authentication.

- **Connection URL:** `http://localhost:3000/rooms`

- **Authentication:** The JWT token must be provided during the initial handshake. Two supported options:
    - Payload: `auth.token = "Bearer <ACCESS_TOKEN>"`
    - Header: `Authorization: Bearer <ACCESS_TOKEN>`

## 2. Event Contract

The architecture relies on canonical event naming for clarity and maintainability.

### Emitted by the Client (Frontend → Backend)

- `room.join` — Join a specific room. Payload: `{ "channelId": "<uuid>" }`
- `room.leave` — Leave a room. Payload: `{ "channelId": "<uuid>" }`
- `room.chat.send` — Send a message to the room. Payload: `{ "channelId": "<uuid>", "content": "Hello!" }`
- `room.vote` — Vote for a specific song. Payload: `{ "channelId": "<uuid>", "songId": 42 }`

### Received by the Client (Backend → Frontend)

- `room.snapshot` — Full initial state. Contains room metadata, currently playing song, chat history, and active poll. Sent immediately after a successful `room.join`.
- `room.state` — Lightweight synchronization state. Broadcast regularly or triggered by actions (e.g., a vote). Contains `serverNow`, real-time vote counts, and data required to sync the audio player.
- `room.chat.message` — A new chat message broadcasted to the room.
- `room.presence.updated` — Update on the current number of connected users.
- `room.error` — Centralized error handling (examples: `UNAUTHORIZED`, `INVALID_INPUT`).

## 3. Synchronization Mechanism (Playhead)

To prevent audio desynchronization between clients, the frontend relies on the authoritative server timestamp provided in the `room.state` payload instead of calculating playback time in isolation.

How it works (explain during the evaluation):

1. The client calculates the network drift:

     ```text
     drift = Date.now() - state.serverNow
     ```

2. The client calculates the current local playback position:

     ```text
     playhead = Date.now() - drift - state.syncState.startedAt
     ```

3. The UI smoothly updates the progress bar using `requestAnimationFrame` or a timed interval.

## 4. 🛠️ Evaluation Testing Guide (Postman)

Follow this "Smoke Check" process with two simulated users to validate bidirectional real-time behavior.

### Step 1 — Preparation

1. Open Postman (desktop app required for WebSocket support).
2. Open two separate WebSocket tabs (User A and User B).
3. Connect both tabs to the Socket.IO namespace: `http://localhost:3000/rooms`.
4. In each connection's Handshake settings, add a valid JWT for that user.

### Step 2 — Joining the Room

1. In both tabs, set up listeners for these events: `room.snapshot`, `room.state`, `room.chat.message`, `room.error`.
2. From both tabs, emit `room.join` with this payload:

```json
{
    "channelId": "YOUR_CHANNEL_UUID"
}
```

Verify: Both clients should receive `room.snapshot` (initial full payload) and `room.state`.

### Step 3 — Testing Real-Time Chat

1. On User A's tab, emit `room.chat.send` with:

```json
{
    "channelId": "YOUR_CHANNEL_UUID",
    "content": "Testing for the evaluation!"
}
```

Verify: User B should receive `room.chat.message` almost instantly with the exact content.

### Step 4 — Testing Voting & State Synchronization

1. On User B's tab, emit `room.vote` with:

```json
{
    "channelId": "YOUR_CHANNEL_UUID",
    "songId": 42
}
```

Verify: Both tabs must immediately receive a new `room.state` event containing the updated vote count inside the `syncState.voteOptions` array.

### Step 5 — Error Handling

1. Try sending a message without `channelId` or with an invalid `channelId`.

Verify: You should receive a `room.error` event containing a machine code (e.g., `INVALID_INPUT`), demonstrating the backend gracefully catches bad payloads and allows the frontend to show appropriate alerts.
