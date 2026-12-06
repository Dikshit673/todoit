import { useState } from 'react';

import { ScrollArea } from '@/components/ui/scroll-area';

import { useTodo } from '../../contexts/todo-context';
import type { TaskStatus, TodoItem } from '../../todo.type';
import { getTaskStatus } from '../../utils/task.util';
import { BoardColumn, type BoardColumnConfig } from './BoardColumn';

const COLUMNS: BoardColumnConfig[] = [
  { id: 'todo', title: 'To Do', accentClass: 'bg-sky-500' },
  { id: 'in_progress', title: 'In Progress', accentClass: 'bg-amber-500' },
  { id: 'done', title: 'Done', accentClass: 'bg-emerald-500' },
];

export function TaskBoardView({ tasks }: { tasks: TodoItem[] }) {
  const { moveTaskStatus } = useTodo();
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  return (
    <ScrollArea
      direction='x'
      thumb='primary'
      track='transparent'
      className='h-full w-full'
    >
      <div className='flex h-full min-h-0 w-max min-w-full gap-4 p-4'>
        {COLUMNS.map((column) => (
          <BoardColumn
            key={column.id}
            column={column}
            tasks={tasks.filter((task) => getTaskStatus(task) === column.id)}
            isDragOver={dragOverColumn === column.id}
            draggingId={draggingId}
            onDragOver={() => {
              if (dragOverColumn !== column.id) {
                setDragOverColumn(column.id);
              }
            }}
            onDragLeave={() => {
              if (dragOverColumn === column.id) {
                setDragOverColumn(null);
              }
            }}
            onDropTask={(taskId) => {
              moveTaskStatus(taskId, column.id);
              setDragOverColumn(null);
              setDraggingId(null);
            }}
            onDragStartTask={(taskId) => setDraggingId(taskId)}
            onDragEndTask={() => {
              setDraggingId(null);
              setDragOverColumn(null);
            }}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
