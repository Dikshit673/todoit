import type { TaskStatus, TodoItem } from './todo.type';

export function getTaskStatus(task: TodoItem): TaskStatus {
  if (task.completed || task.status === 'done') return 'done';
  if (task.status === 'in_progress') return 'in_progress';
  return 'todo';
}

export function formatDueDateLabel(isoDate: string): {
  label: string;
  isOverdue: boolean;
} {
  const [year, month, day] = isoDate.split('-').map(Number);
  const target = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return { label: 'Today', isOverdue: false };
  if (diffDays === 1) return { label: 'Tomorrow', isOverdue: false };
  if (diffDays === -1) return { label: 'Yesterday', isOverdue: true };

  const label = target.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  return { label, isOverdue: diffDays < 0 };
}

export function parseIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetIsoDate(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return toIsoDate(date);
}
