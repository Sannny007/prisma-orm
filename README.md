# Prisma 8 ORM Blog API and Curriculum

A TypeScript and PostgreSQL project built with Prisma 8 (`@prisma/orm-postgres`), Express 5, and Docker. The repository includes a 10-chapter hands-on curriculum under `learning/` and a complete REST API in `src/` backed by the data contract in `prisma/schema.prisma`.

## Tech Stack

- Node.js 22.18+
- TypeScript 7 (`strict` mode)
- Prisma 8 (`prisma`, `@prisma/orm-postgres`)
- PostgreSQL 16 (via Docker Compose)
- Express 5

## Project Structure

```text
prisma/
  schema.prisma
  db.ts
  schema.json
  schema.d.ts
src/
  app.ts
  server.ts
  seed.ts
  lib/
    http.ts
    prisma.ts
  routes/
    users.ts
    posts.ts
    tags.ts
    comments.ts
learning/
  01-prisma-basics/
  02-installation-and-setup/
  03-schema-and-models/
  04-crud/
  05-relations/
  06-filtering-sorting-pagination/
  07-includes-and-aggregates/
  08-transactions/
  09-migrations-and-database/
  10-production-and-final-project/
```

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create the environment file:

```bash
copy .env.example .env
```

3. Start PostgreSQL with Docker:

```bash
docker compose up -d
```

4. Emit the Prisma contract, initialize the database, and run the seed:

```bash
npm run contract:emit
npm run db:init
npm run seed
```

5. Start the development server:

```bash
npm run dev
```

The server listens on `http://localhost:4600` by default.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API in watch mode with `tsx` |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run the compiled server from `dist/src/server.js` |
| `npm run typecheck` | Type-check `src/`, `prisma/`, and `learning/` |
| `npm run seed` | Seed users, tags, posts, and comments in a transaction |
| `npm run contract:emit` | Regenerate `prisma/schema.json` and `prisma/schema.d.ts` |
| `npm run db:init` | Initialize tables in a fresh PostgreSQL database |
| `npm run db:update` | Apply contract changes to the development database |
| `npm run db:verify` | Verify the database schema and contract signature |
| `npm run migration:plan` | Plan a formal migration package under `migrations/` |
| `npm run migration:status` | Display current migration status |
| `npm run studio` | Launch Prisma Studio |

## API Endpoints

### Health

- `GET /health` - Checks HTTP availability and PostgreSQL connectivity

### Users

- `GET /users` - List users with `postCount`
- `POST /users` - Create a user (`email`, optional `name`, optional `bio`)
- `GET /users/:id` - Fetch a user with posts and tags
- `PUT /users/:id` - Replace `name` and optional `bio`
- `PATCH /users/:id` - Partially update `name` and/or `bio`
- `DELETE /users/:id` - Delete a user

### Posts

- `GET /posts` - List posts with `published`, `authorId`, `search`, `limit`, `offset`, and `cursor` query parameters
- `GET /posts/stats` - Aggregate total, published, and draft post counts
- `POST /posts` - Create a post with optional `tags` inside a transaction
- `GET /posts/:id` - Fetch a post with `author`, `comments` (including comment `author`), and `tags`
- `PATCH /posts/:id` - Update `title`, `content`, or `published`
- `DELETE /posts/:id` - Delete a post
- `POST /posts/:id/tags` - Attach a tag by `name` to a post
- `DELETE /posts/:id/tags/:tagId` - Detach a tag from a post

### Tags

- `GET /tags` - List tags with `postCount`
- `POST /tags` - Create or reuse a tag by `name`
- `DELETE /tags/:id` - Delete a tag

### Comments

- `GET /posts/:postId/comments` - List comments for a post
- `POST /posts/:postId/comments` - Add a comment to a post
- `DELETE /posts/:postId/comments/:commentId` - Delete a comment

## Curriculum Chapters

1. `01-prisma-basics` - Contract inspection and SQL plan previews
2. `02-installation-and-setup` - Environment configuration and database health checks
3. `03-schema-and-models` - Model definitions, generated types, and `Shape` / `Scalars` helpers
4. `04-crud` - Create, read, update, upsert, delete, and Express `PUT` routing
5. `05-relations` - One-to-many and many-to-many queries through `PostTag`
6. `06-filtering-sorting-pagination` - Object filters, `ilike`, combinators, sorting, offset, and cursor pagination
7. `07-includes-and-aggregates` - Scoped includes, relation count reducers, and `aggregate` / `groupBy`
8. `08-transactions` - Atomic transactions, rollback behavior, savepoints, and seeding
9. `09-migrations-and-database` - Contract hashes, migration refs, and schema verification
10. `10-production-and-final-project` - Configuration, health checks, graceful shutdown, and tag endpoints
