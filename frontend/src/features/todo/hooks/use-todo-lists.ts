import { type Dispatch, type SetStateAction, useCallback } from 'react';

import type { ActiveView, TodoItem, TodoList } from '../todo.type';
import { createTodoId } from '../utils/storage.util';

interface UseTodoListsParams {
  setLists: Dispatch<SetStateAction<TodoList[]>>;
  setTasks: Dispatch<SetStateAction<TodoItem[]>>;
  setActiveView: Dispatch<SetStateAction<ActiveView>>;
  setSearchQuery: Dispatch<SetStateAction<string>>;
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
      const newList: TodoList = {
        id: createTodoId('list'),
        name: trimmed,
        createdAt: new Date().toISOString(),
      };
      setLists((prev) => [...prev, newList]);
      setActiveView({ type: 'list', id: newList.id });
      setSearchQuery('');
      return newList;
    },
    [setLists, setActiveView, setSearchQuery]
  );

  const renameList = useCallback(
    (id: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setLists((prev) =>
        prev.map((list) => (list.id === id ? { ...list, name: trimmed } : list))
      );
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
    },
    [setLists, setTasks, setActiveView]
  );

  return { addList, renameList, deleteList };
}
