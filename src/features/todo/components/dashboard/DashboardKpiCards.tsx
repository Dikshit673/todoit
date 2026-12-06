import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import type { TodoItem } from '../../todo.type';
import { getOffsetIsoDate } from '../../utils/date.util';
import { getTaskStatus } from '../../utils/task.util';

export function DashboardKpiCards({ tasks }: { tasks: TodoItem[] }) {
  const todayIso = getOffsetIsoDate(0);
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => getTaskStatus(t) === 'done');
  const incompleteTasks = tasks.filter((t) => getTaskStatus(t) !== 'done');
  const inProgressTasks = tasks.filter(
    (t) => getTaskStatus(t) === 'in_progress'
  );
  const dueTodayTasks = incompleteTasks.filter(
    (t) => t.isToday || t.dueDate === todayIso
  );
  const overdueCount = incompleteTasks.filter(
    (t) => t.dueDate && t.dueDate < todayIso
  ).length;
  const importantCount = incompleteTasks.filter((t) => t.isImportant).length;
  const completionPct =
    totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  const dueTodayPct =
    incompleteTasks.length > 0
      ? Math.min(100, Math.round((dueTodayTasks.length / incompleteTasks.length) * 100))
      : 0;
  const inProgressPct =
    incompleteTasks.length > 0
      ? Math.min(100, Math.round((inProgressTasks.length / incompleteTasks.length) * 100))
      : 0;

  return (
    <div className='grid grid-cols-1 gap-4 @xl:grid-cols-3'>
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-sm'>
            <span className='h-4 w-1 rounded-full bg-sky-500' />
            <span>Due Today</span>
            <Badge variant='secondary' className='tabular-nums'>
              {dueTodayTasks.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-3'>
          <div className='flex items-baseline justify-between'>
            <div className='flex items-baseline gap-1.5'>
              <span className='text-2xl font-semibold tabular-nums'>
                {dueTodayTasks.length}
              </span>
              <span className='text-muted-foreground text-xs'>tasks</span>
            </div>
            <span className='text-muted-foreground text-xs'>
              {overdueCount > 0 ? `${overdueCount} overdue` : 'On track'}
            </span>
          </div>
          <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
            <div
              className='h-full rounded-full bg-sky-500 transition-all'
              style={{ width: `${dueTodayPct}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-sm'>
            <span className='h-4 w-1 rounded-full bg-amber-500' />
            <span>In Progress</span>
            <Badge variant='secondary' className='tabular-nums'>
              {inProgressTasks.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-3'>
          <div className='flex items-baseline justify-between'>
            <div className='flex items-baseline gap-1.5'>
              <span className='text-2xl font-semibold tabular-nums'>
                {inProgressTasks.length}
              </span>
              <span className='text-muted-foreground text-xs'>tasks</span>
            </div>
            <span className='text-muted-foreground text-xs'>
              {importantCount} important
            </span>
          </div>
          <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
            <div
              className='h-full rounded-full bg-amber-500 transition-all'
              style={{ width: `${inProgressPct}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-sm'>
            <span className='h-4 w-1 rounded-full bg-emerald-500' />
            <span>Completed</span>
            <Badge variant='secondary' className='tabular-nums'>
              {completedTasks.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-3'>
          <div className='flex items-baseline justify-between'>
            <div className='flex items-baseline gap-1.5'>
              <span className='text-2xl font-semibold tabular-nums'>
                {completedTasks.length}
              </span>
              <span className='text-muted-foreground text-xs'>tasks</span>
            </div>
            <span className='text-muted-foreground text-xs tabular-nums'>
              {completionPct}% done
            </span>
          </div>
          <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
            <div
              className='h-full rounded-full bg-emerald-500 transition-all'
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
