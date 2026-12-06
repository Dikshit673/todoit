import { useMemo } from 'react';

import { useAuth } from '@/features/auth/contexts/auth-context';

import { useTodoFilters } from '../hooks/use-todo-filters';
import { useTodoLists } from '../hooks/use-todo-lists';
import { useTodoStorage } from '../hooks/use-todo-storage';
import { useTodoTasks } from '../hooks/use-todo-tasks';
import type { UserProfile } from '../todo.type';
import { TodoContext, type TodoContextValue } from './todo-context';

const FALLBACK_USER: UserProfile = {
  name: 'Guest User',
  email: 'guest@example.com',
  avatar: '',
};

export function TodoProvider({ children }: { children: React.ReactNode }) {
  const { user: authUser } = useAuth();
  const { tasks, setTasks, lists, setLists } = useTodoStorage(authUser?.id);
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
      ...filters,
      ...taskActions,
      ...listActions,
    }),
    [user, tasks, lists, filters, taskActions, listActions]
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}
