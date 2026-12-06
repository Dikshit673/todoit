import type {
  SortOption,
  SystemFolderId,
  TaskStatus,
  TodoItem,
} from '../todo.type';

export type TaskFilter = 'all' | 'important' | 'today' | 'scheduled';

export function getTaskStatus(task: TodoItem): TaskStatus {
  if (task.completed || task.status === 'done') return 'done';
  if (task.status === 'in_progress') return 'in_progress';
  return 'todo';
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
