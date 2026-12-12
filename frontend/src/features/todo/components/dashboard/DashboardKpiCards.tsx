import { cn } from 'cn';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { getOffsetIsoDate } from '../../model/date';
import { getTaskStatus } from '../../model/selectors';
import type { TodoItem } from '../../model/types';
import { ProgressBar } from '../shared/ProgressBar';

interface KpiStat {
  title: string;
  accentClass: string;
  count: number;
  subtitle: string;
  percentage: number;
}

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

  const toIncompletePct = (count: number) =>
    incompleteTasks.length > 0
      ? Math.min(100, Math.round((count / incompleteTasks.length) * 100))
      : 0;

  const completionPct =
    totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  const cards: KpiStat[] = [
    {
      title: 'Due Today',
      accentClass: 'bg-sky-500',
      count: dueTodayTasks.length,
      subtitle: overdueCount > 0 ? `${overdueCount} overdue` : 'On track',
      percentage: toIncompletePct(dueTodayTasks.length),
    },
    {
      title: 'In Progress',
      accentClass: 'bg-amber-500',
      count: inProgressTasks.length,
      subtitle: `${importantCount} important`,
      percentage: toIncompletePct(inProgressTasks.length),
    },
    {
      title: 'Completed',
      accentClass: 'bg-emerald-500',
      count: completedTasks.length,
      subtitle: `${completionPct}% done`,
      percentage: completionPct,
    },
  ];

  return (
    <div className='grid grid-cols-1 gap-4 @xl:grid-cols-3'>
      {cards.map((stat) => (
        <Card key={stat.title}>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-sm'>
              <span className={cn('h-4 w-1 rounded-full', stat.accentClass)} />
              <span>{stat.title}</span>
              <Badge variant='secondary' className='tabular-nums'>
                {stat.count}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            <div className='flex items-baseline justify-between'>
              <div className='flex items-baseline gap-1.5'>
                <span className='text-2xl font-semibold tabular-nums'>
                  {stat.count}
                </span>
                <span className='text-muted-foreground text-xs'>tasks</span>
              </div>
              <span className='text-muted-foreground text-xs tabular-nums'>
                {stat.subtitle}
              </span>
            </div>
            <ProgressBar value={stat.percentage} barClassName={stat.accentClass} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
