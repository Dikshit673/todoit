import {
  Calendar as CalendarIcon,
  ChevronRight,
  Home,
  Plus,
} from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SidebarTrigger } from '@/components/ui/sidebar';

import { useTodo } from '../contexts/todo-context';
import {
  formatDueDateLabel,
  getOffsetIsoDate,
  parseIsoDate,
  toIsoDate,
} from '../todo.util';
import { TaskRow } from './TaskRow';

export function ScheduleView() {
  const {
    visibleTasks,
    selectedTaskId,
    setSelectedTaskId,
    getListName,
    addTask,
    toggleTaskComplete,
    toggleTaskImportant,
  } = useTodo();

  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(getOffsetIsoDate(0));
  const [calendarOpen, setCalendarOpen] = useState(false);

  const todayIso = getOffsetIsoDate(0);
  const incompleteTasks = visibleTasks.filter((t) => !t.completed);

  const overdueTasks = incompleteTasks.filter(
    (t) => t.dueDate && t.dueDate < todayIso
  );
  const todayTasks = incompleteTasks.filter(
    (t) => t.dueDate === todayIso || (!t.dueDate && t.isToday)
  );
  const upcomingTasks = incompleteTasks
    .filter((t) => t.dueDate && t.dueDate > todayIso)
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addTask(newTitle, {
      dueDate: newDate || todayIso,
      isToday: newDate === todayIso,
    });
    setNewTitle('');
  };

  return (
    <div className='flex min-h-0 min-w-0 flex-1 flex-col'>
      <header className='flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4'>
        <div className='flex items-center gap-2 text-sm'>
          <SidebarTrigger />
          <Home className='text-muted-foreground size-4' />
          <ChevronRight className='text-muted-foreground size-3.5' />
          <span className='font-medium'>Schedule</span>
          <Badge variant='secondary' className='h-5 px-1.5 text-xs tabular-nums'>
            {incompleteTasks.length}
          </Badge>
        </div>
      </header>

      <div className='border-b p-4'>
        <div className='mb-3 flex items-center gap-2'>
          <CalendarIcon className='text-muted-foreground size-5' />
          <h1 className='text-xl font-semibold tracking-tight'>Schedule</h1>
        </div>
        <form onSubmit={handleAdd} className='flex flex-col gap-2 sm:flex-row'>
          <InputGroup className='flex-1'>
            <InputGroupAddon align='inline-start'>
              <Plus />
            </InputGroupAddon>
            <InputGroupInput
              placeholder='Schedule a task...'
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              aria-label='Schedule a task'
            />
            {newTitle.trim() && (
              <InputGroupAddon align='inline-end'>
                <InputGroupButton type='submit' size='xs' variant='default'>
                  Add
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
          <DropdownMenu open={calendarOpen} onOpenChange={setCalendarOpen}>
            <DropdownMenuTrigger
              render={
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  aria-label='Schedule date'
                  className='h-9 justify-start gap-2 font-normal'
                >
                  <CalendarIcon className='size-4' />
                  {formatDueDateLabel(newDate).label}
                </Button>
              }
            />
            <DropdownMenuContent align='end' className='w-auto p-0'>
              <Calendar
                mode='single'
                selected={parseIsoDate(newDate)}
                onSelect={(date) => {
                  if (date) {
                    setNewDate(toIsoDate(date));
                    setCalendarOpen(false);
                  }
                }}
              />
            </DropdownMenuContent>
          </DropdownMenu>
          <Button type='submit' size='sm' className='sm:hidden' disabled={!newTitle.trim()}>
            Add scheduled task
          </Button>
        </form>
      </div>

      <ScrollArea
        direction='y'
        thumb='primary'
        track='transparent'
        className='min-h-0 flex-1'
      >
        <div className='flex flex-col gap-6 p-4'>
          {incompleteTasks.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-16 text-center'>
              <CalendarIcon className='text-muted-foreground mb-2 size-8 opacity-60' />
              <p className='text-sm font-medium'>No scheduled tasks</p>
              <p className='text-muted-foreground text-xs'>
                Add a task with a due date above to plan your schedule.
              </p>
            </div>
          ) : (
            <>
              {overdueTasks.length > 0 && (
                <section className='space-y-2'>
                  <div className='flex items-center gap-2'>
                    <span className='bg-destructive h-3.5 w-1 rounded-full' />
                    <h2 className='text-destructive text-sm font-semibold'>
                      Overdue
                    </h2>
                    <Badge variant='secondary' className='h-5 px-1.5 text-xs tabular-nums'>
                      {overdueTasks.length}
                    </Badge>
                  </div>
                  <div className='space-y-1.5'>
                    {overdueTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        isSelected={selectedTaskId === task.id}
                        showListBadge
                        listName={getListName(task.listId)}
                        onSelect={() => setSelectedTaskId(task.id)}
                        onToggleComplete={() => toggleTaskComplete(task.id)}
                        onToggleImportant={() => toggleTaskImportant(task.id)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {todayTasks.length > 0 && (
                <section className='space-y-2'>
                  <div className='flex items-center gap-2'>
                    <span className='h-3.5 w-1 rounded-full bg-sky-500' />
                    <h2 className='text-sm font-semibold'>Today</h2>
                    <Badge variant='secondary' className='h-5 px-1.5 text-xs tabular-nums'>
                      {todayTasks.length}
                    </Badge>
                  </div>
                  <div className='space-y-1.5'>
                    {todayTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        isSelected={selectedTaskId === task.id}
                        showListBadge
                        listName={getListName(task.listId)}
                        onSelect={() => setSelectedTaskId(task.id)}
                        onToggleComplete={() => toggleTaskComplete(task.id)}
                        onToggleImportant={() => toggleTaskImportant(task.id)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {upcomingTasks.length > 0 && (
                <section className='space-y-2'>
                  <div className='flex items-center gap-2'>
                    <span className='h-3.5 w-1 rounded-full bg-amber-500' />
                    <h2 className='text-sm font-semibold'>Upcoming</h2>
                    <Badge variant='secondary' className='h-5 px-1.5 text-xs tabular-nums'>
                      {upcomingTasks.length}
                    </Badge>
                  </div>
                  <div className='space-y-1.5'>
                    {upcomingTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        isSelected={selectedTaskId === task.id}
                        showListBadge
                        listName={getListName(task.listId)}
                        onSelect={() => setSelectedTaskId(task.id)}
                        onToggleComplete={() => toggleTaskComplete(task.id)}
                        onToggleImportant={() => toggleTaskImportant(task.id)}
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
