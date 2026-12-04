import { cn } from 'cn';
import {
  Calendar as CalendarIcon,
  Plus,
  Repeat,
  Star,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

import { useTodo } from '../contexts/todo-context';
import type { RepeatFrequency, TaskStatus, TodoItem } from '../todo.type';
import {
  formatDueDateLabel,
  getOffsetIsoDate,
  getTaskStatus,
  parseIsoDate,
  toIsoDate,
} from '../todo.util';

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

const REPEAT_OPTIONS: { value: RepeatFrequency; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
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
  const {
    updateTask,
    moveTaskStatus,
    toggleTaskComplete,
    toggleTaskImportant,
    deleteTask,
    addStep,
    toggleStep,
    deleteStep,
  } = useTodo();

  const [stepTitle, setStepTitle] = useState('');
  const [calendarOpen, setCalendarOpen] = useState(false);

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stepTitle.trim()) return;
    addStep(task.id, stepTitle);
    setStepTitle('');
  };

  const createdLabel = new Date(task.createdAt).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const dueInfo = task.dueDate ? formatDueDateLabel(task.dueDate) : null;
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
          {/* Title & Steps */}
          <Card size='sm' className='gap-2 p-3'>
            <div className='flex items-center gap-2.5 p-1'>
              <Checkbox
                checked={task.completed}
                onCheckedChange={() => toggleTaskComplete(task.id)}
                aria-label='Toggle task completed'
                className='size-4.5 rounded-full'
              />
              <Input
                value={task.title}
                onChange={(e) => updateTask(task.id, { title: e.target.value })}
                className={cn(
                  'focus-visible:border-input focus-visible:bg-background h-8 border-transparent bg-transparent px-1.5 font-medium shadow-none',
                  task.completed && 'text-muted-foreground line-through'
                )}
                aria-label='Task title'
              />
              <Button
                type='button'
                variant='ghost'
                size='icon-sm'
                onClick={() => toggleTaskImportant(task.id)}
                aria-label='Toggle important'
              >
                <Star
                  className={cn('size-4', task.isImportant && 'fill-current')}
                />
              </Button>
            </div>

            <Separator />

            {task.steps.length > 0 && (
              <div className='space-y-1.5 pl-1'>
                {task.steps.map((step) => (
                  <div
                    key={step.id}
                    className='group flex items-center gap-2 rounded-md px-1 py-0.5 text-sm'
                  >
                    <Checkbox
                      checked={step.completed}
                      onCheckedChange={() => toggleStep(task.id, step.id)}
                      aria-label={`Toggle step ${step.title}`}
                      className='rounded-full'
                    />
                    <span
                      className={cn(
                        'min-w-0 flex-1 truncate',
                        step.completed && 'text-muted-foreground line-through'
                      )}
                    >
                      {step.title}
                    </span>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon-xs'
                      onClick={() => deleteStep(task.id, step.id)}
                      aria-label={`Remove step ${step.title}`}
                      className='text-muted-foreground opacity-0 group-hover:opacity-100'
                    >
                      <X />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddStep} className='flex items-center gap-2'>
              <Plus className='text-muted-foreground ml-1 size-4 shrink-0' />
              <Input
                placeholder='Add step'
                value={stepTitle}
                onChange={(e) => setStepTitle(e.target.value)}
                className='focus-visible:border-input focus-visible:bg-background h-8 border-transparent bg-transparent px-1.5 text-sm shadow-none'
              />
            </form>
          </Card>

          {/* Status selector */}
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

          {/* Add to Today */}
          <Button
            type='button'
            variant={task.isToday ? 'secondary' : 'outline'}
            className='w-full justify-start gap-2.5'
            onClick={() => updateTask(task.id, { isToday: !task.isToday })}
          >
            <Sun className='size-4' />
            <span>{task.isToday ? 'Added to Today' : 'Add to Today'}</span>
          </Button>

          {/* Due Date & Repeat */}
          <Card size='sm' className='gap-3 p-3'>
            <div className='space-y-2'>
              <div className='flex items-center justify-between text-xs font-medium'>
                <span className='text-muted-foreground flex items-center gap-1.5'>
                  <CalendarIcon className='size-3.5' />
                  {dueInfo ? `Due ${dueInfo.label}` : 'Due date'}
                </span>
                {task.dueDate && (
                  <button
                    type='button'
                    onClick={() => updateTask(task.id, { dueDate: null })}
                    className='text-muted-foreground hover:text-foreground text-xs'
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className='flex flex-wrap gap-1.5'>
                <Button
                  type='button'
                  variant='outline'
                  size='xs'
                  onClick={() =>
                    updateTask(task.id, { dueDate: getOffsetIsoDate(0) })
                  }
                >
                  Today
                </Button>
                <Button
                  type='button'
                  variant='outline'
                  size='xs'
                  onClick={() =>
                    updateTask(task.id, { dueDate: getOffsetIsoDate(1) })
                  }
                >
                  Tomorrow
                </Button>
                <Button
                  type='button'
                  variant='outline'
                  size='xs'
                  onClick={() =>
                    updateTask(task.id, { dueDate: getOffsetIsoDate(7) })
                  }
                >
                  Next week
                </Button>
              </div>

              <DropdownMenu open={calendarOpen} onOpenChange={setCalendarOpen}>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      aria-label='Pick due date'
                      className={cn(
                        'w-full justify-start gap-2 text-xs font-normal',
                        !task.dueDate && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className='size-3.5' />
                      {task.dueDate
                        ? parseIsoDate(task.dueDate).toLocaleDateString(
                            undefined,
                            {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            }
                          )
                        : 'Pick a date'}
                    </Button>
                  }
                />
                <DropdownMenuContent align='start' className='w-auto p-0'>
                  <Calendar
                    mode='single'
                    selected={
                      task.dueDate ? parseIsoDate(task.dueDate) : undefined
                    }
                    onSelect={(date) => {
                      updateTask(task.id, {
                        dueDate: date ? toIsoDate(date) : null,
                      });
                      setCalendarOpen(false);
                    }}
                  />
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <Separator />

            <div className='space-y-2'>
              <div className='text-muted-foreground flex items-center gap-1.5 text-xs font-medium'>
                <Repeat className='size-3.5' />
                <span>Repeat</span>
              </div>
              <div className='grid grid-cols-4 gap-1'>
                {REPEAT_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    type='button'
                    size='xs'
                    variant={
                      task.repeat === option.value ? 'default' : 'outline'
                    }
                    onClick={() =>
                      updateTask(task.id, { repeat: option.value })
                    }
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>
          </Card>

          {/* Note */}
          <Card size='sm' className='p-3'>
            <Textarea
              placeholder='Add note...'
              value={task.note}
              onChange={(e) => updateTask(task.id, { note: e.target.value })}
              rows={4}
              className='min-h-24 resize-none border-0 bg-transparent p-3 shadow-none focus-visible:ring-0'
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
