*This project has been created as part of the 42 curriculum by irlozano, jperez-r, ampocchi, malde-ch, franmore.*

# Astra

## 1. Description
Astra is a collaborative music streaming platform built as a full-stack web application. Users can sign up, log in with email/password or 42 OAuth, manage their profile, create and organize playlists, discover songs, add friends, and interact through shared music rooms with live updates.

The goal of the project is to combine a media-focused experience with real-time collaboration and user management. The application is designed as a music-first social platform: it is not only a catalog of tracks, but also a space where users can listen together, organize content, and follow their activity over time.

Key features include:
- Secure authentication with local accounts and 42 OAuth
- User profiles, avatars, settings, and friends
- Playlist and track management
- Real-time online presence and shared room synchronization
- Search with filters, sorting, and pagination
- Multilingual UI in English, French, and Spanish
- Analytics and listening history views
- Swagger-documented backend API

## 2. Instructions
### Prerequisites
- Docker and Docker Compose
- A modern browser, preferably the latest stable Google Chrome
- Access to the backend environment variables defined in `src/backend/.env.example`

### Environment setup
1. Copy the backend environment template:
	```bash
	cp src/backend/.env.example src/backend/.env
	```
2. Fill in the real credentials in `src/backend/.env`.
3. Make sure the frontend can reach the backend at the URL defined in `FRONTEND_URL`.

Note: `src/backend/.env.example` contains placeholder values only (no secrets), since real credentials should be kept out of Git. See `src/backend/.env.example` for required variables and formats.

### Run the project
1. Start the whole stack with one command:
	```bash
	make
	```
	or:
	```bash
	docker compose up --build
	```
2. Open the frontend at `http://localhost:4443`.
3. Open the backend API documentation at `https://localhost:4443/api`.

**Demo / verification pointers (for evaluators)**
- **Swagger / API docs:** Open `https://localhost:4443/api` to view OpenAPI/Swagger. Example endpoints to check: `GET /api/songs`, `POST /api/auth/login`, `GET /api/users/{id}`.
- **Realtime rooms:** Open the frontend, sign in with a test account (see credentials below), then create or join a room from the "Rooms" page. When two browser windows are in the same room you should observe synchronized playhead, votes, and chat messages updating in real time.
- **Test accounts (examples):**
  - Email: `prueba1@gmail.com` / Password: `12345678`
  - Email: `prueba6@gmail.com` / Password: `12345678`
  (These are example accounts, you can create your own accounts locally from the login page)

**Evaluator checklist (README requirements mapping)**
- **Frontend / Backend / DB present:** See project description and `src/backend` + `src/frontend` folders.
- **Run with single command:** `make` or `docker compose up --build` (see Run the project).
- **.env template present:** `src/backend/.env.example` (contains required vars).
- **User management & auth:** Endpoints and flows documented in Swagger (`/api`). See `doc/modules/04-user-management.md` for details.
- **Real-time features:** Socket.io + Redis implementation; see `doc/modules/02-realtime-websockets.md` and test via Rooms UI.
- **Privacy Policy / Terms:** Check the Privacy Policy from the footer link.
- **Public API docs & API keys:** Swagger at `/api`; API key mechanism described in `doc/modules/06-public-api.md`.
- **Module claims:** See `doc/modules/` for per-module notes and implementation pointers.


### Useful commands
- `make down` stops the containers.
- `make logs` follows the full container log output.
- `make restart` rebuilds and restarts the stack.

## 3. Team Information
| Member | Role(s) | Responsibilities |
|---|---|---|
| ampocchi | Product Owner, Design / Frontend / Music Player | Shaped the product vision, drove the design direction, and implemented much of the frontend, including the music player. |
| irlozano | Project Manager, Frontend / Websocket Support | Coordinated the schedule and delivery, tracked tasks, implemented much of the frontend flows, websocket-driven UI behavior. |
| franmore | Technical Lead / Architect, Backend | Owned the Prisma schema and much of the backend core, including several modules and service foundations. |
| jperez-r | Frontend Developer, Delivery Support | Helped keep the team aligned, contributed to frontend implementation for the Public API, and supported cleanup and stabilization work. |
| malde-ch | Developer, Backend / Architecture / Auth | Led the backend foundation: core services, Cloudflare R2, and the websocket/backend infrastructure. |

## 4. Project Management
The team worked in short iteration cycles with recurring meetings (twice a week) to keep scope under control and align the frontend, backend, and design work.

- Task tracking was handled with Jira/GitHub Issues-style planning.
- Two weekly meetings were used to review progress, blockers, and next priorities.
- Slack and in-person discussions were used for quick coordination.
- Pull requests and branch review and some strict github rules were used to keep changes isolated before merging.
- Figma was used to validate the UI direction before implementation.
- Google Docs was used to keep minutes of each meeting

