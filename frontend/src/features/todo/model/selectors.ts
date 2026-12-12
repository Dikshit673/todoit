import type {
  SortOption,
  SystemFolderId,
  TaskStatus,
  TodoItem,
} from './types';

export type TaskFilter = 'all' | 'important' | 'today' | 'scheduled';

export function getTaskStatus(task: TodoItem): TaskStatus {
  if (task.status) return task.status;
  return task.completed ? 'done' : 'todo';
}

export function matchesSystemFolder(
  task: TodoItem,
  folderId: SystemFolderId
): boolean {
  switch (folderId) {
    case 'home':
    case 'tasks':
      return true;
    case 'schedule':
      return Boolean(task.dueDate) || task.isToday;
  }
}

export function sortTasks(tasks: TodoItem[], sortBy: SortOption): TodoItem[] {
  return [...tasks].sort((a, b) => {
    if (sortBy === 'important') {
      if (a.isImportant !== b.isImportant) return a.isImportant ? -1 : 1;
    } else if (sortBy === 'dueDate') {
      if (a.dueDate && b.dueDate) {
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (a.dueDate !== b.dueDate) return a.dueDate ? -1 : 1;
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function filterTasks(
  tasks: TodoItem[],
  filterBy: TaskFilter
): TodoItem[] {
  return tasks.filter((task) => {
    if (filterBy === 'important') return task.isImportant;
    if (filterBy === 'today') return task.isToday;
    if (filterBy === 'scheduled') return Boolean(task.dueDate);
    return true;
  });
}

export function getTopDashboardTasks(tasks: TodoItem[], limit = 7): TodoItem[] {
  return tasks
    .filter((task) => getTaskStatus(task) !== 'done')
    .sort((a, b) => {
      if (a.isImportant !== b.isImportant) return a.isImportant ? -1 : 1;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate !== b.dueDate) return a.dueDate ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    })
    .slice(0, limit);
}

export function splitScheduleTasks(tasks: TodoItem[], todayIso: string) {
  const incompleteTasks = tasks.filter((t) => !t.completed);
  return {
    incompleteTasks,
    overdueTasks: incompleteTasks.filter(
      (t) => t.dueDate && t.dueDate < todayIso
    ),
    todayTasks: incompleteTasks.filter(
      (t) => t.dueDate === todayIso || (!t.dueDate && t.isToday)
    ),
    upcomingTasks: incompleteTasks
      .filter((t) => t.dueDate && t.dueDate > todayIso)
      .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? '')),
  };
}
