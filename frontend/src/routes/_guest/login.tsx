import { createFileRoute } from '@tanstack/react-router';

import LoginForm from '@/features/auth/components/login/LoginForm';

interface LoginSearch {
  redirect?: string;
}

export const Route = createFileRoute('/_guest/login')({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    redirect:
      typeof search.redirect === 'string' &&
      search.redirect.startsWith('/') &&
      !search.redirect.startsWith('//')
        ? search.redirect
        : undefined,
  }),
  component: RouteComponent,
});

function RouteComponent() {
  const { redirect } = Route.useSearch();

  return (
    <div className='flex min-h-full w-full items-center justify-center p-6 md:p-10'>
      <div className='w-full max-w-sm'>
        <LoginForm redirectTo={redirect} />
      </div>
    </div>
  );
}
