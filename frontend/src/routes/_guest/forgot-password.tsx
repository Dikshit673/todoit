import { createFileRoute } from '@tanstack/react-router';

import ForgotPasswordForm from '@/features/auth/components/forgot-password/ForgotPasswordForm';

export const Route = createFileRoute('/_guest/forgot-password')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className='flex min-h-full w-full items-center justify-center p-6 md:p-10'>
      <div className='w-full max-w-sm'>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
