# Minor Modules: Frameworks on Frontend and Backend

This modules covers the decision to build the project with a real frontend framework and a real backend framework.

## Why this modules matters
The subject requires a web application with a clear separation between client and server. Using frameworks gives the project structure, routing, validation, and maintainability that a raw stack would not provide.

## Our solution
- Frontend: React with Vite and React Router.
- Backend: NestJS with controllers, services, modules, DTO validation, and Swagger.
- Shared protocol: JSON over HTTP for the REST side and Socket.io + Redis-backed coordination for realtime events.

## Where it is implemented
- `src/frontend/src/main.jsx`
- `src/frontend/src/App.jsx`
- `src/backend/src/main.ts`
- `src/backend/src/app.module.ts`

## Why it deserves 2 points
The project uses framework conventions on both sides of the stack, not just a lightweight library setup. The architecture is modular, documented, and production-oriented.