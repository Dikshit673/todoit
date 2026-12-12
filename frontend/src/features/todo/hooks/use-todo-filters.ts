import { useCallback, useMemo, useState } from 'react';

import { matchesSystemFolder, sortTasks } from '../model/selectors';
import type {
  ActiveView,
  SortOption,
  SystemFolderId,
  TaskViewMode,
  TodoItem,
  TodoList,
} from '../model/types';

export function useTodoFilters(tasks: TodoItem[], lists: TodoList[]) {
  const [activeView, setActiveView] = useState<ActiveView>({
    type: 'system',
    id: 'home',
  });
  const [taskViewMode, setTaskViewMode] = useState<TaskViewMode>('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('important');
  const [showCompleted, setShowCompleted] = useState(true);

  const selectedTask = useMemo(
    () => tasks.find((task) => task.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  const getListName = useCallback(
    (listId: string | null) => {
      if (!listId) return 'Tasks';
      return lists.find((list) => list.id === listId)?.name ?? 'Tasks';
    },
    [lists]
  );

  const getSystemFolderCount = useCallback(
    (id: SystemFolderId) => {
      if (id === 'home') return 0;
      return tasks.filter(
        (task) => !task.completed && matchesSystemFolder(task, id)
      ).length;
    },
    [tasks]
  );

  const getListTaskCount = useCallback(
    (listId: string) =>
      tasks.filter((task) => !task.completed && task.listId === listId).length,
    [tasks]
  );

  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = tasks.filter((task) => {
      if (query) {
        const listName = getListName(task.listId).toLowerCase();
        return (
          task.title.toLowerCase().includes(query) ||
          task.note.toLowerCase().includes(query) ||
          listName.includes(query)
        );
      }
      if (activeView.type === 'system') {
        return matchesSystemFolder(task, activeView.id);
      }
      return task.listId === activeView.id;
    });

    return sortTasks(filtered, sortBy);
  }, [tasks, searchQuery, activeView, sortBy, getListName]);

  return {
    activeView,
    setActiveView,
    taskViewMode,
    setTaskViewMode,
    searchQuery,
    setSearchQuery,
    selectedTaskId,
    setSelectedTaskId,
    selectedTask,
    sortBy,
    setSortBy,
    showCompleted,
    setShowCompleted,
    visibleTasks,
    getSystemFolderCount,
    getListTaskCount,
    getListName,
  };
}
