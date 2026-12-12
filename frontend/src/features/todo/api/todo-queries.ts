import { useQuery } from '@tanstack/react-query';

import type { BoardColumnItem } from '../model/types';
import {
  fetchColumnsApi,
  fetchListsApi,
  fetchTasksApi,
} from './todo.api';
import { todoKeys } from './todo-keys';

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

export function useTasksQuery(userId: string | undefined) {
  return useQuery({
    queryKey: todoKeys.tasks(userId),
    queryFn: fetchTasksApi,
    enabled: Boolean(userId),
  });
}

export function useListsQuery(userId: string | undefined) {
  return useQuery({
    queryKey: todoKeys.lists(userId),
    queryFn: fetchListsApi,
    enabled: Boolean(userId),
  });
}

export function useColumnsQuery(userId: string | undefined) {
  return useQuery({
    queryKey: todoKeys.columns(userId),
    queryFn: fetchColumnsApi,
    enabled: Boolean(userId),
    select: (data) => (data.length > 0 ? data : DEFAULT_BOARD_COLUMNS),
  });
}
