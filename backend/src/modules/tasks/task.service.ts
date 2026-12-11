import { prisma } from '@/config/prisma.js';
import {
  Prisma,
  RepeatFrequency as PrismaRepeatFrequency,
  TaskStatus as PrismaTaskStatus,
} from '@/generated/prisma/client.js';
import { ApiError } from '@/utils/api-error.js';

import type {
  CreateStepInput,
  CreateTaskInput,
  TaskQuery,
  UpdateStepInput,
  UpdateTaskInput,
} from './task.schema.js';

export type FrontendTaskStatus = 'todo' | 'in_progress' | 'done';
export type FrontendRepeatFrequency = 'none' | 'daily' | 'weekly' | 'monthly';

export interface PublicTaskStep {
  id: string;
  title: string;
  completed: boolean;
}

export interface PublicTask {
  id: string;
  title: string;
  completed: boolean;
  status: FrontendTaskStatus;
  isImportant: boolean;
  isToday: boolean;
  listId: string | null;
  dueDate: string | null;
  repeat: FrontendRepeatFrequency;
  note: string;
  steps: PublicTaskStep[];
  createdAt: string;
}

const STATUS_TO_PRISMA: Record<FrontendTaskStatus, PrismaTaskStatus> = {
  todo: PrismaTaskStatus.TODO,
  in_progress: PrismaTaskStatus.IN_PROGRESS,
  done: PrismaTaskStatus.DONE,
};

const PRISMA_TO_STATUS: Record<PrismaTaskStatus, FrontendTaskStatus> = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
};

const REPEAT_TO_PRISMA: Record<FrontendRepeatFrequency, PrismaRepeatFrequency> =
  {
    none: PrismaRepeatFrequency.NONE,
    daily: PrismaRepeatFrequency.DAILY,
    weekly: PrismaRepeatFrequency.WEEKLY,
    monthly: PrismaRepeatFrequency.MONTHLY,
  };

const PRISMA_TO_REPEAT: Record<PrismaRepeatFrequency, FrontendRepeatFrequency> =
  {
    NONE: 'none',
    DAILY: 'daily',
    WEEKLY: 'weekly',
    MONTHLY: 'monthly',
  };

const taskSelect = {
  id: true,
  title: true,
  completed: true,
  status: true,
  isImportant: true,
  isToday: true,
  listId: true,
  dueDate: true,
  repeat: true,
  note: true,
  createdAt: true,
  steps: {
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    select: {
      id: true,
      title: true,
      completed: true,
    },
  },
} satisfies Prisma.TaskSelect;

type SelectedTask = Prisma.TaskGetPayload<{ select: typeof taskSelect }>;

function toPublicTask(task: SelectedTask): PublicTask {
  return {
    id: task.id,
    title: task.title,
    completed: task.completed,
    status: PRISMA_TO_STATUS[task.status],
    isImportant: task.isImportant,
    isToday: task.isToday,
    listId: task.listId,
    dueDate: task.dueDate ? task.dueDate.toISOString() : null,
    repeat: PRISMA_TO_REPEAT[task.repeat],
    note: task.note,
    steps: task.steps,
    createdAt: task.createdAt.toISOString(),
  };
}

async function ensureListOwnedByUser(
  userId: string,
  listId: string
): Promise<void> {
  const list = await prisma.todoList.findFirst({
    where: { id: listId, userId },
    select: { id: true },
  });

  if (!list) {
    throw ApiError.notFound('Target list not found.');
  }
}

async function ensureTaskOwnedByUser(
  userId: string,
  taskId: string
): Promise<void> {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: { id: true },
  });

  if (!task) {
    throw ApiError.notFound('Task not found.');
  }
}

function resolveStatusAndCompleted(
  status?: FrontendTaskStatus,
  completed?: boolean
): { status?: PrismaTaskStatus; completed?: boolean } {
  if (status !== undefined) {
    return {
      status: STATUS_TO_PRISMA[status],
      completed: completed ?? status === 'done',
    };
  }
  if (completed !== undefined) {
    return {
      completed,
      status: completed ? PrismaTaskStatus.DONE : PrismaTaskStatus.TODO,
    };
  }
  return {};
}

