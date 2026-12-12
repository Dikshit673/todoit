import { createContext, useContext } from 'react';

import type {
  ActiveView,
  BoardColumnItem,
  SortOption,
  SystemFolderId,
  TaskStatus,
  TaskViewMode,
  TodoItem,
  TodoList,
  UserProfile,
} from '../model/types';

export interface TodoContextValue {
  user: UserProfile;
  tasks: TodoItem[];
  lists: TodoList[];
  columns: BoardColumnItem[];
  isLoading: boolean;
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  taskViewMode: TaskViewMode;
  setTaskViewMode: (mode: TaskViewMode) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  selectedTask: TodoItem | null;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  showCompleted: boolean;
  setShowCompleted: (show: boolean) => void;
  visibleTasks: TodoItem[];
  getSystemFolderCount: (id: SystemFolderId) => number;
  getListTaskCount: (listId: string) => number;
  getListName: (listId: string | null) => string;
  addTask: (
    title: string,
    overrides?: Partial<
      Pick<TodoItem, 'isImportant' | 'isToday' | 'dueDate' | 'listId' | 'status'>
    >
  ) => void;
  updateTask: (id: string, patch: Partial<Omit<TodoItem, 'id'>>) => void;
  moveTaskStatus: (id: string, status: TaskStatus) => void;
  toggleTaskComplete: (id: string) => void;
  toggleTaskImportant: (id: string) => void;
  deleteTask: (id: string) => void;
  addStep: (taskId: string, title: string) => void;
  toggleStep: (taskId: string, stepId: string) => void;
  deleteStep: (taskId: string, stepId: string) => void;
  addList: (name: string) => TodoList | null;
  renameList: (id: string, name: string) => void;
  deleteList: (id: string) => void;
  addColumn: (title: string, accentClass?: string) => void;
  updateColumn: (
    id: string,
    patch: { title?: string; accentClass?: string }
  ) => void;
  deleteColumn: (id: string) => void;
}

export const TodoContext = createContext<TodoContextValue | null>(null);

export function useTodo() {
  const ctx = useContext(TodoContext);
  if (!ctx) {
    throw new Error('useTodo must be used within a TodoProvider.');
  }
  return ctx;
}
