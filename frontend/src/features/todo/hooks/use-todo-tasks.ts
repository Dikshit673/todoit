import { type Dispatch, type SetStateAction, useCallback, useRef } from 'react';

import { toast } from '@/components/ui/toast';

import {
  addStepApi,
  createTaskApi,
  deleteStepApi,
  deleteTaskApi,
  updateStepApi,
  updateTaskApi,
} from '../api/todo.api';
import type { TodoContextValue } from '../contexts/todo-context';
import { getOffsetIsoDate } from '../model/date';
import type { ActiveView, TaskStatus, TodoItem } from '../model/types';

interface UseTodoTasksParams {
  activeView: ActiveView;
  setTasks: Dispatch<SetStateAction<TodoItem[]>>;
  setSelectedTaskId: Dispatch<SetStateAction<string | null>>;
}

function createTempId(prefix: string): string {
  return `temp-${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function showErrorToast(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : fallback;
  toast.add({ type: 'error', title: message });
}

export function useTodoTasks({
  activeView,
  setTasks,
  setSelectedTaskId,
}: UseTodoTasksParams) {
  const debounceTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {}
  );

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
      const listId =
        overrides?.listId !== undefined ? overrides.listId : defaultListId;
      const dueDate =
        overrides?.dueDate !== undefined ? overrides.dueDate : defaultDueDate;

      const tempId = createTempId('task');
      const optimisticTask: TodoItem = {
        id: tempId,
        title: trimmed,
        completed: status === 'done',
        status,
        isImportant: overrides?.isImportant ?? false,
        isToday: overrides?.isToday ?? false,
        listId,
        dueDate,
        repeat: 'none',
        note: '',
        steps: [],
        createdAt: new Date().toISOString(),
      };

      setTasks((prev) => [optimisticTask, ...prev]);

      void createTaskApi({
        title: trimmed,
        completed: status === 'done',
        status,
        isImportant: optimisticTask.isImportant,
        isToday: optimisticTask.isToday,
        listId: listId?.startsWith('temp-') ? null : listId,
        dueDate,
      })
        .then((created) => {
          setTasks((prev) =>
            prev.map((task) => (task.id === tempId ? created : task))
          );
          setSelectedTaskId((current) =>
            current === tempId ? created.id : current
          );
        })
        .catch((error) => {
          setTasks((prev) => prev.filter((task) => task.id !== tempId));
          setSelectedTaskId((current) => (current === tempId ? null : current));
          showErrorToast(error, 'Unable to create task.');
        });
    },
    [activeView, setTasks, setSelectedTaskId]
  );

  const updateTask: TodoContextValue['updateTask'] = useCallback(
    (id, patch) => {
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? { ...task, ...patch } : task))
      );

      if (id.startsWith('temp-')) return;

      const isTextPatch =
        patch.title !== undefined || patch.note !== undefined;

      if (isTextPatch) {
        if (patch.title !== undefined && !patch.title.trim()) return;

        const existingTimer = debounceTimers.current[id];
        if (existingTimer) clearTimeout(existingTimer);

        debounceTimers.current[id] = setTimeout(() => {
          delete debounceTimers.current[id];
          void updateTaskApi(id, patch).catch((error) => {
            showErrorToast(error, 'Unable to update task.');
          });
        }, 400);
        return;
      }

      void updateTaskApi(id, patch).catch((error) => {
        showErrorToast(error, 'Unable to update task.');
      });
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

      if (id.startsWith('temp-')) return;
      void updateTaskApi(id, {
        status,
        completed: status === 'done',
      }).catch((error) => showErrorToast(error, 'Unable to update task status.'));
    },
    [setTasks]
  );

  const toggleTaskComplete = useCallback(
    (id: string) => {
      let nextCompleted: boolean | null = null;
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task;
          nextCompleted = !task.completed;
          return {
            ...task,
            completed: nextCompleted,
            status: nextCompleted ? 'done' : 'todo',
          };
        })
      );

      if (id.startsWith('temp-') || nextCompleted === null) return;
      void updateTaskApi(id, {
        completed: nextCompleted,
        status: nextCompleted ? 'done' : 'todo',
      }).catch((error) => showErrorToast(error, 'Unable to update task.'));
    },
    [setTasks]
  );

  const toggleTaskImportant = useCallback(
    (id: string) => {
      let nextImportant: boolean | null = null;
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task;
          nextImportant = !task.isImportant;
          return { ...task, isImportant: nextImportant };
        })
      );

      if (id.startsWith('temp-') || nextImportant === null) return;
      void updateTaskApi(id, { isImportant: nextImportant }).catch((error) =>
        showErrorToast(error, 'Unable to update task.')
      );
    },
    [setTasks]
  );

  const deleteTask = useCallback(
    (id: string) => {
      const pendingTimer = debounceTimers.current[id];
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        delete debounceTimers.current[id];
      }

      setTasks((prev) => prev.filter((task) => task.id !== id));
      setSelectedTaskId((current) => (current === id ? null : current));

      if (id.startsWith('temp-')) return;
      void deleteTaskApi(id).catch((error) =>
        showErrorToast(error, 'Unable to delete task.')
      );
    },
    [setTasks, setSelectedTaskId]
  );

  const addStep = useCallback(
    (taskId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;

      const tempStepId = createTempId('step');
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                steps: [
                  ...task.steps,
                  { id: tempStepId, title: trimmed, completed: false },
                ],
              }
            : task
        )
      );

      if (taskId.startsWith('temp-')) return;
      void addStepApi(taskId, trimmed)
        .then((createdStep) => {
          setTasks((prev) =>
            prev.map((task) =>
              task.id === taskId
                ? {
                    ...task,
                    steps: task.steps.map((step) =>
                      step.id === tempStepId ? createdStep : step
                    ),
                  }
                : task
            )
          );
        })
        .catch((error) => {
          setTasks((prev) =>
            prev.map((task) =>
              task.id === taskId
                ? {
                    ...task,
                    steps: task.steps.filter((step) => step.id !== tempStepId),
                  }
                : task
            )
          );
          showErrorToast(error, 'Unable to add step.');
        });
    },
    [setTasks]
  );

  const toggleStep = useCallback(
    (taskId: string, stepId: string) => {
      let nextCompleted: boolean | null = null;
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                steps: task.steps.map((step) => {
                  if (step.id !== stepId) return step;
                  nextCompleted = !step.completed;
                  return { ...step, completed: nextCompleted };
                }),
              }
            : task
        )
      );

      if (
        taskId.startsWith('temp-') ||
        stepId.startsWith('temp-') ||
        nextCompleted === null
      ) {
        return;
      }

      void updateStepApi(taskId, stepId, { completed: nextCompleted }).catch(
        (error) => showErrorToast(error, 'Unable to update step.')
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

      if (taskId.startsWith('temp-') || stepId.startsWith('temp-')) return;
      void deleteStepApi(taskId, stepId).catch((error) =>
        showErrorToast(error, 'Unable to delete step.')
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
