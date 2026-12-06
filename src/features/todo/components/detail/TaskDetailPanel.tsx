import { Sun, Trash2, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';

import { useTodo } from '../../contexts/todo-context';
import type { TaskStatus, TodoItem } from '../../todo.type';
import { getTaskStatus } from '../../utils/task.util';
import { TaskScheduleCard } from './TaskScheduleCard';
import { TaskStepsCard } from './TaskStepsCard';

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

export function TaskDetailPanel({
  task,
  onClose,
  hideCloseButton = false,
}: {
  task: TodoItem;
  onClose: () => void;
  hideCloseButton?: boolean;
}) {
  const { updateTask, moveTaskStatus, deleteTask } = useTodo();

  const createdLabel = new Date(task.createdAt).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const currentStatus = getTaskStatus(task);

  return (
    <div className='grid h-full grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto]'>
      <div className='flex h-14 shrink-0 items-center justify-between border-b px-4'>
        <span className='text-sm font-medium'>Task details</span>
        {!hideCloseButton && (
          <Button
            type='button'
            variant='ghost'
            size='icon-sm'
            onClick={onClose}
            aria-label='Close task details'
          >
            <X />
          </Button>
        )}
      </div>

      <ScrollArea
        direction='y'
        thumb='primary'
        track='transparent'
        className='h-full'
      >
        <div className='flex flex-col gap-4 p-4'>
          <TaskStepsCard task={task} />

          <div className='bg-muted/40 grid grid-cols-3 gap-1 rounded-lg border p-1'>
            {STATUS_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                type='button'
                size='xs'
                variant={currentStatus === opt.value ? 'secondary' : 'ghost'}
                onClick={() => moveTaskStatus(task.id, opt.value)}
                className='h-7 text-xs'
              >
                {opt.label}
              </Button>
            ))}
          </div>

          <Button
            type='button'
            variant={task.isToday ? 'default' : 'outline'}
            className='justify-start gap-2.5'
            onClick={() => updateTask(task.id, { isToday: !task.isToday })}
          >
            <Sun />
            <span>{task.isToday ? 'Added to Today' : 'Add to Today'}</span>
          </Button>

          <TaskScheduleCard task={task} />

          <Card size='sm' className='p-3'>
            <Textarea
              placeholder='Add note...'
              value={task.note}
              onChange={(e) => updateTask(task.id, { note: e.target.value })}
              rows={4}
              className='min-h-24 resize-none border-0 bg-transparent p-0 shadow-none focus-visible:ring-0'
              aria-label='Task note'
            />
          </Card>
        </div>
      </ScrollArea>

      <div className='text-muted-foreground flex h-12 shrink-0 items-center justify-between border-t px-4 text-xs'>
        <span>Created on {createdLabel}</span>
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          onClick={() => deleteTask(task.id)}
          aria-label='Delete task'
          className='text-muted-foreground hover:text-destructive'
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}
