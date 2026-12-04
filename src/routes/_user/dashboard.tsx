import { createFileRoute } from '@tanstack/react-router';

import { TaskWorkspace } from '@/features/todo/components/TaskWorkspace';

export const Route = createFileRoute('/_user/dashboard')({
  component: RouteComponent,
});

function RouteComponent() {
  return <TaskWorkspace />;
}
