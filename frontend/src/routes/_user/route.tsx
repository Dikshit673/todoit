import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

import { ScrollArea } from '@/components/ui/scroll-area';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { useAuth } from '@/features/auth/contexts/auth-context';
import { getSessionUser } from '@/features/auth/utils/auth.util';
import { TodoProvider } from '@/features/todo/contexts/TodoProvider';
import UserSidebar from '@/layouts/user/sidebar';

export const Route = createFileRoute('/_user')({
  beforeLoad: ({ location }) => {
    const user = getSessionUser();
    if (!user) {
      throw redirect({
        to: '/login',
        search: {
          redirect: location.href,
        },
      });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { user } = useAuth();

  return (
    <section className='h-full overflow-visible'>
      <TodoProvider key={user?.id ?? 'guest'}>
        <SidebarProvider className='h-svh min-h-0 overflow-hidden'>
          <UserSidebar />
          <SidebarInset className='min-h-0 min-w-0 flex-1 overflow-hidden'>
            <ScrollArea
              direction='y'
              thumb='primary'
              track='transparent'
              className='h-full'
            >
              <Outlet />
            </ScrollArea>
          </SidebarInset>
        </SidebarProvider>
      </TodoProvider>
    </section>
  );
}
