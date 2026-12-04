import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_guest/')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <div>hello</div>
    </div>
  );
}