export async function getTasks(
  userId: string,
  query: TaskQuery
): Promise<PublicTask[]> {
  const where: Prisma.TaskWhereInput = { userId };

  if (query.listId !== undefined) {
    where.listId = query.listId === 'null' ? null : query.listId;
  }
  if (query.status !== undefined) {
    where.status = STATUS_TO_PRISMA[query.status];
  }
  if (query.completed !== undefined) {
    where.completed = query.completed;
  }
  if (query.isImportant !== undefined) {
    where.isImportant = query.isImportant;
  }
  if (query.isToday !== undefined) {
    where.isToday = query.isToday;
  }
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { note: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  let orderBy: Prisma.TaskOrderByWithRelationInput[] = [{ createdAt: 'desc' }];
  if (query.sortBy === 'important') {
    orderBy = [{ isImportant: 'desc' }, { createdAt: 'desc' }];
  } else if (query.sortBy === 'dueDate') {
    orderBy = [{ dueDate: 'asc' }, { createdAt: 'desc' }];
  }

  const tasks = await prisma.task.findMany({
    where,
    orderBy,
    select: taskSelect,
  });

  return tasks.map(toPublicTask);
}

export async function getTaskById(
  userId: string,
  taskId: string
): Promise<PublicTask> {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: taskSelect,
  });

  if (!task) {
    throw ApiError.notFound('Task not found.');
  }

  return toPublicTask(task);
}

export async function createTask(
  userId: string,
  input: CreateTaskInput
): Promise<PublicTask> {
  if (input.listId) {
    await ensureListOwnedByUser(userId, input.listId);
  }

  const statusFields = resolveStatusAndCompleted(
    input.status ?? 'todo',
    input.completed
  );

  const task = await prisma.task.create({
    data: {
      userId,
      title: input.title,
      completed: statusFields.completed ?? false,
      status: statusFields.status ?? PrismaTaskStatus.TODO,
      isImportant: input.isImportant ?? false,
      isToday: input.isToday ?? false,
      listId: input.listId ?? null,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      repeat: input.repeat
        ? REPEAT_TO_PRISMA[input.repeat]
        : PrismaRepeatFrequency.NONE,
      note: input.note ?? '',
    },
    select: taskSelect,
  });

  return toPublicTask(task);
}

export async function updateTask(
  userId: string,
  taskId: string,
  input: UpdateTaskInput
): Promise<PublicTask> {
  await ensureTaskOwnedByUser(userId, taskId);

  if (input.listId) {
    await ensureListOwnedByUser(userId, input.listId);
  }

  const statusFields = resolveStatusAndCompleted(input.status, input.completed);

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...statusFields,
      ...(input.isImportant !== undefined
        ? { isImportant: input.isImportant }
        : {}),
      ...(input.isToday !== undefined ? { isToday: input.isToday } : {}),
      ...(input.listId !== undefined ? { listId: input.listId } : {}),
      ...(input.dueDate !== undefined
        ? { dueDate: input.dueDate ? new Date(input.dueDate) : null }
        : {}),
      ...(input.repeat !== undefined
        ? { repeat: REPEAT_TO_PRISMA[input.repeat] }
        : {}),
      ...(input.note !== undefined ? { note: input.note } : {}),
    },
    select: taskSelect,
  });

  return toPublicTask(updated);
}

export async function deleteTask(
  userId: string,
  taskId: string
): Promise<void> {
  await ensureTaskOwnedByUser(userId, taskId);

  await prisma.task.delete({
    where: { id: taskId },
  });
}

export async function addStep(
  userId: string,
  taskId: string,
  input: CreateStepInput
): Promise<PublicTaskStep> {
  await ensureTaskOwnedByUser(userId, taskId);

  const aggregate = await prisma.taskStep.aggregate({
    where: { taskId },
    _max: { position: true },
  });

  const nextPosition = (aggregate._max.position ?? -1) + 1;

  return prisma.taskStep.create({
    data: {
      taskId,
      title: input.title,
      position: nextPosition,
    },
    select: {
      id: true,
      title: true,
      completed: true,
    },
  });
}

export async function updateStep(
  userId: string,
  taskId: string,
  stepId: string,
  input: UpdateStepInput
): Promise<PublicTaskStep> {
  await ensureTaskOwnedByUser(userId, taskId);

  const step = await prisma.taskStep.findFirst({
    where: { id: stepId, taskId },
    select: { id: true },
  });

  if (!step) {
    throw ApiError.notFound('Task step not found.');
  }

  return prisma.taskStep.update({
    where: { id: stepId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.completed !== undefined ? { completed: input.completed } : {}),
    },
    select: {
      id: true,
      title: true,
      completed: true,
    },
  });
}

export async function deleteStep(
  userId: string,
  taskId: string,
  stepId: string
): Promise<void> {
  await ensureTaskOwnedByUser(userId, taskId);

  const step = await prisma.taskStep.findFirst({
    where: { id: stepId, taskId },
    select: { id: true },
  });

  if (!step) {
    throw ApiError.notFound('Task step not found.');
  }

  await prisma.taskStep.delete({
    where: { id: stepId },
  });
}
