import { useState } from 'react';

import { ScrollArea } from '@/components/ui/scroll-area';

import { useTodo } from '../../contexts/todo-context';
import { getTaskStatus } from '../../model/selectors';
import type { TaskStatus, TodoItem } from '../../model/types';
import { AddColumnCard } from './AddColumnCard';
import { BoardColumn } from './BoardColumn';

export function TaskBoardView({ tasks }: { tasks: TodoItem[] }) {
  const { columns, moveTaskStatus, addColumn } = useTodo();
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
        {columns.map((column) => (
          <BoardColumn
            key={column.id}
            column={column}
            tasks={tasks.filter((task) => getTaskStatus(task) === column.key)}
            canDelete={columns.length > 1}
            isDragOver={dragOverColumn === column.key}
            draggingId={draggingId}
            onDragOver={() => {
              if (dragOverColumn !== column.key) {
                setDragOverColumn(column.key);
              }
            }}
            onDragLeave={() => {
              if (dragOverColumn === column.key) {
                setDragOverColumn(null);
              }
            }}
            onDropTask={(taskId) => {
              moveTaskStatus(taskId, column.key);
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

        <AddColumnCard onAddColumn={addColumn} />
      </div>
    </ScrollArea>
  );
}