## 5. Technical Stack
### Frontend
- React 19
- Vite
- React Router
- MUI, Emotion, and Framer Motion for UI work
- i18next for translation support
- socket.io-client for realtime communication

### Backend
- NestJS 11
- Prisma ORM
- PostgreSQL
- Socket.io
- Redis for realtime coordination and shared state
- Passport, JWT, and OAuth 42 integration
- Swagger/OpenAPI documentation
- AWS SDK v3 for Cloudflare R2 storage access
- bcrypt for password hashing

### Database and deployment
- PostgreSQL is used because the project has a strongly relational domain: users, playlists, tracks, friendships, invitations, histories, and rooms all depend on structured relations.
- Prisma was chosen because it gives typed access to the schema, predictable migrations, and a clean fit with NestJS.
- Docker Compose is used so the project can be run with a single command and reproduced consistently across machines.

![Prisma Studio visualizer](doc/screenshots/prisma-studio-visualizer.png)

![Cloudflare R2 storage](doc/screenshots/cloudflare-r2-storage.png)

### Architecture Overview
The application follows a classic client-server architecture with a realtime layer on top.

```mermaid
flowchart LR
  Browser[Browser] -->|HTTPS / REST| Frontend[React + Vite]
	Browser <-->|Socket.io + Redis| Realtime[Realtime events]
  Frontend -->|REST API| Backend[NestJS API]
  Backend --> DB[(PostgreSQL)]
  Backend --> Storage[(Cloudflare R2)]
  Backend --> Swagger[Swagger /api]
```

Authentication starts on the frontend, is validated by the backend, and then persists through JWT cookies and authenticated API requests. Realtime events are handled separately through Socket.io with Redis-backed coordination so online presence and shared room state can update without polling.

## 6. Database Schema
The schema is organized around the music and social graph of the app.

- `User` stores identity, profile data, settings, OAuth links, API keys, playlists, friendships, invitations, listening history, and cleanup requests.
- `Playlist` belongs to a user and connects to `Song` through `PlaylistSong`.
- `Song` belongs to an `Artist` and a `MusicGenre`, and can also be attached to playlists, histories, and rooms.
- `Channel` represents a shared music room and links a playlist, a current track, room tags, and connected users.
- `Friendship` stores the relation between two users.
- `Invitation` stores pending or historical invites between users and optionally to channels.
- `Historial` and `HistorialSong` track listening activity.
- `Settings`, `OAuthAccount`, `ApiKey`, and `DeleteRequest` support account preferences and security flows.

The main schema lives in `src/backend/prisma/schema.prisma`.

## 7. Features List
This section lists the main implemented features, what each one does, and which teammate(s) worked on it.

| Feature | Functionality | Team member(s) |
|---|---|---|
| Authentication and account creation | Sign up, log in, session persistence, and 42 OAuth login flows. | malde-ch, ampocchi |
| User profiles and settings | Manage avatars, profile data, and user preferences. | ampocchi, franmore, jperez-r |
| Friends and social interaction | Add friends, view online presence, and manage invitations. | ampocchi, irlozano, franmore, jperez-r |
| Music player | Control playback, queue behavior, repeat/shuffle, and player state across the app. | ampocchi |
| Playlists and organization | Create, edit, and browse playlists, including favorites and playlist-song relations. | ampocchi, franmore, irlozano |
| Realtime music rooms | Join shared rooms, synchronize playback, chat, vote, and coordinate live state. | irlozano, malde-ch |
| Search and discovery | Search tracks with filters, sorting, and pagination. | ampocchi, franmore, jperez-r|
| Analytics and history | Review listening activity, monthly stats, and most-played content. |ampocchi, franmor |
| Internationalization | Switch between English, French, and Spanish. | ampocchi, irlozano, jperez-r |
| Public API | Use documented endpoints with API keys, rate limiting, and Swagger docs. |jperez-r, malde-ch |
| Cloudflare R2 media storage | Store avatars and music assets privately and serve them through signed URLs. | malde-ch |

## 8. Modules
The project modules are listed below. Major modules are listed first (2 points each), followed by minor modules (1 point each).

