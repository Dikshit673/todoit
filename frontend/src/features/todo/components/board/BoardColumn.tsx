import { cn } from 'cn';
import {
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

import { useTodo } from '../../contexts/todo-context';
import type { BoardColumnItem, TodoItem } from '../../model/types';
import { COLUMN_COLOR_OPTIONS } from './AddColumnCard';
import { BoardTaskCard } from './BoardTaskCard';

interface BoardColumnProps {
  column: BoardColumnItem;
  tasks: TodoItem[];
  canDelete: boolean;
  isDragOver: boolean;
  draggingId: string | null;
  onDragOver: () => void;
  onDragLeave: () => void;
  onDropTask: (taskId: string) => void;
  onDragStartTask: (taskId: string) => void;
  onDragEndTask: () => void;
}

export function BoardColumn({
  column,
  tasks,
  canDelete,
  isDragOver,
  draggingId,
  onDragOver,
  onDragLeave,
  onDropTask,
  onDragStartTask,
  onDragEndTask,
}: BoardColumnProps) {
  const {
    selectedTaskId,
    setSelectedTaskId,
    getListName,
    addTask,
    toggleTaskImportant,
    updateColumn,
    deleteColumn,
  } = useTodo();

  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameTitle, setRenameTitle] = useState(column.title);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addTask(newTitle, { status: column.key });
    setNewTitle('');
    setIsAdding(false);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTitle.trim()) return;
    updateColumn(column.id, { title: renameTitle });
    setIsRenaming(false);
  };

  return (
    <Card
      size='sm'
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver();
      }}
      onDragLeave={onDragLeave}
      onDrop={(e) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('text/plain');
        if (taskId) onDropTask(taskId);
      }}
      className={cn(
        'bg-muted/30 grid h-full min-h-0 w-80 shrink-0 grid-rows-[auto_minmax(0,1fr)_auto] transition-colors md:min-w-72 md:flex-1',
        isDragOver && 'ring-primary bg-primary/5'
      )}
    >
      <CardHeader>
        <CardTitle className='flex min-w-0 items-center gap-2'>
          <span
            className={cn('h-4 w-1 shrink-0 rounded-full', column.accentClass)}
          />
          {isRenaming ? (
            <form onSubmit={handleRenameSubmit} className='min-w-0 flex-1'>
              <Input
                autoFocus
                value={renameTitle}
                onChange={(e) => setRenameTitle(e.target.value)}
                onBlur={() => {
                  if (renameTitle.trim()) {
                    updateColumn(column.id, { title: renameTitle });
                  }
                  setIsRenaming(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setRenameTitle(column.title);
                    setIsRenaming(false);
                  }
                }}
                className='bg-background h-6 px-1.5 text-xs font-semibold'
                aria-label='Rename category'
              />
            </form>
          ) : (
            <span className='truncate'>{column.title}</span>
          )}
          <Badge variant='secondary' className='shrink-0 tabular-nums'>
            {tasks.length}
          </Badge>
        </CardTitle>

        <CardAction className='flex items-center gap-0.5'>
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            onClick={() => {
              setIsAdding((v) => !v);
              setNewTitle('');
            }}
            aria-label={`Add task to ${column.title}`}
          >
            <Plus />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type='button'
                  variant='ghost'
                  size='icon-xs'
                  aria-label={`${column.title} actions`}
                >
                  <MoreHorizontal />
                </Button>
              }
            />
            <DropdownMenuContent align='end' className='w-48'>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Category actions</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => {
                    setIsAdding(true);
                    setNewTitle('');
                  }}
                >
                  <Plus className='size-3.5' />
                  <span>Add task</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setRenameTitle(column.title);
                    setIsRenaming(true);
                  }}
                >
                  <Pencil className='size-3.5' />
                  <span>Rename category</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuLabel>Color</DropdownMenuLabel>
                <div className='flex items-center gap-1.5 px-2 py-1.5'>
                  {COLUMN_COLOR_OPTIONS.map((color) => (
                    <button
                      key={color.value}
                      type='button'
                      title={color.label}
                      aria-label={`Set ${color.label} color`}
                      onClick={() =>
                        updateColumn(column.id, { accentClass: color.value })
                      }
                      className={cn(
                        'size-4 rounded-full transition-transform',
                        color.value,
                        column.accentClass === color.value
                          ? 'ring-foreground ring-offset-background scale-110 ring-2 ring-offset-1'
                          : 'opacity-70 hover:opacity-100'
                      )}
                    />
                  ))}
                </div>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                disabled={!canDelete}
                onClick={() => deleteColumn(column.id)}
                className='text-destructive focus:text-destructive'
              >
                <Trash2 className='size-3.5' />
                <span>Delete category</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>

      <ScrollArea
        direction='y'
        thumb='primary'
        track='transparent'
        className='min-h-0'
      >
        <CardContent className='flex flex-col gap-2.5 py-0.5'>
          {tasks.map((task) => (
            <BoardTaskCard
              key={task.id}
              task={task}
              columnId={column.key}
              listName={getListName(task.listId)}
              isSelected={selectedTaskId === task.id}
              isDragging={draggingId === task.id}
              onSelect={() => setSelectedTaskId(task.id)}
              onToggleImportant={() => toggleTaskImportant(task.id)}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', task.id);
                e.dataTransfer.effectAllowed = 'move';
                onDragStartTask(task.id);
              }}
              onDragEnd={onDragEndTask}
            />
          ))}

          {tasks.length === 0 && !isAdding && (
            <div className='text-muted-foreground flex min-h-32 items-center justify-center rounded-lg border border-dashed py-6 text-xs'>
              Drop tasks here
            </div>
          )}
        </CardContent>
      </ScrollArea>

      <CardFooter>
        {isAdding ? (
          <form onSubmit={handleCreate} className='flex w-full flex-col gap-2'>
            <Input
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder='Task title...'
              className='bg-background h-8 text-sm'
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsAdding(false);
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
                  setIsAdding(false);
                  setNewTitle('');
                }}
              >
                Cancel
              </Button>
              <Button type='submit' size='xs' disabled={!newTitle.trim()}>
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
              setIsAdding(true);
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
}
