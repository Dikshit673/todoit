import { createFileRoute } from '@tanstack/react-router';

import SignupForm from '@/features/auth/components/signup/SignupForm';

export const Route = createFileRoute('/_guest/signup')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className='flex min-h-full w-full items-center justify-center p-6 md:p-10'>
      <div className='w-full max-w-sm'>
        <SignupForm />
      </div>
    </div>
  );
}
