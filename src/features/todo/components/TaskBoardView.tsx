import { cn } from 'cn';
import { CheckSquare, FileText, Plus, Star, Sun } from 'lucide-react';
import { useState } from 'react';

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
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

import { useTodo } from '../contexts/todo-context';
import type { TaskStatus, TodoItem } from '../todo.type';
import { formatDueDateLabel, getTaskStatus } from '../todo.util';

interface BoardColumn {
  id: TaskStatus;
  title: string;
  accentClass: string;
}

const COLUMNS: BoardColumn[] = [
  { id: 'todo', title: 'To Do', accentClass: 'bg-sky-500' },
  { id: 'in_progress', title: 'In Progress', accentClass: 'bg-amber-500' },
  { id: 'done', title: 'Done', accentClass: 'bg-emerald-500' },
];

export function TaskBoardView({ tasks }: { tasks: TodoItem[] }) {
  const {
    selectedTaskId,
    setSelectedTaskId,
    getListName,
    addTask,
    moveTaskStatus,
    toggleTaskImportant,
  } = useTodo();

  const [addingColumn, setAddingColumn] = useState<TaskStatus | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const handleCreateInColumn = (e: React.FormEvent, status: TaskStatus) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addTask(newTitle, { status });
    setNewTitle('');
    setAddingColumn(null);
  };

  return (
    <ScrollArea
      direction='x'
      thumb='primary'
      track='transparent'
      className='h-full w-full'
    >
      <div className='flex h-full min-h-0 w-max min-w-full gap-4 p-4'>
        {COLUMNS.map((column) => {
          const columnTasks = tasks.filter(
            (task) => getTaskStatus(task) === column.id
          );
          const isDragOver = dragOverColumn === column.id;

          return (
            <Card
              key={column.id}
              size='sm'
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverColumn !== column.id) {
                  setDragOverColumn(column.id);
                }
              }}
              onDragLeave={() => {
                if (dragOverColumn === column.id) {
                  setDragOverColumn(null);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                const taskId = e.dataTransfer.getData('text/plain');
                if (taskId) {
                  moveTaskStatus(taskId, column.id);
                }
                setDragOverColumn(null);
                setDraggingId(null);
              }}
              className={cn(
                'bg-muted/30 grid h-full min-h-0 w-80 shrink-0 grid-rows-[auto_minmax(0,1fr)_auto] transition-colors md:min-w-72 md:flex-1',
                isDragOver && 'ring-primary bg-primary/5'
              )}
            >
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <span
                  className={cn('h-4 w-1 rounded-full', column.accentClass)}
                />
                <span>{column.title}</span>
                <Badge variant='secondary' className='tabular-nums'>
                  {columnTasks.length}
                </Badge>
              </CardTitle>
              <CardAction>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon-xs'
                  onClick={() => {
                    setAddingColumn(
                      addingColumn === column.id ? null : column.id
                    );
                    setNewTitle('');
                  }}
                  aria-label={`Add task to ${column.title}`}
                >
                  <Plus />
                </Button>
              </CardAction>
            </CardHeader>

            <ScrollArea
              direction='y'
              thumb='primary'
              track='transparent'
              className='min-h-0'
            >
              <CardContent className='flex flex-col gap-2.5 py-0.5'>
              {columnTasks.map((task) => {
                const due = task.dueDate
                  ? formatDueDateLabel(task.dueDate)
                  : null;
                const completedSteps = task.steps.filter(
                  (s) => s.completed
                ).length;
                const stepPct =
                  task.steps.length > 0
                    ? Math.round((completedSteps / task.steps.length) * 100)
                    : 0;
                const isSelected = selectedTaskId === task.id;
                const hasBadges = task.isImportant || task.isToday;
                const hasSteps = task.steps.length > 0;
                const hasNote = task.note.trim().length > 0;

                return (
                  <Card
                    key={task.id}
                    size='sm'
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', task.id);
                      e.dataTransfer.effectAllowed = 'move';
                      setDraggingId(task.id);
                    }}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDragOverColumn(null);
                    }}
                    onClick={() => setSelectedTaskId(task.id)}
                    role='button'
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedTaskId(task.id);
                      }
                    }}
                    className={cn(
                      'hover:ring-primary/40 cursor-pointer transition-all',
                      isSelected && 'ring-primary ring-2',
                      draggingId === task.id && 'opacity-50'
                    )}
                  >
                    <CardHeader>
                      <CardDescription className='flex items-center gap-2 text-xs'>
                        <span className='truncate'>
                          {getListName(task.listId)}
                        </span>
                        {column.id === 'done' ? (
                          <span className='font-medium text-emerald-500'>
                            Done
                          </span>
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
                            toggleTaskImportant(task.id);
                          }}
                          aria-label={
                            task.isImportant
                              ? 'Remove importance'
                              : 'Mark as important'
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
                              <span className='text-muted-foreground'>
                                Subtasks
                              </span>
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
              })}

              {columnTasks.length === 0 && addingColumn !== column.id && (
                <div className='text-muted-foreground flex min-h-32 items-center justify-center rounded-lg border border-dashed py-6 text-xs'>
                  Drop tasks here
                </div>
              )}
              </CardContent>
            </ScrollArea>

            <CardFooter>
              {addingColumn === column.id ? (
                <form
                  onSubmit={(e) => handleCreateInColumn(e, column.id)}
                  className='flex w-full flex-col gap-2'
                >
                  <Input
                    autoFocus
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder='Task title...'
                    className='bg-background h-8 text-sm'
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setAddingColumn(null);
                        setNewTitle('');
                      }
                    }}
                  />
                  <div className='flex items-center justify-end gap-1.5'>
                    <Button
                      type='button'
                      variant='ghost'
                      size='xs'
                      onClick={() => {
                        setAddingColumn(null);
                        setNewTitle('');
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type='submit'
                      size='xs'
                      disabled={!newTitle.trim()}
                    >
                      Add
                    </Button>
                  </div>
                </form>
              ) : (
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='text-muted-foreground w-full justify-start gap-1.5 text-xs'
                  onClick={() => {
                    setAddingColumn(column.id);
                    setNewTitle('');
                  }}
                >
                  <Plus className='size-3.5' />
                  Add new
                </Button>
              )}
            </CardFooter>
          </Card>
        );
      })}
      </div>
    </ScrollArea>
  );
}
