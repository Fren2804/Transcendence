# Major Module: Standard User Management and Authentication

This module covers account creation, login, profile editing, avatars, and secure session handling.

## Why this module matters
Every other part of the project depends on a solid identity layer. Users need a secure and predictable way to access their data and manage their account.

## Our solution
- Email/password signup and login.
- 42 OAuth login handled through the backend.
- JWT-based authentication with secure cookies.
- User profile data, avatar upload, and settings storage.
- Validation on the backend through DTOs and global pipes.

## Where it is implemented
- `src/backend/src/auth/`
- `src/backend/src/friendships/`
- `src/backend/src/invitations/`
- `src/backend/src/users/`
- `src/backend/src/settings/`
- `src/frontend/src/context/AuthContext.tsx`
- `src/frontend/src/context/FriendsContext.jsx`
- `src/frontend/src/pages/AuthPage/`
- `src/frontend/src/pages/EditProfilePage/`
- `src/frontend/src/pages/FriendsPage/`
- `src/frontend/src/pages/ProfilePage/`
- `src/frontend/src/services/auth.ts`
- `src/frontend/src/services/friends.ts`
- `src/frontend/src/services/user.ts`

## Why it deserves 2 points
The authentication layer is complete enough to support the rest of the application and is built with proper security primitives rather than a shortcut.