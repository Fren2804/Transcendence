# Minor Module: Remote Authentication with OAuth 2.0

This module covers 42 OAuth login and account linking.

## Why this module matters
OAuth gives users a fast onboarding path and makes the app easier to access without forcing account creation from scratch.

## Our solution
- The backend exposes an OAuth 42 login flow.
- The callback exchanges the authenticated profile for a local user account.
- If the account already exists, the OAuth data is linked to the same user.
- The session then issues a JWT cookie for the frontend.

## Where it is implemented
- `src/backend/prisma/schema.prisma` (`OAuthAccount`)
- `src/backend/src/auth/`
- `src/frontend/src/pages/AuthPage/`
- `src/frontend/src/services/auth.ts`

## Why it deserves 1 point
This module is a full login path with account persistence and secure session handling, not just a button that redirects somewhere.