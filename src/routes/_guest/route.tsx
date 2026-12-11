import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

import { ScrollArea } from '@/components/ui/scroll-area';
import { getSessionUser } from '@/features/auth/utils/auth.util';
import Header from '@/layouts/guest/header';

export const Route = createFileRoute('/_guest')({
  beforeLoad: () => {
    const user = getSessionUser();
    if (user) {
      throw redirect({
        to: '/dashboard',
      });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className='grid h-full min-h-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-2'>
      <div className='p-4 pb-0'>
        <Header />
      </div>

      <ScrollArea
        direction='y'
        thumb='primary'
        track='transparent'
        className='h-full'
      >
        <Outlet />
      </ScrollArea>
    </div>
  );
}
