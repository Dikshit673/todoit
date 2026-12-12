import { useQueryClient } from '@tanstack/react-query';
import { type Dispatch, type SetStateAction, useCallback } from 'react';

import { todoKeys } from '../api/todo-keys';
import {
  useCreateListMutation,
  useDeleteListMutation,
  useRenameListMutation,
} from '../api/todo-list-mutations';
import type { ActiveView, TodoItem, TodoList } from '../model/types';

interface UseTodoListsParams {
  userId: string | undefined;
  setActiveView: Dispatch<SetStateAction<ActiveView>>;
  setSearchQuery: Dispatch<SetStateAction<string>>;
}

function createTempListId(): string {
  return `temp-list-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useTodoLists({
  userId,
  setActiveView,
  setSearchQuery,
}: UseTodoListsParams) {
  const queryClient = useQueryClient();
  const listsKey = todoKeys.lists(userId);
  const tasksKey = todoKeys.tasks(userId);

  const createListMutation = useCreateListMutation(userId, setActiveView);
  const renameListMutation = useRenameListMutation(userId);
  const deleteListMutation = useDeleteListMutation();

  const addList = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return null;

      const tempId = createTempListId();
      const optimisticList: TodoList = {
        id: tempId,
        name: trimmed,
        createdAt: new Date().toISOString(),
      };

      queryClient.setQueryData<TodoList[]>(listsKey, (prev = []) => [
        ...prev,
        optimisticList,
      ]);
      setActiveView({ type: 'list', id: tempId });
      setSearchQuery('');

      createListMutation.mutate({ tempId, name: trimmed });

      return optimisticList;
    },
    [createListMutation, listsKey, queryClient, setActiveView, setSearchQuery]
  );

  const renameList = useCallback(
    (id: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;

      const previousName =
        queryClient
          .getQueryData<TodoList[]>(listsKey)
          ?.find((list) => list.id === id)?.name ?? null;

      queryClient.setQueryData<TodoList[]>(listsKey, (prev = []) =>
        prev.map((list) =>
          list.id === id ? { ...list, name: trimmed } : list
        )
      );

      renameListMutation.mutate({ id, name: trimmed, previousName });
    },
    [listsKey, queryClient, renameListMutation]
  );

  const deleteList = useCallback(
    (id: string) => {
      queryClient.setQueryData<TodoList[]>(listsKey, (prev = []) =>
        prev.filter((list) => list.id !== id)
      );
      queryClient.setQueryData<TodoItem[]>(tasksKey, (prev = []) =>
        prev.filter((task) => task.listId !== id)
      );
      setActiveView((current) =>
        current.type === 'list' && current.id === id
          ? { type: 'system', id: 'tasks' }
          : current
      );

      deleteListMutation.mutate(id);
    },
    [deleteListMutation, listsKey, queryClient, setActiveView, tasksKey]
  );

  return { addList, renameList, deleteList };
}
