import { useEffect, useState } from 'react';

import type { TodoItem, TodoList } from '../todo.type';
import {
  getUserStorageKey,
  loadTodoState,
  saveTodoState,
} from '../utils/storage.util';

export function useTodoStorage(userId: string | undefined) {
  const storageKey = getUserStorageKey(userId);
  const [initial] = useState(() => loadTodoState(storageKey));
  const [tasks, setTasks] = useState<TodoItem[]>(initial.tasks);
  const [lists, setLists] = useState<TodoList[]>(initial.lists);

  useEffect(() => {
    saveTodoState(storageKey, { tasks, lists });
  }, [storageKey, tasks, lists]);

  return { tasks, setTasks, lists, setLists };
}
