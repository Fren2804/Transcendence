# Minor Module: ORM

This module covers the use of Prisma as the project ORM.

## Why this module matters
The application has a relational schema with many-to-many relations, unique constraints, and several dependent entities. An ORM keeps the data layer maintainable, type‑safe, and aligned with the backend architecture.

## Our solution
- Prisma defines the database schema.
- Migrations keep the schema reproducible.
- The backend uses Prisma services to read and write data through typed models.

## Where it is implemented
- `src/backend/prisma/schema.prisma`
- `src/backend/prisma/migrations/`
- `src/backend/src/core/database/prisma/`

## Image

![Prisma Studio visualizer](../screenshots/prisma-studio-visualizer.png)

## Why it deserves 1 point
Prisma is used as a real application ORM, not just as a migration helper, and it drives the structure of the backend data model.