export type SystemFolderId = 'home' | 'tasks' | 'schedule';

export type TaskStatus = string;

export interface BoardColumnItem {
  id: string;
  key: string;
  title: string;
  accentClass: string;
  position: number;
  isDefault?: boolean;
}

export type TaskViewMode = 'board' | 'list';

export type ActiveView =
  | { type: 'system'; id: SystemFolderId }
  | { type: 'list'; id: string };

export type RepeatFrequency = 'none' | 'daily' | 'weekly' | 'monthly';

export type SortOption = 'created' | 'dueDate' | 'important';

export interface TodoStep {
  id: string;
  title: string;
  completed: boolean;
}

export interface TodoItem {
  id: string;
  title: string;
  completed: boolean;
  status?: TaskStatus;
  isImportant: boolean;
  isToday: boolean;
  listId: string | null;
  dueDate: string | null;
  repeat: RepeatFrequency;
  note: string;
  steps: TodoStep[];
  createdAt: string;
}

export interface TodoList {
  id: string;
  name: string;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
}
