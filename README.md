# To Do App (Frontend)

A modern task management web application built with React, TypeScript, Vite, Tailwind CSS, and shadcn/ui. It provides a dashboard overview, Kanban board and list task views, scheduling, custom lists, and client-side authentication.

## Features

- **Home Dashboard (`Overview`)**:
  - Summary KPI cards for **Due Today**, **In Progress**, and **Completed** tasks.
  - **My Tasks** card prioritized by importance with quick-add and completion toggles.
  - **Lists** progress cards and an upcoming **Schedule** preview.
- **Tasks Workspace (`Board` & `List` Views)**:
  - **Board View**: Three-column Kanban board (**To Do**, **In Progress**, **Done**) with drag-and-drop status updates, horizontal scrolling across columns, vertical scrolling within each column, subtask progress bars, and inline `+ Add new` creation.
  - **List View**: Focused task list with quick-add, Today/Important toggles, and a collapsible Completed section.
  - **Filtering & Sorting**: Filter by All, Important, Due Today, or Scheduled tasks; sorted by **Importance** by default (with **Due date** and **Newest first** options).
- **Schedule View**:
  - Organizes scheduled tasks chronologically into **Overdue**, **Today**, and **Upcoming** sections with quick date-based task creation.
- **Task Detail Panel**:
  - Edit task title, status (**To Do** / **In Progress** / **Done**), subtasks (steps), due date, repeat frequency (`None`, `Daily`, `Weekly`, `Monthly`), notes, and importance.
- **Sidebar & Custom Lists**:
  - Collapsible **Lists** accordion to create, rename, and delete custom task lists, plus live task search across titles, notes, and list names.
- **Authentication & Account**:
  - Login, sign up, 4-step password reset flow (email → verification code → new password → done), and account profile/password management backed by `localStorage`.

## Tech Stack

- **Framework**: React 19, TypeScript, Vite (with React Compiler)
- **Routing & State**: TanStack Router, TanStack Form, TanStack Query
- **UI & Styling**: Tailwind CSS v4, shadcn/ui, Base UI, Lucide React icons
- **Validation**: Zod

## Getting Started

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Type-check and build for production
pnpm build

# Preview production build
pnpm preview

# Run linter
pnpm lint
```

## Project Structure

```text
src/
├── components/ui/        # Shared shadcn/ui primitives (Card, Sidebar, ScrollArea, etc.)
├── features/
│   ├── auth/             # Auth context, local storage, login/signup/forgot-password forms
│   ├── theme/            # Light/dark theme provider
│   └── todo/             # Todo context, HomeDashboard, TaskWorkspace, TaskBoardView, ScheduleView
├── layouts/
│   ├── guest/            # Guest header and layout
│   └── user/sidebar/     # Authenticated sidebar (Home, Tasks, Schedule, Lists, User menu)
└── routes/               # TanStack Router file-based routes (_guest, _user)
```
