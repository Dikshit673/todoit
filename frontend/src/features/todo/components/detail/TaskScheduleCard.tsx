import { cn } from 'cn';
import { Calendar as CalendarIcon, Repeat } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';

import { useTodo } from '../../contexts/todo-context';
import type { RepeatFrequency, TodoItem } from '../../todo.type';
import {
  formatDueDateLabel,
  getOffsetIsoDate,
  parseIsoDate,
  toIsoDate,
} from '../../utils/date.util';

const REPEAT_OPTIONS: { value: RepeatFrequency; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export function TaskScheduleCard({ task }: { task: TodoItem }) {
  const { updateTask } = useTodo();
  const [calendarOpen, setCalendarOpen] = useState(false);

  const dueInfo = task.dueDate ? formatDueDateLabel(task.dueDate) : null;

  return (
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
                  ? parseIsoDate(task.dueDate).toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'Pick a date'}
              </Button>
            }
          />
          <DropdownMenuContent align='start' className='w-auto p-0'>
            <Calendar
              mode='single'
              selected={task.dueDate ? parseIsoDate(task.dueDate) : undefined}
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
              variant={task.repeat === option.value ? 'default' : 'outline'}
              onClick={() => updateTask(task.id, { repeat: option.value })}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>
    </Card>
  );
}
