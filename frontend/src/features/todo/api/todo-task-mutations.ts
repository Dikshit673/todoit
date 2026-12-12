import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Dispatch, SetStateAction } from 'react';

import { toast } from '@/components/ui/toast';

import type { TodoItem } from '../model/types';
import {
  addStepApi,
  createTaskApi,
  type CreateTaskPayload,
  deleteStepApi,
  deleteTaskApi,
  updateStepApi,
  updateTaskApi,
} from './todo.api';
import { todoKeys } from './todo-keys';

function showErrorToast(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : fallback;
  toast.add({ type: 'error', title: message });
}

export function useCreateTaskMutation(
  userId: string | undefined,
  setSelectedTaskId: Dispatch<SetStateAction<string | null>>
) {
  const queryClient = useQueryClient();
  const tasksKey = todoKeys.tasks(userId);

  return useMutation({
    mutationFn: ({ payload }: { tempId: string; payload: CreateTaskPayload }) =>
      createTaskApi(payload),
    onSuccess: (created, { tempId }) => {
      queryClient.setQueryData<TodoItem[]>(tasksKey, (prev = []) =>
        prev.map((task) => (task.id === tempId ? created : task))
      );
      setSelectedTaskId((current) =>
        current === tempId ? created.id : current
      );
    },
    onError: (error, { tempId }) => {
      queryClient.setQueryData<TodoItem[]>(tasksKey, (prev = []) =>
        prev.filter((task) => task.id !== tempId)
      );
      setSelectedTaskId((current) => (current === tempId ? null : current));
      showErrorToast(error, 'Unable to create task.');
    },
  });
}

export function useUpdateTaskMutation() {
  return useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<Omit<TodoItem, 'id' | 'steps' | 'createdAt'>>;
      errorMessage?: string;
    }) => updateTaskApi(id, patch),
    onError: (error, { errorMessage }) => {
      showErrorToast(error, errorMessage ?? 'Unable to update task.');
    },
  });
}

export function useDeleteTaskMutation() {
  return useMutation({
    mutationFn: (id: string) => deleteTaskApi(id),
    onError: (error) => {
      showErrorToast(error, 'Unable to delete task.');
    },
  });
}

export function useAddStepMutation(userId: string | undefined) {
  const queryClient = useQueryClient();
  const tasksKey = todoKeys.tasks(userId);

  return useMutation({
    mutationFn: ({
      taskId,
      title,
    }: {
      taskId: string;
      tempStepId: string;
      title: string;
    }) => addStepApi(taskId, title),
    onSuccess: (createdStep, { taskId, tempStepId }) => {
      queryClient.setQueryData<TodoItem[]>(tasksKey, (prev = []) =>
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
    },
    onError: (error, { taskId, tempStepId }) => {
      queryClient.setQueryData<TodoItem[]>(tasksKey, (prev = []) =>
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
    },
  });
}

export function useUpdateStepMutation() {
  return useMutation({
    mutationFn: ({
      taskId,
      stepId,
      completed,
    }: {
      taskId: string;
      stepId: string;
      completed: boolean;
    }) => updateStepApi(taskId, stepId, { completed }),
    onError: (error) => {
      showErrorToast(error, 'Unable to update step.');
    },
  });
}

export function useDeleteStepMutation() {
  return useMutation({
    mutationFn: ({ taskId, stepId }: { taskId: string; stepId: string }) =>
      deleteStepApi(taskId, stepId),
    onError: (error) => {
      showErrorToast(error, 'Unable to delete step.');
    },
  });
}
