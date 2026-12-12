import { useQueryClient } from '@tanstack/react-query';
import { type Dispatch, type SetStateAction, useCallback, useRef } from 'react';

import { todoKeys } from '../api/todo-keys';
import {
  useAddStepMutation,
  useCreateTaskMutation,
  useDeleteStepMutation,
  useDeleteTaskMutation,
  useUpdateStepMutation,
  useUpdateTaskMutation,
} from '../api/todo-task-mutations';
import type { TodoContextValue } from '../contexts/todo-context';
import { getOffsetIsoDate } from '../model/date';
import type { ActiveView, TaskStatus, TodoItem } from '../model/types';

interface UseTodoTasksParams {
  userId: string | undefined;
  activeView: ActiveView;
  setSelectedTaskId: Dispatch<SetStateAction<string | null>>;
}

function createTempId(prefix: string): string {
  return `temp-${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useTodoTasks({
  userId,
  activeView,
  setSelectedTaskId,
}: UseTodoTasksParams) {
  const queryClient = useQueryClient();
  const tasksKey = todoKeys.tasks(userId);
  const debounceTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {}
  );

  const createTaskMutation = useCreateTaskMutation(userId, setSelectedTaskId);
  const updateTaskMutation = useUpdateTaskMutation();
  const deleteTaskMutation = useDeleteTaskMutation();
  const addStepMutation = useAddStepMutation(userId);
  const updateStepMutation = useUpdateStepMutation();
  const deleteStepMutation = useDeleteStepMutation();

  const updateTasksCache = useCallback(
    (updater: (prev: TodoItem[]) => TodoItem[]) => {
      queryClient.setQueryData<TodoItem[]>(tasksKey, (prev = []) =>
        updater(prev)
      );
    },
    [queryClient, tasksKey]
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

      updateTasksCache((prev) => [optimisticTask, ...prev]);

      createTaskMutation.mutate({
        tempId,
        payload: {
          title: trimmed,
          completed: status === 'done',
          status,
          isImportant: optimisticTask.isImportant,
          isToday: optimisticTask.isToday,
          listId: listId?.startsWith('temp-') ? null : listId,
          dueDate,
        },
      });
    },
    [activeView, createTaskMutation, updateTasksCache]
  );

  const updateTask: TodoContextValue['updateTask'] = useCallback(
    (id, patch) => {
      updateTasksCache((prev) =>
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
          updateTaskMutation.mutate({ id, patch });
        }, 400);
        return;
      }

      updateTaskMutation.mutate({ id, patch });
    },
    [updateTaskMutation, updateTasksCache]
  );

  const moveTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      updateTasksCache((prev) =>
        prev.map((task) =>
          task.id === id
            ? { ...task, status, completed: status === 'done' }
            : task
        )
      );

      if (id.startsWith('temp-')) return;
      updateTaskMutation.mutate({
        id,
        patch: { status, completed: status === 'done' },
        errorMessage: 'Unable to update task status.',
      });
    },
    [updateTaskMutation, updateTasksCache]
  );

  const toggleTaskComplete = useCallback(
    (id: string) => {
      const current = queryClient
        .getQueryData<TodoItem[]>(tasksKey)
        ?.find((task) => task.id === id);
      if (!current) return;

      const nextCompleted = !current.completed;
      updateTasksCache((prev) =>
        prev.map((task) =>
          task.id === id
            ? {
                ...task,
                completed: nextCompleted,
                status: nextCompleted ? 'done' : 'todo',
              }
            : task
        )
      );

      if (id.startsWith('temp-')) return;
      updateTaskMutation.mutate({
        id,
        patch: {
          completed: nextCompleted,
          status: nextCompleted ? 'done' : 'todo',
        },
      });
    },
    [queryClient, tasksKey, updateTaskMutation, updateTasksCache]
  );

  const toggleTaskImportant = useCallback(
    (id: string) => {
      const current = queryClient
        .getQueryData<TodoItem[]>(tasksKey)
        ?.find((task) => task.id === id);
      if (!current) return;

      const nextImportant = !current.isImportant;
      updateTasksCache((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, isImportant: nextImportant } : task
        )
      );

      if (id.startsWith('temp-')) return;
      updateTaskMutation.mutate({
        id,
        patch: { isImportant: nextImportant },
      });
    },
    [queryClient, tasksKey, updateTaskMutation, updateTasksCache]
  );

  const deleteTask = useCallback(
    (id: string) => {
      const pendingTimer = debounceTimers.current[id];
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        delete debounceTimers.current[id];
      }

      updateTasksCache((prev) => prev.filter((task) => task.id !== id));
      setSelectedTaskId((current) => (current === id ? null : current));

      if (id.startsWith('temp-')) return;
      deleteTaskMutation.mutate(id);
    },
    [deleteTaskMutation, setSelectedTaskId, updateTasksCache]
  );

  const addStep = useCallback(
    (taskId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;

      const tempStepId = createTempId('step');
      updateTasksCache((prev) =>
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
      addStepMutation.mutate({ taskId, tempStepId, title: trimmed });
    },
    [addStepMutation, updateTasksCache]
  );

  const toggleStep = useCallback(
    (taskId: string, stepId: string) => {
      const currentTask = queryClient
        .getQueryData<TodoItem[]>(tasksKey)
        ?.find((task) => task.id === taskId);
      const currentStep = currentTask?.steps.find((step) => step.id === stepId);
      if (!currentStep) return;

      const nextCompleted = !currentStep.completed;
      updateTasksCache((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                steps: task.steps.map((step) =>
                  step.id === stepId
                    ? { ...step, completed: nextCompleted }
                    : step
                ),
              }
            : task
        )
      );

      if (taskId.startsWith('temp-') || stepId.startsWith('temp-')) {
        return;
      }

      updateStepMutation.mutate({ taskId, stepId, completed: nextCompleted });
    },
    [queryClient, tasksKey, updateStepMutation, updateTasksCache]
  );

  const deleteStep = useCallback(
    (taskId: string, stepId: string) => {
      updateTasksCache((prev) =>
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
      deleteStepMutation.mutate({ taskId, stepId });
    },
    [deleteStepMutation, updateTasksCache]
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
