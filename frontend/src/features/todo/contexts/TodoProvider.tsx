import { useMemo } from 'react';

import { useAuth } from '@/features/auth';

import { useTodoColumns } from '../hooks/use-todo-columns';
import { useTodoData } from '../hooks/use-todo-data';
import { useTodoFilters } from '../hooks/use-todo-filters';
import { useTodoLists } from '../hooks/use-todo-lists';
import { useTodoTasks } from '../hooks/use-todo-tasks';
import type { UserProfile } from '../model/types';
import { TodoContext, type TodoContextValue } from './todo-context';

const FALLBACK_USER: UserProfile = {
  name: 'Guest User',
  email: 'guest@example.com',
  avatar: '',
};

export function TodoProvider({ children }: { children: React.ReactNode }) {
  const { user: authUser } = useAuth();
  const { tasks, setTasks, lists, setLists, columns, setColumns, isLoading } =
    useTodoData(authUser?.id);
  const filters = useTodoFilters(tasks, lists);

  const taskActions = useTodoTasks({
    activeView: filters.activeView,
    setTasks,
    setSelectedTaskId: filters.setSelectedTaskId,
  });

  const listActions = useTodoLists({
    setLists,
    setTasks,
    setActiveView: filters.setActiveView,
    setSearchQuery: filters.setSearchQuery,
  });

  const columnActions = useTodoColumns({
    columns,
    setColumns,
    setTasks,
  });

  const user = useMemo<UserProfile>(
    () =>
      authUser
        ? {
            name: authUser.name,
            email: authUser.email,
            avatar: authUser.avatar,
          }
        : FALLBACK_USER,
    [authUser]
  );

  const value = useMemo<TodoContextValue>(
    () => ({
      user,
      tasks,
      lists,
      columns,
      isLoading,
      ...filters,
      ...taskActions,
      ...listActions,
      ...columnActions,
    }),
    [
      user,
      tasks,
      lists,
      columns,
      isLoading,
      filters,
      taskActions,
      listActions,
      columnActions,
    ]
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}
