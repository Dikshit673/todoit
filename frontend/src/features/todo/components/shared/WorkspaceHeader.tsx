import { ChevronRight, Home } from 'lucide-react';
import type { ReactNode } from 'react';

import { SidebarTrigger } from '@/components/ui/sidebar';

interface WorkspaceHeaderProps {
  children: ReactNode;
  actions?: ReactNode;
}

export function WorkspaceHeader({ children, actions }: WorkspaceHeaderProps) {
  return (
    <header className='flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4'>
      <div className='flex min-w-0 items-center gap-2 text-sm'>
        <SidebarTrigger />
        <Home className='text-muted-foreground size-4 shrink-0' />
        <ChevronRight className='text-muted-foreground size-3.5 shrink-0' />
        {children}
      </div>
      {actions}
    </header>
  );
}
