import { cn } from 'cn';
import { ArrowRight, Plus, Star } from 'lucide-react';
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

import { useTodo } from '../../contexts/todo-context';
import { formatDueDateLabel } from '../../utils/date.util';
import { getTaskStatus } from '../../utils/task.util';

export function DashboardMyTasksCard() {
  const {
    tasks,
    setActiveView,
    setSelectedTaskId,
    getListName,
    addTask,
    toggleTaskComplete,
    toggleTaskImportant,
  } = useTodo();

  const [quickTitle, setQuickTitle] = useState('');

  const incompleteTasks = tasks.filter((t) => getTaskStatus(t) !== 'done');
  const topTasks = [...incompleteTasks]
    .sort((a, b) => {
      if (a.isImportant !== b.isImportant) return a.isImportant ? -1 : 1;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate !== b.dueDate) return a.dueDate ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    })
    .slice(0, 7);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addTask(quickTitle);
    setQuickTitle('');
  };

  return (
    <Card className='min-w-0 @xl:col-span-2 @3xl:col-span-5 @4xl:col-span-6'>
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
            onClick={() => setActiveView({ type: 'system', id: 'tasks' })}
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
            const due = task.dueDate ? formatDueDateLabel(task.dueDate) : null;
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
                  <p className='truncate text-sm font-medium'>{task.title}</p>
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
  );
}
