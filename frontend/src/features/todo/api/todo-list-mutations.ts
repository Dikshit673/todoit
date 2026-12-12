import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Dispatch, SetStateAction } from 'react';

import { toast } from '@/components/ui/toast';

import type { ActiveView, TodoItem, TodoList } from '../model/types';
import { createListApi, deleteListApi, renameListApi } from './todo.api';
import { todoKeys } from './todo-keys';

export function useCreateListMutation(
  userId: string | undefined,
  setActiveView: Dispatch<SetStateAction<ActiveView>>
) {
  const queryClient = useQueryClient();
  const listsKey = todoKeys.lists(userId);
  const tasksKey = todoKeys.tasks(userId);

  return useMutation({
    mutationFn: ({ name }: { tempId: string; name: string }) =>
      createListApi(name),
    onSuccess: (created, { tempId }) => {
      queryClient.setQueryData<TodoList[]>(listsKey, (prev = []) =>
        prev.map((list) => (list.id === tempId ? created : list))
      );
      queryClient.setQueryData<TodoItem[]>(tasksKey, (prev = []) =>
        prev.map((task) =>
          task.listId === tempId ? { ...task, listId: created.id } : task
        )
      );
      setActiveView((current) =>
        current.type === 'list' && current.id === tempId
          ? { type: 'list', id: created.id }
          : current
      );
    },
    onError: (error, { tempId }) => {
      queryClient.setQueryData<TodoList[]>(listsKey, (prev = []) =>
        prev.filter((list) => list.id !== tempId)
      );
      setActiveView((current) =>
        current.type === 'list' && current.id === tempId
          ? { type: 'system', id: 'tasks' }
          : current
      );
      const message =
        error instanceof Error ? error.message : 'Unable to create list.';
      toast.add({ type: 'error', title: message });
    },
  });
}

export function useRenameListMutation(userId: string | undefined) {
  const queryClient = useQueryClient();
  const listsKey = todoKeys.lists(userId);

  return useMutation({
    mutationFn: ({
      id,
      name,
    }: {
      id: string;
      name: string;
      previousName: string | null;
    }) => renameListApi(id, name),
    onError: (error, { id, previousName }) => {
      if (previousName !== null) {
        queryClient.setQueryData<TodoList[]>(listsKey, (prev = []) =>
          prev.map((list) =>
            list.id === id ? { ...list, name: previousName } : list
          )
        );
      }
      const message =
        error instanceof Error ? error.message : 'Unable to rename list.';
      toast.add({ type: 'error', title: message });
    },
  });
}

export function useDeleteListMutation() {
  return useMutation({
    mutationFn: (id: string) => deleteListApi(id),
    onError: (error) => {
      const message =
        error instanceof Error ? error.message : 'Unable to delete list.';
      toast.add({ type: 'error', title: message });
    },
  });
}
