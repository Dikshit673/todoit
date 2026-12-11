import { Calendar, Home, ListTodo, type LucideIcon } from 'lucide-react';

import type { SystemFolderId } from './todo.type';

export interface SystemFolderConfig {
  id: SystemFolderId;
  label: string;
  icon: LucideIcon;
}

export const SYSTEM_FOLDERS: SystemFolderConfig[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'tasks', label: 'Tasks', icon: ListTodo },
  { id: 'schedule', label: 'Schedule', icon: Calendar },
];
