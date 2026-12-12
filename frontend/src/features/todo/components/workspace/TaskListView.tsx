import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';

import { useTodo } from '../../contexts/todo-context';
import type { TodoItem } from '../../model/types';
import { TaskRow } from '../shared/TaskRow';

interface TaskListViewProps {
  incompleteTasks: TodoItem[];
  completedTasks: TodoItem[];
  showListBadge: boolean;
  isSearching: boolean;
}

export function TaskListView({
  incompleteTasks,
  completedTasks,
  showListBadge,
  isSearching,
}: TaskListViewProps) {
  const {
    selectedTaskId,
    setSelectedTaskId,
    showCompleted,
    setShowCompleted,
    getListName,
    toggleTaskComplete,
    toggleTaskImportant,
  } = useTodo();

  const [completedOpen, setCompletedOpen] = useState(true);

  return (
    <ScrollArea
      direction='y'
      thumb='primary'
      track='transparent'
      className='min-h-0 flex-1'
    >
      <div className='mx-auto flex w-full max-w-3xl flex-col gap-2 p-4'>
        {incompleteTasks.length > 0 ? (
          incompleteTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              listName={getListName(task.listId)}
              showListBadge={showListBadge}
              isSelected={selectedTaskId === task.id}
              onSelect={() => setSelectedTaskId(task.id)}
              onToggleComplete={() => toggleTaskComplete(task.id)}
              onToggleImportant={() => toggleTaskImportant(task.id)}
            />
          ))
        ) : (
          <div className='text-muted-foreground py-12 text-center text-sm'>
            {isSearching
              ? 'No tasks match your search.'
              : 'No tasks here yet. Add one above.'}
          </div>
        )}

        {completedTasks.length > 0 && (
          <Collapsible
            open={completedOpen}
            onOpenChange={setCompletedOpen}
            className='mt-3'
          >
            <div className='flex items-center justify-between'>
              <CollapsibleTrigger
                render={
                  <Button
                    variant='ghost'
                    size='sm'
                    className='text-muted-foreground mb-2 gap-1.5 px-2'
                  />
                }
              >
                {completedOpen ? (
                  <ChevronDown className='size-4' />
                ) : (
                  <ChevronRight className='size-4' />
                )}
                <span>Completed</span>
                <span className='tabular-nums'>({completedTasks.length})</span>
              </CollapsibleTrigger>
              <Button
                type='button'
                variant='ghost'
                size='xs'
                className='text-muted-foreground text-xs'
                onClick={() => setShowCompleted(!showCompleted)}
              >
                {showCompleted ? 'Hide' : 'Show'}
              </Button>
            </div>

            {showCompleted && (
              <CollapsibleContent className='flex flex-col gap-2'>
                {completedTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    listName={getListName(task.listId)}
                    showListBadge={showListBadge}
                    isSelected={selectedTaskId === task.id}
                    onSelect={() => setSelectedTaskId(task.id)}
                    onToggleComplete={() => toggleTaskComplete(task.id)}
                    onToggleImportant={() => toggleTaskImportant(task.id)}
                  />
                ))}
              </CollapsibleContent>
            )}
          </Collapsible>
        )}
      </div>
    </ScrollArea>
  );
}
