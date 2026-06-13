# Major Module: Public API

This module covers the public, API‑key‑protected interface of the backend and the mechanisms that allow external clients to interact with the platform in a controlled and documented way.

## Why this module matters

- It exposes a machine-consumable public API, not just internal controllers.
- It provides controlled access through API keys and per‑route throttling.
- It offers a clean, documented surface for external testing through Swagger.
- It enables programmatic access to catalog and song data while enforcing authorization and rate limits.

## Our solution

- API keys are issued to authenticated users, stored hashed in the database, and can be created, listed, and revoked.
- Public endpoints require the X‑API‑Key header and are rate‑limited to prevent abuse.
- The public catalog exposes read‑only endpoints for artists and music genres.
- Public song endpoints support full CRUD operations, including multipart uploads for audio tracks and cover images.
- Swagger documentation is split into internal and public sections, with the public docs exposing only the public controllers and including the API‑key security scheme.
- All public controllers use NestJS validation, DTOs, and Swagger decorators to ensure consistency and correctness.

### Main routes in `public/api`

API key management:
- `POST /api-keys` — create an API key
- `GET /api-keys` — list the current user's API keys
- `DELETE /api-keys/:id` — revoke an API key

Public catalog:
- `GET /api/artists` — list artists
- `GET /api/artists/:id` — get one artist
- `GET /api/music-genres` — list music genres
- `GET /api/music-genres/:id` — get one music genre

Public songs:
- `POST /api/songs` — create a song with multipart upload
- `GET /api/songs` — list songs with query filters
- `GET /api/songs/:id` — get one song
- `PATCH /api/songs/:id` — update a song
- `PUT /api/songs/:id` — replace a song with multipart upload
- `DELETE /api/songs/:id` — delete a song

## Swagger setup

- Internal Swagger is mounted at `/api`.
- Public Swagger is mounted at `/public-api-docs`.
- Public docs include the `X-API-Key` security scheme.
- The public docs only include the public catalog and public song controllers.

## Where it is implemented

- `src/backend/prisma/schema.prisma`
- `src/backend/src/api-keys/`
- `src/backend/src/auth/strategies/api-key.guard.ts`
- `src/backend/src/core/swagger/swagger.service.ts`
- `src/backend/src/public-api/`
- `src/frontend/src/pages/ProfilePage/`
- `src/frontend/src/services/api-keys.ts`

## Why it deserves 2 points

The module implements a complete, production‑ready public API with authentication, authorization, rate limiting, validation, and dedicated Swagger documentation. It goes beyond internal controllers and provides a real external‑facing interface that meets all subject requirements for programmatic access, security, and documentation.