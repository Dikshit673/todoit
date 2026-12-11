# TodoIt API

The TodoIt backend is a REST API for user accounts, task lists, tasks, and task steps. It uses Express 5, TypeScript, Prisma, and PostgreSQL. All versioned endpoints are served under `/api/v1`.

## Requirements

- Node.js
- pnpm
- Docker for the included PostgreSQL service, or an available PostgreSQL database

## Local setup

From the `backend/` directory, start the local database:

```sh
docker compose up -d postgres
```

Create a `.env` file in `backend/`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todo_app?schema=public"
JWT_SECRET="replace-this-with-a-long-random-secret"
```

`JWT_SECRET` must be at least 16 characters. The database URL above matches the development credentials in `docker-compose.yml`; use your own credentials outside local development.

Install dependencies, generate the Prisma client, apply database migrations, and start the API:

```sh
pnpm install
pnpm exec prisma generate --config prisma7.config.ts
pnpm exec prisma migrate dev --config prisma7.config.ts
pnpm dev
```

The API listens on `http://localhost:3586` by default. It requires `DATABASE_URL` and `JWT_SECRET` at startup.

### Environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `NODE_ENV` | `development` | Runtime environment (`development`, `production`, or `test`) |
| `PORT` | `3586` | HTTP port |
| `DATABASE_URL` | — | PostgreSQL connection string; required |
| `JWT_SECRET` | — | Secret used to sign access tokens; required, minimum 16 characters |
| `JWT_EXPIRES_IN` | `7d` | Access-token lifetime |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated allowed browser origins |

## API overview

Successful responses use the shape `{ "success": true, "message": "...", "data": ... }`. Errors use `{ "success": false, "message": "...", "error": { "code": "..." } }`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/` | API status |
| `GET` | `/api/v1/health` | Health check |
| `POST` | `/api/v1/auth/signup` | Create an account |
| `POST` | `/api/v1/auth/login` | Sign in and receive an access token |
| `POST` | `/api/v1/auth/forgot-password` | Request a password-reset code |
| `POST` | `/api/v1/auth/verify-reset-code` | Verify a reset code |
| `POST` | `/api/v1/auth/reset-password` | Set a new password with a valid code |
| `GET` | `/api/v1/users/me` | Get the current account |
| `PATCH` | `/api/v1/users/me` | Update the account profile |
| `PATCH` | `/api/v1/users/me/password` | Change the account password |
| `GET`, `POST` | `/api/v1/lists` | Get or create lists |
| `PATCH`, `DELETE` | `/api/v1/lists/:listId` | Rename or delete a list |
| `GET`, `POST` | `/api/v1/tasks` | Query or create tasks |
| `GET`, `PATCH`, `DELETE` | `/api/v1/tasks/:taskId` | Get, update, or delete a task |
| `POST` | `/api/v1/tasks/:taskId/steps` | Add a task step |
| `PATCH`, `DELETE` | `/api/v1/tasks/:taskId/steps/:stepId` | Update or delete a task step |

List, task, and user routes require an access token in the `Authorization: Bearer <token>` header. Request bodies and task query parameters are validated with Zod. Task queries support filtering by list, status, completion, importance, today flag, and search text; sorting supports `created`, `dueDate`, and `important`.

Password-reset codes are returned in the API response in development for local testing. In production, the code is not returned; configure a delivery mechanism before enabling production password resets.

## Data model

- **User** owns task lists and tasks.
- **TodoList** groups a user's tasks.
- **Task** stores status, completion, importance, due date, repeat frequency, notes, and optional list association.
- **TaskStep** stores ordered subtasks for a task.
- **PasswordResetCode** stores expiring, single-use password-reset codes.

## Development commands

Run these from `backend/`:

```sh
pnpm dev          # Start the API with watch mode
pnpm build        # Compile TypeScript into dist/
pnpm typecheck    # Type-check without emitting files
pnpm lint:check   # Run ESLint
```

Format the Prisma schema with `pnpm exec prisma format --config prisma7.config.ts`. Database migrations can be managed with the Prisma CLI using the config shown in the setup commands above. To stop the local database, run `docker compose down` from `backend/`.