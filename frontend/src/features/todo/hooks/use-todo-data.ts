import { useEffect } from 'react';

import { toast } from '@/components/ui/toast';

import {
  DEFAULT_BOARD_COLUMNS,
  useColumnsQuery,
  useListsQuery,
  useTasksQuery,
} from '../api/todo-queries';

export { DEFAULT_BOARD_COLUMNS };

export function useTodoData(userId: string | undefined) {
  const enabled = Boolean(userId);
  const tasksQuery = useTasksQuery(userId);
  const listsQuery = useListsQuery(userId);
  const columnsQuery = useColumnsQuery(userId);

  const error = tasksQuery.error ?? listsQuery.error ?? columnsQuery.error;

  useEffect(() => {
    if (!error) return;
    const message =
      error instanceof Error ? error.message : 'Failed to load tasks.';
    toast.add({ type: 'error', title: message });
  }, [error]);

  const isLoading =
    enabled &&
    (tasksQuery.isPending || listsQuery.isPending || columnsQuery.isPending);

  return {
    tasks: enabled ? (tasksQuery.data ?? []) : [],
    lists: enabled ? (listsQuery.data ?? []) : [],
    columns: enabled
      ? (columnsQuery.data ?? DEFAULT_BOARD_COLUMNS)
      : DEFAULT_BOARD_COLUMNS,
    isLoading,
  };
}
