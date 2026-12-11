import type { TodoItem, TodoList } from '../todo.type';
import { getOffsetIsoDate } from './date.util';

const STORAGE_KEY_PREFIX = 'todo-app.authenticated.v1';

export interface PersistedTodoState {
  tasks: TodoItem[];
  lists: TodoList[];
}

export function getUserStorageKey(userId: string | undefined): string {
  return userId ? `${STORAGE_KEY_PREFIX}.${userId}` : STORAGE_KEY_PREFIX;
}

export function createTodoId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const INITIAL_LISTS: TodoList[] = [
  {
    id: 'list-getting-started',
    name: 'Getting started',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'list-groceries',
    name: 'Groceries',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

function createInitialTasks(): TodoItem[] {
  const today = getOffsetIsoDate(0);
  const tomorrow = getOffsetIsoDate(1);
  const nextWeek = getOffsetIsoDate(4);

  return [
    {
      id: 'task-1',
      title: 'Pay utilities bill by Friday 6pm',
      completed: false,
      status: 'in_progress',
      isImportant: true,
      isToday: true,
      listId: null,
      dueDate: tomorrow,
      repeat: 'monthly',
      note: 'Check electricity and internet invoices before paying.',
      steps: [
        {
          id: 'step-1',
          title: 'Download electricity bill PDF',
          completed: true,
        },
        { id: 'step-2', title: 'Schedule bank transfer', completed: false },
      ],
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'task-2',
      title: 'Review weekly project roadmap',
      completed: false,
      status: 'in_progress',
      isImportant: false,
      isToday: true,
      listId: null,
      dueDate: today,
      repeat: 'weekly',
      note: '',
      steps: [],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'task-3',
      title: 'Create your first custom task list',
      completed: false,
      status: 'todo',
      isImportant: false,
      isToday: false,
      listId: 'list-getting-started',
      dueDate: null,
      repeat: 'none',
      note: 'Click "+ New list" in the sidebar to organize tasks by project.',
      steps: [],
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
      id: 'task-4',
      title: 'Try starring an important task',
      completed: true,
      status: 'done',
      isImportant: true,
      isToday: false,
      listId: 'list-getting-started',
      dueDate: null,
      repeat: 'none',
      note: '',
      steps: [],
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
      id: 'task-5',
      title: 'Coffee beans & oat milk',
      completed: false,
      status: 'todo',
      isImportant: false,
      isToday: false,
      listId: 'list-groceries',
      dueDate: nextWeek,
      repeat: 'none',
      note: '',
      steps: [
        { id: 'step-3', title: 'Whole bean medium roast', completed: false },
        { id: 'step-4', title: 'Barista oat milk', completed: false },
      ],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];
}

export function loadTodoState(storageKey: string): PersistedTodoState {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedTodoState>;
        if (Array.isArray(parsed.tasks) && Array.isArray(parsed.lists)) {
          return { tasks: parsed.tasks, lists: parsed.lists };
        }
      }
    } catch {
      // Ignore malformed storage and fall back to defaults.
    }
  }
  return {
    tasks: createInitialTasks(),
    lists: INITIAL_LISTS,
  };
}

export function saveTodoState(
  storageKey: string,
  state: PersistedTodoState
): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors.
  }
}
