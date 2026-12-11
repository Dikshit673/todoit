import { createFileRoute } from '@tanstack/react-router';

import { TaskWorkspace } from '@/features/todo/components/workspace/TaskWorkspace';

export const Route = createFileRoute('/_user/dashboard')({
  component: RouteComponent,
});

function RouteComponent() {
  return <TaskWorkspace />;
}
