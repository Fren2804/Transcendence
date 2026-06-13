# Minor Module: Real-time collaborative features (planned / branch)

This module covers the foundations for multi‑user real‑time collaboration, including presence, synchronized interactions, and planned shared editing features.

## Why this module matters
Real‑time collaboration enables multiple users to interact in shared contexts such as playlists, metadata editing, presence indicators, and synchronized UI elements.

## Our solution
- The real‑time stack is based on Socket.IO with Redis‑backed coordination where needed.
- Presence and live channel features are already implemented through existing real‑time modules.
- Collaborative editing features (multi‑user playlist editing, shared metadata editing) are designed and partially implemented, with conflict‑resolution strategies defined for concurrent updates.

## Where it is implemented
- `src/backend/prisma/schema.prisma`
- `src/backend/src/channels/`
- `src/backend/src/core/socket/`
- `src/backend/src/onlineUsers/`
- `src/backend/src/userChannels/`
- `src/frontend/src/components/`
- `src/frontend/src/context/RoomsWebSocketsContext.tsx`
- `src/frontend/src/pages/FriendsPage/`
- `src/frontend/src/pages/MusicRoomPage/`
- `src/frontend/src/services/music-rooms.ts`
- `src/frontend/src/services/rooms-socket.ts`
- `src/frontend/src/services/socket.ts`

## Why it deserves 1 point
The module establishes the foundations for real‑time collaboration, including presence, synchronization, and planned multi‑user editing workflows.
