import { cn } from 'cn';
import { ArrowRight, Calendar } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { useTodo } from '../../contexts/todo-context';
import { formatDueDateLabel, getOffsetIsoDate } from '../../utils/date.util';
import { getTaskStatus } from '../../utils/task.util';

export function DashboardScheduleCard() {
  const { tasks, setActiveView, setSelectedTaskId, getListName } = useTodo();
  const todayIso = getOffsetIsoDate(0);

  const scheduledTasks = tasks
    .filter((t) => getTaskStatus(t) !== 'done')
    .filter((t) => Boolean(t.dueDate) || t.isToday)
    .sort((a, b) => {
      const aDate = a.dueDate ?? todayIso;
      const bDate = b.dueDate ?? todayIso;
      return aDate.localeCompare(bDate);
    })
    .slice(0, 6);

  return (
    <Card className='min-w-0 @3xl:col-span-3 @4xl:col-span-3'>
      <CardHeader className='border-b'>
        <CardTitle className='flex items-center gap-2'>
          <span>Schedule</span>
          <Badge variant='secondary' className='tabular-nums'>
            {scheduledTasks.length}
          </Badge>
        </CardTitle>
        <CardAction>
          <Button
            variant='ghost'
            size='xs'
            className='gap-1'
            onClick={() => setActiveView({ type: 'system', id: 'schedule' })}
          >
            Open
            <ArrowRight className='size-3.5' />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className='flex flex-col gap-2.5'>
        {scheduledTasks.length === 0 ? (
          <div className='text-muted-foreground flex flex-col items-center gap-2 py-6 text-center text-sm'>
            <Calendar className='size-6 opacity-50' />
            <span>No scheduled tasks</span>
          </div>
        ) : (
          scheduledTasks.map((task) => {
            const due = task.dueDate
              ? formatDueDateLabel(task.dueDate)
              : { label: 'Today', isOverdue: false };
            const status = getTaskStatus(task);
            return (
              <Card
                key={task.id}
                size='sm'
                role='button'
                tabIndex={0}
                onClick={() => setSelectedTaskId(task.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTaskId(task.id);
                  }
                }}
                className='hover:ring-primary/40 cursor-pointer transition-all'
              >
                <CardContent className='flex items-stretch gap-3'>
                  <span
                    className={cn(
                      'w-1 shrink-0 rounded-full',
                      due.isOverdue
                        ? 'bg-destructive'
                        : status === 'in_progress'
                          ? 'bg-amber-500'
                          : 'bg-sky-500'
                    )}
                  />
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-medium'>{task.title}</p>
                    <div className='text-muted-foreground mt-0.5 flex items-center gap-2 text-xs'>
                      <span
                        className={cn(
                          due.isOverdue && 'text-destructive font-medium'
                        )}
                      >
                        {due.label}
                      </span>
                      <span>•</span>
                      <span className='truncate'>
                        {getListName(task.listId)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
