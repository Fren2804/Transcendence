# Major Module: Realtime Features with WebSockets + Redis

This module covers the realtime presence layer, Redis-backed coordination, and synchronized room behavior.

## Why this module matters
The project is collaborative by design. Users need state changes to appear immediately across clients instead of relying on refreshes or polling.

## Our solution
- Socket.io is used to manage connection, disconnection, and room-level communication.
- Redis is used to coordinate realtime state across connections and keep presence/room updates consistent.
- The backend keeps track of online users and updates the connection map when clients join or leave.
- Realtime features are separated from the REST API so they can evolve independently.

## Where it is implemented
- `src/backend/src/onlineUsers/`
- `src/frontend/src/context/RoomsWebSocketsContext.tsx`
- `src/frontend/src/pages/FriendsPage/`
- `src/frontend/src/pages/MusicRoomsPage/`
- `src/frontend/src/services/rooms-socket.ts`
- `src/frontend/src/services/socket.ts`
- Redis-backed coordination layer used by the realtime modules for shared state and pub-sub coordination.

## Why it deserves 2 points
This is not a cosmetic live update. It is a real transport layer that handles session presence and synchronized interaction between multiple users.