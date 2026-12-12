import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { toast } from '@/components/ui/toast';

import {
  useCreateColumnMutation,
  useDeleteColumnMutation,
  useUpdateColumnMutation,
} from '../api/todo-column-mutations';
import { todoKeys } from '../api/todo-keys';
import type { BoardColumnItem, TodoItem } from '../model/types';

interface UseTodoColumnsParams {
  userId: string | undefined;
  columns: BoardColumnItem[];
}

function createTempColumnId(): string {
  return `temp-col-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useTodoColumns({ userId, columns }: UseTodoColumnsParams) {
  const queryClient = useQueryClient();
  const columnsKey = todoKeys.columns(userId);
  const tasksKey = todoKeys.tasks(userId);

  const createColumnMutation = useCreateColumnMutation(userId);
  const updateColumnMutation = useUpdateColumnMutation();
  const deleteColumnMutation = useDeleteColumnMutation();

  const addColumn = useCallback(
    (title: string, accentClass = 'bg-violet-500') => {
      const trimmed = title.trim();
      if (!trimmed) return;

      const tempId = createTempColumnId();
      const tempKey = `col_${Date.now().toString(36)}`;
      const nextPos =
        columns.length > 0
          ? Math.max(...columns.map((c) => c.position)) + 1
          : 0;

      const optimistic: BoardColumnItem = {
        id: tempId,
        key: tempKey,
        title: trimmed,
        accentClass,
        position: nextPos,
        isDefault: false,
      };

      queryClient.setQueryData<BoardColumnItem[]>(columnsKey, (prev = []) => [
        ...prev,
        optimistic,
      ]);

      createColumnMutation.mutate({
        tempId,
        tempKey,
        title: trimmed,
        accentClass,
      });
    },
    [columns, columnsKey, createColumnMutation, queryClient]
  );

  const updateColumn = useCallback(
    (id: string, patch: { title?: string; accentClass?: string }) => {
      const trimmedTitle = patch.title?.trim();
      if (patch.title !== undefined && !trimmedTitle) return;

      const nextPatch = {
        ...(trimmedTitle !== undefined ? { title: trimmedTitle } : {}),
        ...(patch.accentClass !== undefined
          ? { accentClass: patch.accentClass }
          : {}),
      };

      queryClient.setQueryData<BoardColumnItem[]>(columnsKey, (prev = []) =>
        prev.map((col) => (col.id === id ? { ...col, ...nextPatch } : col))
      );

      if (id.startsWith('temp-')) return;
      updateColumnMutation.mutate({ id, patch: nextPatch });
    },
    [columnsKey, queryClient, updateColumnMutation]
  );

  const deleteColumn = useCallback(
    (id: string) => {
      if (columns.length <= 1) {
        toast.add({
          type: 'error',
          title: 'At least one category must remain.',
        });
        return;
      }

      const target = columns.find((col) => col.id === id);
      if (!target) return;

      const fallback =
        columns.find((col) => col.id !== id && col.key === 'todo') ??
        columns.find((col) => col.id !== id)!;

      queryClient.setQueryData<BoardColumnItem[]>(columnsKey, (prev = []) =>
        prev.filter((col) => col.id !== id)
      );
      queryClient.setQueryData<TodoItem[]>(tasksKey, (prev = []) =>
        prev.map((task) =>
          task.status === target.key
            ? {
                ...task,
                status: fallback.key,
                completed: fallback.key === 'done',
              }
            : task
        )
      );

      if (id.startsWith('temp-')) return;
      deleteColumnMutation.mutate(id);
    },
    [columns, columnsKey, deleteColumnMutation, queryClient, tasksKey]
  );

  return { addColumn, updateColumn, deleteColumn };
}
