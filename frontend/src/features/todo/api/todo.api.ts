import { apiClient, type ApiSuccessResponse } from '@/lib/api-client';

import type {
  BoardColumnItem,
  RepeatFrequency,
  TaskStatus,
  TodoItem,
  TodoList,
  TodoStep,
} from '../model/types';

function normalizeTask(task: TodoItem): TodoItem {
  return {
    ...task,
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : null,
  };
}

export interface CreateTaskPayload {
  title: string;
  completed?: boolean;
  status?: TaskStatus;
  isImportant?: boolean;
  isToday?: boolean;
  listId?: string | null;
  dueDate?: string | null;
  repeat?: RepeatFrequency;
  note?: string;
}

export async function fetchColumnsApi(): Promise<BoardColumnItem[]> {
  const { data } =
    await apiClient.get<ApiSuccessResponse<BoardColumnItem[]>>('/columns');
  return data.data;
}

export async function createColumnApi(payload: {
  title: string;
  accentClass?: string;
}): Promise<BoardColumnItem> {
  const { data } = await apiClient.post<ApiSuccessResponse<BoardColumnItem>>(
    '/columns',
    payload
  );
  return data.data;
}

export async function updateColumnApi(
  id: string,
  patch: { title?: string; accentClass?: string }
): Promise<BoardColumnItem> {
  const { data } = await apiClient.patch<ApiSuccessResponse<BoardColumnItem>>(
    `/columns/${id}`,
    patch
  );
  return data.data;
}

export async function deleteColumnApi(id: string): Promise<void> {
  await apiClient.delete<ApiSuccessResponse<null>>(`/columns/${id}`);
}

export async function fetchListsApi(): Promise<TodoList[]> {
  const { data } =
    await apiClient.get<ApiSuccessResponse<TodoList[]>>('/lists');
  return data.data;
}

export async function createListApi(name: string): Promise<TodoList> {
  const { data } = await apiClient.post<ApiSuccessResponse<TodoList>>(
    '/lists',
    { name }
  );
  return data.data;
}

export async function renameListApi(id: string, name: string): Promise<TodoList> {
  const { data } = await apiClient.patch<ApiSuccessResponse<TodoList>>(
    `/lists/${id}`,
    { name }
  );
  return data.data;
}

export async function deleteListApi(id: string): Promise<void> {
  await apiClient.delete<ApiSuccessResponse<null>>(`/lists/${id}`);
}

export async function fetchTasksApi(): Promise<TodoItem[]> {
  const { data } =
    await apiClient.get<ApiSuccessResponse<TodoItem[]>>('/tasks');
  return data.data.map(normalizeTask);
}

export async function createTaskApi(
  payload: CreateTaskPayload
): Promise<TodoItem> {
  const { data } = await apiClient.post<ApiSuccessResponse<TodoItem>>(
    '/tasks',
    payload
  );
  return normalizeTask(data.data);
}

export async function updateTaskApi(
  id: string,
  patch: Partial<Omit<TodoItem, 'id' | 'steps' | 'createdAt'>>
): Promise<TodoItem> {
  const { data } = await apiClient.patch<ApiSuccessResponse<TodoItem>>(
    `/tasks/${id}`,
    patch
  );
  return normalizeTask(data.data);
}

export async function deleteTaskApi(id: string): Promise<void> {
  await apiClient.delete<ApiSuccessResponse<null>>(`/tasks/${id}`);
}

export async function addStepApi(
  taskId: string,
  title: string
): Promise<TodoStep> {
  const { data } = await apiClient.post<ApiSuccessResponse<TodoStep>>(
    `/tasks/${taskId}/steps`,
    { title }
  );
  return data.data;
}

export async function updateStepApi(
  taskId: string,
  stepId: string,
  patch: { title?: string; completed?: boolean }
): Promise<TodoStep> {
  const { data } = await apiClient.patch<ApiSuccessResponse<TodoStep>>(
    `/tasks/${taskId}/steps/${stepId}`,
    patch
  );
  return data.data;
}

export async function deleteStepApi(
  taskId: string,
  stepId: string
): Promise<void> {
  await apiClient.delete<ApiSuccessResponse<null>>(
    `/tasks/${taskId}/steps/${stepId}`
  );
}
