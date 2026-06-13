# Major Module: User Interaction

This module covers the social layer of the application: profiles, friendships, invitations, and shared interaction around music rooms.

## Why this module matters
The project is not only a catalog of tracks. It is a multi-user platform where people need to find each other, follow each other, and interact through shared content.

## Our solution
- User profiles display public identity and profile data.
- Friendships are persisted in the database with a dedicated relation table.
- Invitations model pending actions between users and can point to channels.
- Online presence helps users see who is active at the same time.

## Where it is implemented
- `src/backend/src/users/`
- `src/backend/src/friendships/`
- `src/backend/src/invitations/`
- `src/backend/src/onlineUsers/`
- `src/frontend/src/pages/ProfilePage/`
- `src/frontend/src/pages/FriendsPage/`
- `src/frontend/src/pages/MusicRoomsPage/`
- `src/frontend/src/services/friends.ts`
- `src/frontend/src/services/music-rooms.ts/`

## Why it deserves 2 points
The module creates the core social layer of the app and ties together multiple backend relations and frontend pages.