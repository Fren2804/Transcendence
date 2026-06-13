# Major Module: Organization System

This module covers the playlist and shared-room structure that organizes content in the application.

## Why this module matters
The subject asks for a meaningful organization system. In our project, playlists and shared music rooms are the central content containers.

## Our solution
- Playlists belong to a user and can contain multiple songs.
- Playlist-song relations are normalized in a join table.
- Shared channels reference playlists and carry tags, cover data, and connected users.
- Invitations can be attached to a channel to organize access.

## Where it is implemented
- `src/backend/prisma/schema.prisma`
- `src/backend/src/playlists/`
- `src/backend/src/playlistSongs/`
- `src/backend/src/channels/`
- `src/backend/src/userChannels/`
- `src/frontend/src/pages/MusicRoomPage/`
- `src/frontend/src/services/music-rooms.ts`
- `src/frontend/src/services/rooms-socket.ts`

## Why it deserves 2 points
The organization layer is not a passive folder structure. It is a database-backed system that controls ownership, relationships, and collaboration.