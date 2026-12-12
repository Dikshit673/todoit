import { cn } from 'cn';
import {
  Calendar,
  FileText,
  ListChecks,
  Repeat,
  Star,
  Sun,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

import { formatDueDateLabel } from '../../model/date';
import type { TodoItem } from '../../model/types';

interface TaskRowProps {
  task: TodoItem;
  listName: string;
  showListBadge: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onToggleComplete: () => void;
  onToggleImportant: () => void;
}

export function TaskRow({
  task,
  listName,
  showListBadge,
  isSelected,
  onSelect,
  onToggleComplete,
  onToggleImportant,
}: TaskRowProps) {
  const dueInfo = task.dueDate ? formatDueDateLabel(task.dueDate) : null;
  const completedSteps = task.steps.filter((s) => s.completed).length;

  return (
    <div
      role='button'
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        'group bg-card hover:bg-accent/50 flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-2',
        isSelected && 'border-ring bg-accent/60'
      )}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        className='flex items-center'
      >
        <Checkbox
          checked={task.completed}
          onCheckedChange={onToggleComplete}
          aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
          className='size-4.5 rounded-full'
        />
      </div>

      <div className='min-w-0 flex-1'>
        <p
          className={cn(
            'truncate text-sm font-medium',
            task.completed && 'text-muted-foreground line-through'
          )}
        >
          {task.title}
        </p>

        {(showListBadge ||
          task.isToday ||
          dueInfo ||
          task.repeat !== 'none' ||
          task.steps.length > 0 ||
          task.note.trim().length > 0) && (
          <div className='text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs'>
            {showListBadge && <span>{listName}</span>}

            {task.isToday && (
              <span className='inline-flex items-center gap-1'>
                <Sun className='size-3' />
                Today
              </span>
            )}

            {dueInfo && (
              <span
                className={cn(
                  'inline-flex items-center gap-1',
                  dueInfo.isOverdue && !task.completed && 'text-destructive'
                )}
              >
                <Calendar className='size-3' />
                {dueInfo.label}
              </span>
            )}

            {task.repeat !== 'none' && (
              <span className='inline-flex items-center gap-1 capitalize'>
                <Repeat className='size-3' />
                {task.repeat}
              </span>
            )}

            {task.steps.length > 0 && (
              <span className='inline-flex items-center gap-1'>
                <ListChecks className='size-3' />
                {completedSteps} of {task.steps.length}
              </span>
            )}

            {task.note.trim().length > 0 && (
              <span className='inline-flex items-center gap-1'>
                <FileText className='size-3' />
                Note
              </span>
            )}
          </div>
        )}
      </div>

      <Button
        type='button'
        variant='ghost'
        size='icon-sm'
        aria-label={
          task.isImportant ? 'Remove importance' : 'Mark as important'
        }
        onClick={(e) => {
          e.stopPropagation();
          onToggleImportant();
        }}
        className={cn(
          'shrink-0',
          task.isImportant
            ? 'text-foreground'
            : 'text-muted-foreground opacity-60 group-hover:opacity-100'
        )}
      >
        <Star className={cn('size-4', task.isImportant && 'fill-current')} />
      </Button>
    </div>
  );
}
