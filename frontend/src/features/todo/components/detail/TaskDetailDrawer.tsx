import { useSyncExternalStore } from 'react';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

import type { TodoItem } from '../../model/types';
import { TaskDetailPanel } from './TaskDetailPanel';

const DESKTOP_LG_QUERY = '(min-width: 1024px)';

function subscribeDesktopLg(callback: () => void) {
  const mql = window.matchMedia(DESKTOP_LG_QUERY);
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getDesktopLgSnapshot() {
  return window.matchMedia(DESKTOP_LG_QUERY).matches;
}

function useIsDesktopLg() {
  return useSyncExternalStore(
    subscribeDesktopLg,
    getDesktopLgSnapshot,
    () => true
  );
}

interface TaskDetailDrawerProps {
  task: TodoItem | null;
  onClose: () => void;
}

export function TaskDetailDrawer({ task, onClose }: TaskDetailDrawerProps) {
  const isDesktop = useIsDesktopLg();

  if (isDesktop) {
    if (!task) return null;
    return (
      <aside className='bg-background hidden h-full w-80 shrink-0 border-l lg:block xl:w-96'>
        <TaskDetailPanel task={task} onClose={onClose} />
      </aside>
    );
  }

  return (
    <Sheet
      open={Boolean(task)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent side='right' className='w-full p-0 sm:max-w-sm'>
        <SheetHeader className='sr-only'>
          <SheetTitle>Task details</SheetTitle>
          <SheetDescription>Edit selected task details.</SheetDescription>
        </SheetHeader>
        {task && (
          <TaskDetailPanel task={task} hideCloseButton onClose={onClose} />
        )}
      </SheetContent>
    </Sheet>
  );
}
