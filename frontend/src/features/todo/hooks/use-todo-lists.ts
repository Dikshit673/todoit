import { type Dispatch, type SetStateAction, useCallback } from 'react';

import { toast } from '@/components/ui/toast';

import {
  createListApi,
  deleteListApi,
  renameListApi,
} from '../api/todo.api';
import type { ActiveView, TodoItem, TodoList } from '../model/types';

interface UseTodoListsParams {
  setLists: Dispatch<SetStateAction<TodoList[]>>;
  setTasks: Dispatch<SetStateAction<TodoItem[]>>;
  setActiveView: Dispatch<SetStateAction<ActiveView>>;
  setSearchQuery: Dispatch<SetStateAction<string>>;
}

function createTempListId(): string {
  return `temp-list-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useTodoLists({
  setLists,
  setTasks,
  setActiveView,
  setSearchQuery,
}: UseTodoListsParams) {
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

      setLists((prev) => [...prev, optimisticList]);
      setActiveView({ type: 'list', id: tempId });
      setSearchQuery('');

      void createListApi(trimmed)
        .then((created) => {
          setLists((prev) =>
            prev.map((list) => (list.id === tempId ? created : list))
          );
          setTasks((prev) =>
            prev.map((task) =>
              task.listId === tempId ? { ...task, listId: created.id } : task
            )
          );
          setActiveView((current) =>
            current.type === 'list' && current.id === tempId
              ? { type: 'list', id: created.id }
              : current
          );
        })
        .catch((error) => {
          setLists((prev) => prev.filter((list) => list.id !== tempId));
          setActiveView((current) =>
            current.type === 'list' && current.id === tempId
              ? { type: 'system', id: 'tasks' }
              : current
          );
          const message =
            error instanceof Error ? error.message : 'Unable to create list.';
          toast.add({ type: 'error', title: message });
        });

      return optimisticList;
    },
    [setLists, setTasks, setActiveView, setSearchQuery]
  );

  const renameList = useCallback(
    (id: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;

      let previousName: string | null = null;
      setLists((prev) =>
        prev.map((list) => {
          if (list.id !== id) return list;
          previousName = list.name;
          return { ...list, name: trimmed };
        })
      );

      void renameListApi(id, trimmed).catch((error) => {
        if (previousName !== null) {
          setLists((prev) =>
            prev.map((list) =>
              list.id === id ? { ...list, name: previousName! } : list
            )
          );
        }
        const message =
          error instanceof Error ? error.message : 'Unable to rename list.';
        toast.add({ type: 'error', title: message });
      });
    },
    [setLists]
  );

  const deleteList = useCallback(
    (id: string) => {
      setLists((prev) => prev.filter((list) => list.id !== id));
      setTasks((prev) => prev.filter((task) => task.listId !== id));
      setActiveView((current) =>
        current.type === 'list' && current.id === id
          ? { type: 'system', id: 'tasks' }
          : current
      );

      void deleteListApi(id).catch((error) => {
        const message =
          error instanceof Error ? error.message : 'Unable to delete list.';
        toast.add({ type: 'error', title: message });
      });
    },
    [setLists, setTasks, setActiveView]
  );

  return { addList, renameList, deleteList };
}
