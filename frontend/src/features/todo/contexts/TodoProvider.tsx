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
  const { tasks, lists, columns, isLoading } = useTodoData(authUser?.id);
  const filters = useTodoFilters(tasks, lists);

  const taskActions = useTodoTasks({
    userId: authUser?.id,
    activeView: filters.activeView,
    setSelectedTaskId: filters.setSelectedTaskId,
  });

  const listActions = useTodoLists({
    userId: authUser?.id,
    setActiveView: filters.setActiveView,
    setSearchQuery: filters.setSearchQuery,
  });

  const columnActions = useTodoColumns({
    userId: authUser?.id,
    columns,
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
