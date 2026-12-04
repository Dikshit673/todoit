import { cn } from 'cn';
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Folder,
  Home,
  Plus,
  Star,
} from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SidebarTrigger } from '@/components/ui/sidebar';

import { useTodo } from '../contexts/todo-context';
import {
  formatDueDateLabel,
  getOffsetIsoDate,
  getTaskStatus,
} from '../todo.util';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function HomeDashboard() {
  const {
    user,
    tasks,
    lists,
    setActiveView,
    setTaskViewMode,
    setSelectedTaskId,
    getListName,
    addTask,
    toggleTaskComplete,
    toggleTaskImportant,
  } = useTodo();

  const [quickTitle, setQuickTitle] = useState('');

  const todayIso = getOffsetIsoDate(0);
  const firstName = user.name.trim().split(/\s+/)[0] || 'there';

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

  // Sort incomplete tasks by importance first, then dueDate, then createdAt
  const topTasks = [...incompleteTasks]
    .sort((a, b) => {
      if (a.isImportant !== b.isImportant) return a.isImportant ? -1 : 1;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate !== b.dueDate) return a.dueDate ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    })
    .slice(0, 7);

  const scheduledTasks = [...incompleteTasks]
    .filter((t) => Boolean(t.dueDate) || t.isToday)
    .sort((a, b) => {
      const aDate = a.dueDate ?? todayIso;
      const bDate = b.dueDate ?? todayIso;
      return aDate.localeCompare(bDate);
    })
    .slice(0, 6);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addTask(quickTitle);
    setQuickTitle('');
  };

  return (
    <div className='flex h-full min-h-0 flex-1 flex-col'>
      {/* Top breadcrumb bar */}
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
        <div className='mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6'>
          {/* Greeting & quick view pills */}
          <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              <h1 className='text-2xl font-semibold tracking-tight'>
                {getGreeting()}, {firstName}
              </h1>
              <p className='text-muted-foreground text-sm'>
                Here is an overview of your tasks and upcoming schedule.
              </p>
            </div>
            <div className='flex items-center gap-1.5 self-start rounded-lg border p-1'>
              <Button size='sm' variant='secondary' className='h-7 px-2.5 text-xs'>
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

          {/* 3 Summary KPI Cards (Due Today, In Progress, Completed — In Review removed) */}
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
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
                    style={{
                      width: `${incompleteTasks.length > 0 ? Math.min(100, Math.round((dueTodayTasks.length / incompleteTasks.length) * 100)) : 0}%`,
                    }}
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
                    style={{
                      width: `${incompleteTasks.length > 0 ? Math.min(100, Math.round((inProgressTasks.length / incompleteTasks.length) * 100)) : 0}%`,
                    }}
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

          {/* Bento Grid: My Tasks, Lists, Schedule */}
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-12'>
            {/* My Tasks Card */}
            <Card className='lg:col-span-6'>
              <CardHeader className='border-b'>
                <CardTitle className='flex items-center gap-2'>
                  <span>My Tasks</span>
                  <Badge variant='secondary' className='tabular-nums'>
                    {incompleteTasks.length}
                  </Badge>
                </CardTitle>
                <CardAction>
                  <Button
                    variant='ghost'
                    size='xs'
                    className='gap-1'
                    onClick={() =>
                      setActiveView({ type: 'system', id: 'tasks' })
                    }
                  >
                    View all
                    <ArrowRight className='size-3.5' />
                  </Button>
                </CardAction>
              </CardHeader>

              <CardContent className='flex-1 divide-y px-0'>
                {topTasks.length === 0 ? (
                  <p className='text-muted-foreground px-4 py-8 text-center text-sm'>
                    All caught up! Add a task below to get started.
                  </p>
                ) : (
                  topTasks.map((task) => {
                    const due = task.dueDate
                      ? formatDueDateLabel(task.dueDate)
                      : null;
                    return (
                      <div
                        key={task.id}
                        className='hover:bg-accent/50 flex items-center gap-3 px-4 py-2.5 transition-colors'
                      >
                        <Checkbox
                          checked={task.completed}
                          onCheckedChange={() => toggleTaskComplete(task.id)}
                          aria-label={`Mark "${task.title}" complete`}
                          className='size-4.5 rounded-full'
                        />
                        <button
                          type='button'
                          onClick={() => setSelectedTaskId(task.id)}
                          className='min-w-0 flex-1 text-left'
                        >
                          <p className='truncate text-sm font-medium'>
                            {task.title}
                          </p>
                          <p className='text-muted-foreground truncate text-xs'>
                            {getListName(task.listId)}
                          </p>
                        </button>
                        <div className='flex shrink-0 items-center gap-2'>
                          {due && (
                            <span
                              className={cn(
                                'text-xs',
                                due.isOverdue
                                  ? 'text-destructive font-medium'
                                  : 'text-muted-foreground'
                              )}
                            >
                              {due.label}
                            </span>
                          )}
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon-xs'
                            onClick={() => toggleTaskImportant(task.id)}
                            aria-label={
                              task.isImportant
                                ? 'Remove importance'
                                : 'Mark as important'
                            }
                          >
                            <Star
                              className={cn(
                                'size-3.5',
                                task.isImportant
                                  ? 'fill-amber-500 text-amber-500'
                                  : 'text-muted-foreground'
                              )}
                            />
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>

              <CardFooter>
                <form
                  onSubmit={handleQuickAdd}
                  className='flex w-full items-center gap-2'
                >
                  <Plus className='text-muted-foreground size-4 shrink-0' />
                  <Input
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    placeholder='Add new task...'
                    className='h-7 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0'
                    aria-label='Quick add task'
                  />
                  {quickTitle.trim() && (
                    <Button type='submit' size='xs'>
                      Add
                    </Button>
                  )}
                </form>
              </CardFooter>
            </Card>

            {/* Lists Card */}
            <Card className='lg:col-span-3'>
              <CardHeader className='border-b'>
                <CardTitle className='flex items-center gap-2'>
                  <span>Lists</span>
                  <Badge variant='secondary' className='tabular-nums'>
                    {lists.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className='flex flex-col gap-3'>
                {lists.length === 0 ? (
                  <p className='text-muted-foreground py-6 text-center text-sm'>
                    No custom lists yet.
                  </p>
                ) : (
                  lists.map((list) => {
                    const listTasks = tasks.filter((t) => t.listId === list.id);
                    const doneCount = listTasks.filter(
                      (t) => t.completed
                    ).length;
                    const pct =
                      listTasks.length > 0
                        ? Math.round((doneCount / listTasks.length) * 100)
                        : 0;
                    return (
                      <Card
                        key={list.id}
                        size='sm'
                        role='button'
                        tabIndex={0}
                        onClick={() =>
                          setActiveView({ type: 'list', id: list.id })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveView({ type: 'list', id: list.id });
                          }
                        }}
                        className='hover:ring-primary/40 cursor-pointer transition-all'
                      >
                        <CardHeader>
                          <CardTitle className='flex items-center gap-2'>
                            <Folder className='text-muted-foreground size-4 shrink-0' />
                            <span className='truncate'>{list.name}</span>
                          </CardTitle>
                          <CardAction className='text-muted-foreground text-xs tabular-nums'>
                            {doneCount}/{listTasks.length}
                          </CardAction>
                        </CardHeader>
                        <CardContent className='space-y-1'>
                          <div className='flex items-center justify-between text-xs'>
                            <span className='text-muted-foreground'>
                              Progress
                            </span>
                            <span className='font-medium tabular-nums'>
                              {pct}%
                            </span>
                          </div>
                          <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                            <div
                              className='bg-primary h-full rounded-full transition-all'
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </CardContent>
            </Card>

            {/* Schedule Card */}
            <Card className='lg:col-span-3'>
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
                    onClick={() =>
                      setActiveView({ type: 'system', id: 'schedule' })
                    }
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
                            <p className='truncate text-sm font-medium'>
                              {task.title}
                            </p>
                            <div className='text-muted-foreground mt-0.5 flex items-center gap-2 text-xs'>
                              <span
                                className={cn(
                                  due.isOverdue &&
                                    'text-destructive font-medium'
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
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
