import { ChevronRight, Home } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SidebarTrigger } from '@/components/ui/sidebar';

import { useTodo } from '../../contexts/todo-context';
import { getGreeting } from '../../utils/date.util';
import { DashboardKpiCards } from './DashboardKpiCards';
import { DashboardListsCard } from './DashboardListsCard';
import { DashboardMyTasksCard } from './DashboardMyTasksCard';
import { DashboardScheduleCard } from './DashboardScheduleCard';

export function HomeDashboard() {
  const { user, tasks, setActiveView, setTaskViewMode } = useTodo();
  const firstName = user.name.trim().split(/\s+/)[0] || 'there';

  return (
    <div className='flex h-full min-h-0 flex-1 flex-col'>
      <header className='flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4'>
        <div className='flex items-center gap-2 text-sm'>
          <SidebarTrigger />
          <Home className='text-muted-foreground size-4' />
          <ChevronRight className='text-muted-foreground size-3.5' />
          <span className='text-muted-foreground'>Dashboard</span>
          <ChevronRight className='text-muted-foreground size-3.5' />
          <span className='font-medium'>Overview</span>
        </div>
      </header>

      <ScrollArea
        direction='y'
        thumb='primary'
        track='transparent'
        className='min-h-0 flex-1'
      >
        <div className='@container mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 @md:p-6'>
          <div className='flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between'>
            <div>
              <h1 className='text-2xl font-semibold tracking-tight'>
                {getGreeting()}, {firstName}
              </h1>
              <p className='text-muted-foreground text-sm'>
                Here is an overview of your tasks and upcoming schedule.
              </p>
            </div>
            <div className='flex items-center gap-1.5 self-start rounded-lg border p-1'>
              <Button
                size='sm'
                variant='secondary'
                className='h-7 px-2.5 text-xs'
              >
                Overview
              </Button>
              <Button
                size='sm'
                variant='ghost'
                className='h-7 px-2.5 text-xs'
                onClick={() => {
                  setTaskViewMode('board');
                  setActiveView({ type: 'system', id: 'tasks' });
                }}
              >
                My Tasks
              </Button>
              <Button
                size='sm'
                variant='ghost'
                className='h-7 px-2.5 text-xs'
                onClick={() =>
                  setActiveView({ type: 'system', id: 'schedule' })
                }
              >
                Schedule
              </Button>
            </div>
          </div>

          <DashboardKpiCards tasks={tasks} />

          <div className='grid grid-cols-1 gap-4 @xl:grid-cols-2 @3xl:grid-cols-11 @4xl:grid-cols-12'>
            <DashboardMyTasksCard />
            <DashboardListsCard />
            <DashboardScheduleCard />
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
