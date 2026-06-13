# Major Module of Choice — Playlists & Favorites

This module covers the playlist system and the favorites (liked tracks) mechanism. Together they form the user’s personal library and the primary way to organize and revisit music across the application.

## Why this module matters
Playlists and favorites are essential to a music platform. Users need a reliable way to save tracks, build collections, and return to them later. These features also support other modules such as discovery, rooms, and analytics.

## Our solution
### Playlists
- Full CRUD for user playlists.
- Playlist metadata: title, description, cover, and owner.
- Song membership handled through a normalized join table (`playlistSongs`).
- Paginated track lists for large playlists.
- Frontend flows: playlist detail page, “add to playlist” modal, and Collections navigation.

### Favorites
- Implemented as a special playlist (`fav: true`) created automatically at signup.
- One favorites playlist per user.
- Like/unlike actions add or remove songs from this playlist via the same join table.
- Endpoints for checking if a song is favorited and for browsing favorites with pagination and sorting.
- Frontend state stored in `FavoritesContext` and synced through `useSongFavorite`.

### Technical challenges addressed
- Relational modeling with many‑to‑many playlist–song links.
- Transactional signup that creates the favorites playlist alongside the user.
- Pagination, sorting, and filtering for playlist and favorites browsing.
- Signed media URLs for playable tracks.
- Cross‑page state synchronization after add/remove actions.
- JWT‑protected playlist and playlist‑song endpoints.

## Where it is implemented
- `src/backend/src/auth/services/signup.service.ts`
- `src/backend/src/playlists/`
- `src/backend/src/playlistSongs/`
- `src/frontend/src/context/AuthContext.tsx`
- `src/frontend/src/context/FavoritesContext.jsx`
- `src/frontend/src/hooks/useSongFavorite.js`
- `src/frontend/src/hooks/useTrackPlaylistModal.js`
- `src/frontend/src/pages/DetailPlaylist.jsx`
- `src/frontend/src/services/playlists.ts`
- `src/frontend/src/services/playlistsSongs.ts`

## Why it deserves 2 points
Playlists and favorites form a complete subsystem involving backend services, database relations, transactional signup logic, and multiple frontend contexts. They support core user flows across the entire application and introduce meaningful complexity in data modeling, synchronization, and UI behavior. Their scope clearly qualifies them as a major module.