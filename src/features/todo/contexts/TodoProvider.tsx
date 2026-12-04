import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAuth } from '@/features/auth/contexts/auth-context';

import type {
  ActiveView,
  SortOption,
  SystemFolderId,
  TaskStatus,
  TaskViewMode,
  TodoItem,
  TodoList,
  UserProfile,
} from '../todo.type';
import { TodoContext, type TodoContextValue } from './todo-context';

const STORAGE_KEY_PREFIX = 'todo-app.authenticated.v1';

function getUserStorageKey(userId: string | undefined): string {
  return userId ? `${STORAGE_KEY_PREFIX}.${userId}` : STORAGE_KEY_PREFIX;
}

function offsetDateIso(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const FALLBACK_USER: UserProfile = {
  name: 'Guest User',
  email: 'guest@example.com',
  avatar: '',
};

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
  const today = offsetDateIso(0);
  const tomorrow = offsetDateIso(1);
  const nextWeek = offsetDateIso(4);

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

interface PersistedState {
  tasks: TodoItem[];
  lists: TodoList[];
}

function loadInitialState(storageKey: string): PersistedState {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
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

function matchesSystemFolder(
  task: TodoItem,
  folderId: SystemFolderId
): boolean {
  switch (folderId) {
    case 'home':
      return true;
    case 'tasks':
      return true;
    case 'schedule':
      return Boolean(task.dueDate) || task.isToday;
  }
}

export function TodoProvider({ children }: { children: React.ReactNode }) {
  const { user: authUser } = useAuth();
  const storageKey = getUserStorageKey(authUser?.id);
  const [initial] = useState(() => loadInitialState(storageKey));
  const [tasks, setTasks] = useState<TodoItem[]>(initial.tasks);
  const [lists, setLists] = useState<TodoList[]>(initial.lists);
  const [activeView, setActiveView] = useState<ActiveView>({
    type: 'system',
    id: 'home',
  });
  const [taskViewMode, setTaskViewMode] = useState<TaskViewMode>('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('important');
  const [showCompleted, setShowCompleted] = useState(true);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({ tasks, lists })
      );
    } catch {
      // Ignore storage quota errors.
    }
  }, [storageKey, tasks, lists]);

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

    return [...filtered].sort((a, b) => {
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
  }, [tasks, searchQuery, activeView, sortBy, getListName]);

  const addTask: TodoContextValue['addTask'] = useCallback(
    (title, overrides) => {
      const trimmed = title.trim();
      if (!trimmed) return;

      const defaultToday = false;
      const defaultImportant = false;
      const defaultDueDate =
        activeView.type === 'system' && activeView.id === 'schedule'
          ? offsetDateIso(0)
          : null;
      const defaultListId = activeView.type === 'list' ? activeView.id : null;
      const status: TaskStatus = overrides?.status ?? 'todo';

      const newTask: TodoItem = {
        id: createId('task'),
        title: trimmed,
        completed: status === 'done',
        status,
        isImportant: overrides?.isImportant ?? defaultImportant,
        isToday: overrides?.isToday ?? defaultToday,
        listId:
          overrides?.listId !== undefined ? overrides.listId : defaultListId,
        dueDate:
          overrides?.dueDate !== undefined ? overrides.dueDate : defaultDueDate,
        repeat: 'none',
        note: '',
        steps: [],
        createdAt: new Date().toISOString(),
      };

      setTasks((prev) => [newTask, ...prev]);
    },
    [activeView]
  );

  const updateTask: TodoContextValue['updateTask'] = useCallback(
    (id, patch) => {
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? { ...task, ...patch } : task))
      );
    },
    []
  );

  const moveTaskStatus = useCallback((id: string, status: TaskStatus) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, status, completed: status === 'done' }
          : task
      )
    );
  }, []);

  const toggleTaskComplete = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              status: !task.completed ? 'done' : 'todo',
            }
          : task
      )
    );
  }, []);

  const toggleTaskImportant = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, isImportant: !task.isImportant } : task
      )
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    setSelectedTaskId((current) => (current === id ? null : current));
  }, []);

  const addStep = useCallback((taskId: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              steps: [
                ...task.steps,
                { id: createId('step'), title: trimmed, completed: false },
              ],
            }
          : task
      )
    );
  }, []);

  const toggleStep = useCallback((taskId: string, stepId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              steps: task.steps.map((step) =>
                step.id === stepId
                  ? { ...step, completed: !step.completed }
                  : step
              ),
            }
          : task
      )
    );
  }, []);

  const deleteStep = useCallback((taskId: string, stepId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              steps: task.steps.filter((step) => step.id !== stepId),
            }
          : task
      )
    );
  }, []);

  const addList = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const newList: TodoList = {
      id: createId('list'),
      name: trimmed,
      createdAt: new Date().toISOString(),
    };
    setLists((prev) => [...prev, newList]);
    setActiveView({ type: 'list', id: newList.id });
    setSearchQuery('');
    return newList;
  }, []);

  const renameList = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setLists((prev) =>
      prev.map((list) => (list.id === id ? { ...list, name: trimmed } : list))
    );
  }, []);

  const deleteList = useCallback((id: string) => {
    setLists((prev) => prev.filter((list) => list.id !== id));
    setTasks((prev) => prev.filter((task) => task.listId !== id));
    setActiveView((current) =>
      current.type === 'list' && current.id === id
        ? { type: 'system', id: 'tasks' }
        : current
    );
  }, []);

  const value = useMemo<TodoContextValue>(
    () => ({
      user,
      tasks,
      lists,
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
      addTask,
      updateTask,
      moveTaskStatus,
      toggleTaskComplete,
      toggleTaskImportant,
      deleteTask,
      addStep,
      toggleStep,
      deleteStep,
      addList,
      renameList,
      deleteList,
    }),
    [
      user,
      tasks,
      lists,
      activeView,
      taskViewMode,
      searchQuery,
      selectedTaskId,
      selectedTask,
      sortBy,
      showCompleted,
      visibleTasks,
      getSystemFolderCount,
      getListTaskCount,
      getListName,
      addTask,
      updateTask,
      moveTaskStatus,
      toggleTaskComplete,
      toggleTaskImportant,
      deleteTask,
      addStep,
      toggleStep,
      deleteStep,
      addList,
      renameList,
      deleteList,
    ]
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}
