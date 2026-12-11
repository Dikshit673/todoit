# TodoIt Frontend

The TodoIt frontend is a task management web app built with React and TypeScript. It includes a dashboard, task board and list views, scheduling, custom lists, and client-side demo account flows.

> **Storage and authentication:** This frontend currently stores accounts, sessions, tasks, lists, and theme preferences in the browser's `localStorage`. Authentication is for demo purposes only; the frontend is not connected to the Express API in `../backend/` and should not be used to protect real accounts or data.

## Features

- **Dashboard:** At-a-glance counts for due-today, in-progress, and completed tasks, plus task, list-progress, and schedule cards.
- **Task workspace:** Switch between a three-column To Do / In Progress / Done board and a list view. Move board tasks between statuses with drag and drop, or add tasks directly to a column.
- **Task filters and sorting:** Filter by all tasks, important, due today, or scheduled; sort by importance, due date, or newest first.
- **Schedule:** Review overdue, today, and upcoming tasks, and create tasks with a selected due date.
- **Task details:** Edit status, importance, Today flag, due date, repeat frequency, notes, and task steps.
- **Lists and search:** Create, rename, and delete custom lists. Search task titles, notes, and list names.
- **Demo account flows:** Sign in, sign up, reset a password, and edit account details. The reset code is displayed in the app rather than emailed.
- **Themes:** Light, dark, rose, and ocean.

## Demo account

The app seeds a local demo account:

```text
Email:    sachin@example.com
Password: password123
```

Demo account data is stored in this browser only.

## Tech stack

- React 19, TypeScript, Vite 8, and the React Compiler
- TanStack Router and TanStack Form
- Tailwind CSS 4, shadcn/ui, Base UI, and Lucide icons
- Zod for form validation

## Getting started

From the repository root, install dependencies and start the frontend:

```sh
cd frontend
pnpm install
pnpm dev
```

Vite prints the development URL when the server starts (normally `http://localhost:5173`). The frontend can run without starting the backend.

Available package scripts, run from `frontend/`:

```sh
pnpm build    # Type-check and create a production build
pnpm preview  # Serve the production build locally
```

## Project structure

```text
src/
├── app/          # App setup, router, styles, and devtools
├── components/ui/# Shared UI primitives
├── features/
│   ├── auth/     # Demo auth, account forms, and local storage
│   ├── theme/    # Theme provider and theme persistence
│   └── todo/     # Dashboard, tasks, schedule, lists, and task storage
├── layouts/      # Guest and signed-in app layouts
└── routes/       # TanStack Router file-based routes
```
