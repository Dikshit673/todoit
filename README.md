# TodoIt

TodoIt is a task management app for organizing everyday work. The frontend provides a dashboard, task board and list views, scheduling, and custom lists. It is built with React and TypeScript, with a separate Express API and PostgreSQL backend in the `backend/` directory.

> **Current data storage:** The frontend currently saves its tasks, lists, and demo account data in the browser's `localStorage`. The backend is a separate API and is not yet connected to the frontend.

## Features

- Dashboard with task summaries, priorities, list progress, and upcoming tasks
- Kanban board with To Do, In Progress, and Done statuses
- List view with task filters, sorting, and completed tasks
- Schedule view for overdue, today's, and upcoming tasks
- Task details including due dates, repeating schedules, notes, importance, and steps
- Custom lists and task search
- Sign in, sign up, password reset, and account settings flows
- Light and dark themes

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, TanStack Router, TanStack Query, Tailwind CSS, and shadcn/ui
- **Backend:** Node.js, Express 5, TypeScript, Prisma, and PostgreSQL
- **Validation:** Zod

## Requirements

- Node.js
- pnpm
- Docker (for the included local PostgreSQL setup), or another PostgreSQL instance

## Run the frontend

```powershell
cd frontend
pnpm install
pnpm dev
```

Vite prints the local URL when the development server starts (normally `http://localhost:5173`).

Useful frontend commands, run from `frontend/`:

```powershell
pnpm build
pnpm lint
pnpm preview
```

## Run the backend

Start the included PostgreSQL service from `backend/`:

```powershell
cd backend
docker compose up -d postgres
```

Create `backend/.env` with a database URL and a JWT secret of at least 16 characters:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todo_app?schema=public"
JWT_SECRET="replace-this-with-a-long-random-secret"
```

Install dependencies, generate the Prisma client, apply migrations, and start the API:

```powershell
pnpm install
pnpm exec prisma generate --config prisma7.config.ts
pnpm exec prisma migrate dev --config prisma7.config.ts
pnpm dev
```

The API listens on `http://localhost:3586` by default. Its versioned routes are under `/api/v1` (including `/api/v1/auth`, `/api/v1/users`, `/api/v1/lists`, and `/api/v1/tasks`). The health endpoint is `/api/v1/health`.

Optional backend environment variables:

```env
PORT=3586
NODE_ENV=development
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

Backend commands, run from `backend/`:

```powershell
pnpm build
pnpm typecheck
pnpm lint:check
```

## Repository layout

```text
frontend/   React application
backend/    Express API, Prisma schema, and database migrations
```