| # | Module | Type | Points | Solution summary | Team member(s) |
|---:|---|---:|---:|---:|---|
| 01 | Frameworks (frontend & backend) | Major | 2 | React frontend (Vite) + NestJS backend (modular, DTOs, Swagger) | All |
| 02 | Realtime features (WebSockets) | Major | 2 | Socket.io + Redis presence, rooms, and synchronized state | irlozano, malde-ch |
| 03 | User interaction (social features) | Major | 2 | Profiles, friendships, invitations, and presence | ampocchi, irlozano, franmore, jperez-r |
| 04 | User management & auth | Major | 2 | Signup/login, JWT sessions, avatars, settings | malde-ch, ampocchi |
| 05 | Organization system (playlists & channels) | Major | 2 | Playlists, playlist-song relations, shared channels/rooms | ampocchi, franmore, irlozano |
| 06 | Public API (secured + rate limiting + docs) | Major | 2 | Documented REST API, API keys, rate limiting, 5+ endpoints | jperez-r, malde-ch |
| 07 | ORM (Prisma) | Minor | 1 | Typed schema, migrations, and services | franmore, malde-ch |
| 08 | OAuth 2.0 (42) | Minor | 1 | Remote authentication and account linking | malde-ch |
| 09 | Internationalization (EN/FR/ES) | Minor | 1 | i18next, runtime language switching | ampocchi, irlozano, jperez-r |
| 10 | Advanced search | Minor | 1 | Filters, sorting, and pagination for content discovery | ampocchi, franmore, jperez-r |
| 11 | Analytics dashboard | Minor | 1 | Listening history, monthly reports, exports | ampocchi, franmore |
| 12 | Cross-browser support | Minor | 1 | Responsive UI compatible with Chrome, Edge, Firefox, Safari | ampocchi, irlozano |
| 13 | Real-time collaborative features | Minor | 1 | Music room voting, live-editing, collaborative controls with Redis-backed synchronization | irlozano, malde-ch |
| 14 | Design system & reusable components | Minor | 1 | Shared UI primitives, color system, typography, icons (≥10) | ampocchi, irlozano |
| 15 | GDPR compliance | Minor | 1 | Data export and deletion flows for users | franmore |

## Modules of choice

| Module of choice | Type | Points | Why we chose it | Team member(s) |
|---|---:|---:|---|---|
| Music Player | Major | 2 | The application is music-first, so a custom player with playback state, modes, and synchronization adds direct product value. |  ampocchi |
| Playlist & favorites | Major | 2 | Playlists and the favorites system organize saved music across the app: auto-created fav playlist, custom lists, join-table relations, and synced frontend state. | ampocchi, franmore |
| Cloudflare R2 private media storage | Major | 2 | Media delivery needs to stay private, scalable, and secure, so R2 + signed URLs is a meaningful infrastructure choice. | malde-ch |

**Core modules total: 21 points** -
**Modules of choice total: 6 points** -
**Final total: 27 points**

[Module documentation](https://github.com/TranscendanceAstra/42_ft_transcendence/blob/dev/doc/modules/ModulesOrganization.md)

## 9. Individual Contributions
### ampocchi
- Led the product vision, design direction, and a large part of the frontend implementation.
- Worked on the music player, reusable UI elements, and responsive presentation.
- Helped turn the project idea into a consistent and accessible experience.

### irlozano
- Coordinated milestones, meetings, and overall delivery.
- Worked on real time features and websocket-driven user interactions.
- Implemented much of the frontend, reusable UI components and responsive presentation.

### franmore
- Led the Prisma schema work and much of the backend module structure.
- Contributed to core services, analytics, listening history, and other backend foundations.
- Helped validate implementation details across the stack.

### jperez-r
- Contributed to frontend implementation for the Public API and helped keep the codebase clean and stable.
- Supported the team by improving integration points and making the project easier to maintain.
- Helped validate that frontend and backend behavior stayed aligned.

### malde-ch
- Built the backend foundations, including JWT auth, OAuth, websocket support, and Cloudflare R2 integration.
- Helped shape the core service layer and the data model used across the project.
- Worked on backend infrastructure, documentation, and the main integration points.

## 10. Resources
### References used while building the project
- [NestJS documentation](https://docs.nestjs.com)
- [Prisma documentation](https://www.prisma.io/docs)
- [PostgreSQL documentation](https://www.postgresql.org/docs/)
- [React documentation](https://react.dev/learn)
- [HTML documentation](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Creating_the_content)
- [CSS documentation](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Styling_the_content)
- [Vite documentation](https://vitejs.dev/guide/)
- [Socket.io documentation](https://socket.io/docs/v4/)
- [i18next documentation](https://www.i18next.com)
- [Cloudflare R2 documentation](https://developers.cloudflare.com/r2/)
- [AWS SDK v3 S3 client documentation](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/s3/)
- [Medion Article - Simplify your JavaScript](https://medium.com/poka-techblog/simplify-your-javascript-use-map-reduce-and-filter-bd02c593cc2d)
- [Medion Article - What are Websockets](https://medium.com/@td0m/what-are-web-sockets-what-about-rest-apis-b9c15fd72aac)
- [Medion Article - Understanding Websockets in Depth](https://vishalrana9915.medium.com/understanding-websockets-in-depth-6eb07ab298b3)

### How AI was used
AI was used to speed up documentation work: structuring the README, comparing the implemented code against the subject requirements and polishing the module descriptions.
