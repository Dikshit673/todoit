import { cn } from 'cn';
import { CheckSquare, FileText, Star, Sun } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import type { TaskStatus, TodoItem } from '../../todo.type';
import { formatDueDateLabel } from '../../utils/date.util';

interface BoardTaskCardProps {
  task: TodoItem;
  columnId: TaskStatus;
  listName: string;
  isSelected: boolean;
  isDragging: boolean;
  onSelect: () => void;
  onToggleImportant: () => void;
  onDragStart: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
}

export function BoardTaskCard({
  task,
  columnId,
  listName,
  isSelected,
  isDragging,
  onSelect,
  onToggleImportant,
  onDragStart,
  onDragEnd,
}: BoardTaskCardProps) {
  const due = task.dueDate ? formatDueDateLabel(task.dueDate) : null;
  const completedSteps = task.steps.filter((s) => s.completed).length;
  const stepPct =
    task.steps.length > 0
      ? Math.round((completedSteps / task.steps.length) * 100)
      : 0;
  const hasBadges = task.isImportant || task.isToday;
  const hasSteps = task.steps.length > 0;
  const hasNote = task.note.trim().length > 0;

  return (
    <Card
      size='sm'
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onSelect}
      role='button'
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        'hover:ring-primary/40 cursor-pointer transition-all',
        isSelected && 'ring-primary ring-2',
        isDragging && 'opacity-50'
      )}
    >
      <CardHeader>
        <CardDescription className='flex items-center gap-2 text-xs'>
          <span className='truncate'>{listName}</span>
          {columnId === 'done' ? (
            <span className='font-medium text-emerald-500'>Done</span>
          ) : (
            due && (
              <span
                className={cn(
                  'shrink-0',
                  due.isOverdue && 'text-destructive font-medium'
                )}
              >
                • {due.label}
              </span>
            )
          )}
        </CardDescription>
        <CardTitle
          className={cn(
            task.completed && 'text-muted-foreground line-through'
          )}
        >
          {task.title}
        </CardTitle>
        <CardAction>
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            onClick={(e) => {
              e.stopPropagation();
              onToggleImportant();
            }}
            aria-label={
              task.isImportant ? 'Remove importance' : 'Mark as important'
            }
          >
            <Star
              className={cn(
                task.isImportant
                  ? 'fill-amber-500 text-amber-500'
                  : 'text-muted-foreground'
              )}
            />
          </Button>
        </CardAction>
      </CardHeader>

      {(hasBadges || hasSteps) && (
        <CardContent className='space-y-2'>
          {hasBadges && (
            <div className='flex flex-wrap items-center gap-1.5'>
              {task.isImportant && (
                <Badge
                  variant='secondary'
                  className='gap-1 bg-amber-500/15 text-amber-600 dark:text-amber-400'
                >
                  <Star className='size-2.5 fill-current' />
                  Important
                </Badge>
              )}
              {task.isToday && (
                <Badge
                  variant='secondary'
                  className='gap-1 bg-sky-500/15 text-sky-600 dark:text-sky-400'
                >
                  <Sun className='size-2.5' />
                  Today
                </Badge>
              )}
            </div>
          )}

          {hasSteps && (
            <div className='space-y-1'>
              <div className='flex items-center justify-between text-xs'>
                <span className='text-muted-foreground'>Subtasks</span>
                <span className='font-medium tabular-nums'>
                  {completedSteps}/{task.steps.length}
                </span>
              </div>
              <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                <div
                  className='bg-primary h-full rounded-full transition-all'
                  style={{ width: `${stepPct}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      )}

      {(hasSteps || hasNote) && (
        <CardFooter className='text-muted-foreground gap-3 text-xs'>
          {hasSteps && (
            <span className='inline-flex items-center gap-1'>
              <CheckSquare className='size-3.5' />
              {task.steps.length}
            </span>
          )}
          {hasNote && <FileText className='size-3.5' />}
        </CardFooter>
      )}
    </Card>
  );
}
