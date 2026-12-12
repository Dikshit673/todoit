import { useEffect, useState } from 'react';

import { toast } from '@/components/ui/toast';

import {
  fetchColumnsApi,
  fetchListsApi,
  fetchTasksApi,
} from '../api/todo.api';
import type { BoardColumnItem, TodoItem, TodoList } from '../model/types';

export const DEFAULT_BOARD_COLUMNS: BoardColumnItem[] = [
  {
    id: 'default-todo',
    key: 'todo',
    title: 'To Do',
    accentClass: 'bg-sky-500',
    position: 0,
    isDefault: true,
  },
  {
    id: 'default-in-progress',
    key: 'in_progress',
    title: 'In Progress',
    accentClass: 'bg-amber-500',
    position: 1,
    isDefault: true,
  },
  {
    id: 'default-done',
    key: 'done',
    title: 'Done',
    accentClass: 'bg-emerald-500',
    position: 2,
    isDefault: true,
  },
];

export function useTodoData(userId: string | undefined) {
  const [tasks, setTasks] = useState<TodoItem[]>([]);
  const [lists, setLists] = useState<TodoList[]>([]);
  const [columns, setColumns] = useState<BoardColumnItem[]>(
    DEFAULT_BOARD_COLUMNS
  );
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    let active = true;

    void Promise.all([fetchTasksApi(), fetchListsApi(), fetchColumnsApi()])
      .then(([fetchedTasks, fetchedLists, fetchedColumns]) => {
        if (!active) return;
        setTasks(fetchedTasks);
        setLists(fetchedLists);
        if (fetchedColumns.length > 0) {
          setColumns(fetchedColumns);
        }
      })
      .catch((error) => {
        if (!active) return;
        const message =
          error instanceof Error ? error.message : 'Failed to load tasks.';
        toast.add({ type: 'error', title: message });
      })
      .finally(() => {
        if (active) setLoadedUserId(userId);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const isLoading = Boolean(userId) && loadedUserId !== userId;

  return {
    tasks: userId ? tasks : [],
    setTasks,
    lists: userId ? lists : [],
    setLists,
    columns: userId ? columns : DEFAULT_BOARD_COLUMNS,
    setColumns,
    isLoading,
  };
}
