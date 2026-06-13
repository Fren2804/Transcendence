# Major Module of Choice — Cloudflare R2 Private Media Storage (S3-Compatible) + Signed URLs

This module covers the private storage of media assets (avatars, song files, covers) using Cloudflare R2 as an S3‑compatible object store, combined with short‑lived signed URLs for secure client access. It provides the foundation for handling large binary files in a scalable and privacy‑preserving way.

## Why this module matters
The application relies heavily on user‑generated media and audio files. Storing these assets directly in the backend filesystem or database is not scalable, complicates deployments, and exposes security risks. A dedicated storage subsystem is required to ensure privacy, performance, and portability.

## Our solution
- Private bucket storage: all media is stored in a private R2 bucket, never publicly accessible.
- Signed URLs: the backend issues short‑lived signed URLs so the frontend can fetch media securely without exposing object keys.
- S3‑compatible client: the AWS SDK v3 S3 client is used to upload, delete, and sign URLs against Cloudflare R2.
- Deterministic key structure: assets are organized under prefixes (`profiles/`, `tracks/`, `covers/`) with UUID‑based filenames.
- MIME‑type preservation: uploaded files retain their content type for correct browser rendering.
- Safe replacement: old assets can be deleted or overwritten without breaking references.
- Configuration via environment variables: credentials, endpoints, and TTLs are managed through NestJS config.
- Encapsulated service layer: feature modules interact with a clean API without needing to know storage internals.

## Where it is implemented
- `src/backend/src/core/storage/`

## Why it deserves 2 points
This module introduces real infrastructure and architectural complexity:
- It integrates a cloud object storage provider through an S3‑compatible API.
- It implements a secure access model using private buckets and expiring signed URLs.
- It provides reusable abstractions used across multiple backend features (profiles, playlists, songs).
- It requires careful design around TTLs, key naming, MIME handling, and avoiding exposure of internal storage paths.
It is a foundational subsystem for a media‑centric application and clearly exceeds the scope of a minor feature.
