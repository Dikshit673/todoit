import { type Dispatch, type SetStateAction, useCallback } from 'react';

import type { TodoContextValue } from '../contexts/todo-context';
import type { ActiveView, TaskStatus, TodoItem } from '../todo.type';
import { getOffsetIsoDate } from '../utils/date.util';
import { createTodoId } from '../utils/storage.util';

interface UseTodoTasksParams {
  activeView: ActiveView;
  setTasks: Dispatch<SetStateAction<TodoItem[]>>;
  setSelectedTaskId: Dispatch<SetStateAction<string | null>>;
}

export function useTodoTasks({
  activeView,
  setTasks,
  setSelectedTaskId,
}: UseTodoTasksParams) {
  const addTask: TodoContextValue['addTask'] = useCallback(
    (title, overrides) => {
      const trimmed = title.trim();
      if (!trimmed) return;

      const defaultDueDate =
        activeView.type === 'system' && activeView.id === 'schedule'
          ? getOffsetIsoDate(0)
          : null;
      const defaultListId = activeView.type === 'list' ? activeView.id : null;
      const status: TaskStatus = overrides?.status ?? 'todo';

      const newTask: TodoItem = {
        id: createTodoId('task'),
        title: trimmed,
        completed: status === 'done',
        status,
        isImportant: overrides?.isImportant ?? false,
        isToday: overrides?.isToday ?? false,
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
    [activeView, setTasks]
  );

  const updateTask: TodoContextValue['updateTask'] = useCallback(
    (id, patch) => {
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? { ...task, ...patch } : task))
      );
    },
    [setTasks]
  );

  const moveTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? { ...task, status, completed: status === 'done' }
            : task
        )
      );
    },
    [setTasks]
  );

  const toggleTaskComplete = useCallback(
    (id: string) => {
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
    },
    [setTasks]
  );

  const toggleTaskImportant = useCallback(
    (id: string) => {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, isImportant: !task.isImportant } : task
        )
      );
    },
    [setTasks]
  );

  const deleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((task) => task.id !== id));
      setSelectedTaskId((current) => (current === id ? null : current));
    },
    [setTasks, setSelectedTaskId]
  );

  const addStep = useCallback(
    (taskId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                steps: [
                  ...task.steps,
                  { id: createTodoId('step'), title: trimmed, completed: false },
                ],
              }
            : task
        )
      );
    },
    [setTasks]
  );

  const toggleStep = useCallback(
    (taskId: string, stepId: string) => {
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
    },
    [setTasks]
  );

  const deleteStep = useCallback(
    (taskId: string, stepId: string) => {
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
    },
    [setTasks]
  );

  return {
    addTask,
    updateTask,
    moveTaskStatus,
    toggleTaskComplete,
    toggleTaskImportant,
    deleteTask,
    addStep,
    toggleStep,
    deleteStep,
  };
}
