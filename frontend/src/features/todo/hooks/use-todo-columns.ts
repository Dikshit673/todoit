import { type Dispatch, type SetStateAction, useCallback } from 'react';

import { toast } from '@/components/ui/toast';

import {
  createColumnApi,
  deleteColumnApi,
  updateColumnApi,
} from '../api/todo.api';
import type { BoardColumnItem, TodoItem } from '../model/types';

interface UseTodoColumnsParams {
  columns: BoardColumnItem[];
  setColumns: Dispatch<SetStateAction<BoardColumnItem[]>>;
  setTasks: Dispatch<SetStateAction<TodoItem[]>>;
}

function createTempColumnId(): string {
  return `temp-col-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useTodoColumns({
  columns,
  setColumns,
  setTasks,
}: UseTodoColumnsParams) {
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

      setColumns((prev) => [...prev, optimistic]);

      void createColumnApi({ title: trimmed, accentClass })
        .then((created) => {
          setColumns((prev) =>
            prev.map((col) => (col.id === tempId ? created : col))
          );
          setTasks((prev) =>
            prev.map((task) =>
              task.status === tempKey ? { ...task, status: created.key } : task
            )
          );
        })
        .catch((error) => {
          setColumns((prev) => prev.filter((col) => col.id !== tempId));
          const message =
            error instanceof Error
              ? error.message
              : 'Unable to create category.';
          toast.add({ type: 'error', title: message });
        });
    },
    [columns, setColumns, setTasks]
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

      setColumns((prev) =>
        prev.map((col) => (col.id === id ? { ...col, ...nextPatch } : col))
      );

      if (id.startsWith('temp-')) return;
      void updateColumnApi(id, nextPatch).catch((error) => {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to update category.';
        toast.add({ type: 'error', title: message });
      });
    },
    [setColumns]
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

      setColumns((prev) => prev.filter((col) => col.id !== id));
      setTasks((prev) =>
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
      void deleteColumnApi(id).catch((error) => {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to delete category.';
        toast.add({ type: 'error', title: message });
      });
    },
    [columns, setColumns, setTasks]
  );

  return { addColumn, updateColumn, deleteColumn };
}
