import { useMutation, useQueryClient } from '@tanstack/react-query';

import { toast } from '@/components/ui/toast';

import type { BoardColumnItem, TodoItem } from '../model/types';
import {
  createColumnApi,
  deleteColumnApi,
  updateColumnApi,
} from './todo.api';
import { todoKeys } from './todo-keys';

export function useCreateColumnMutation(userId: string | undefined) {
  const queryClient = useQueryClient();
  const columnsKey = todoKeys.columns(userId);
  const tasksKey = todoKeys.tasks(userId);

  return useMutation({
    mutationFn: ({
      title,
      accentClass,
    }: {
      tempId: string;
      tempKey: string;
      title: string;
      accentClass: string;
    }) => createColumnApi({ title, accentClass }),
    onSuccess: (created, { tempId, tempKey }) => {
      queryClient.setQueryData<BoardColumnItem[]>(columnsKey, (prev = []) =>
        prev.map((col) => (col.id === tempId ? created : col))
      );
      queryClient.setQueryData<TodoItem[]>(tasksKey, (prev = []) =>
        prev.map((task) =>
          task.status === tempKey ? { ...task, status: created.key } : task
        )
      );
    },
    onError: (error, { tempId }) => {
      queryClient.setQueryData<BoardColumnItem[]>(columnsKey, (prev = []) =>
        prev.filter((col) => col.id !== tempId)
      );
      const message =
        error instanceof Error ? error.message : 'Unable to create category.';
      toast.add({ type: 'error', title: message });
    },
  });
}

export function useUpdateColumnMutation() {
  return useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string;
      patch: { title?: string; accentClass?: string };
    }) => updateColumnApi(id, patch),
    onError: (error) => {
      const message =
        error instanceof Error ? error.message : 'Unable to update category.';
      toast.add({ type: 'error', title: message });
    },
  });
}

export function useDeleteColumnMutation() {
  return useMutation({
    mutationFn: (id: string) => deleteColumnApi(id),
    onError: (error) => {
      const message =
        error instanceof Error ? error.message : 'Unable to delete category.';
      toast.add({ type: 'error', title: message });
    },
  });
}
