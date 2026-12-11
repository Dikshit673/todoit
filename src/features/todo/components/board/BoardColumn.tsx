import { cn } from 'cn';
import { Plus } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

import { useTodo } from '../../contexts/todo-context';
import type { TaskStatus, TodoItem } from '../../todo.type';
import { BoardTaskCard } from './BoardTaskCard';

export interface BoardColumnConfig {
  id: TaskStatus;
  title: string;
  accentClass: string;
}

interface BoardColumnProps {
  column: BoardColumnConfig;
  tasks: TodoItem[];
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
  } = useTodo();

  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addTask(newTitle, { status: column.id });
    setNewTitle('');
    setIsAdding(false);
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
        <CardTitle className='flex items-center gap-2'>
          <span className={cn('h-4 w-1 rounded-full', column.accentClass)} />
          <span>{column.title}</span>
          <Badge variant='secondary' className='tabular-nums'>
            {tasks.length}
          </Badge>
        </CardTitle>
        <CardAction>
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
              columnId={column.id}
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
