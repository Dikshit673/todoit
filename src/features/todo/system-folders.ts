import {
  Calendar,
  CircleCheck,
  Home,
  Infinity as InfinityIcon,
  type LucideIcon,
  Star,
  Sun,
} from 'lucide-react';

import type { SystemFolderId } from './todo.type';

export interface SystemFolderConfig {
  id: SystemFolderId;
  label: string;
  icon: LucideIcon;
}

export const SYSTEM_FOLDERS: SystemFolderConfig[] = [
  { id: 'all', label: 'All', icon: InfinityIcon },
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'important', label: 'Important', icon: Star },
  { id: 'planned', label: 'Planned', icon: Calendar },
  { id: 'completed', label: 'Completed', icon: CircleCheck },
  { id: 'tasks', label: 'Tasks', icon: Home },
];
