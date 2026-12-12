import crypto from 'node:crypto';

import { prisma } from '@/config/prisma.js';
import { ApiError } from '@/utils/api-error.js';

import type { CreateColumnInput, UpdateColumnInput } from './column.schema.js';

export interface PublicBoardColumn {
  id: string;
  key: string;
  title: string;
  accentClass: string;
  position: number;
  isDefault: boolean;
}

const DEFAULT_COLUMNS: Omit<PublicBoardColumn, 'id'>[] = [
  {
    key: 'todo',
    title: 'To Do',
    accentClass: 'bg-sky-500',
    position: 0,
    isDefault: true,
  },
  {
    key: 'in_progress',
    title: 'In Progress',
    accentClass: 'bg-amber-500',
    position: 1,
    isDefault: true,
  },
  {
    key: 'done',
    title: 'Done',
    accentClass: 'bg-emerald-500',
    position: 2,
    isDefault: true,
  },
];

const columnSelect = {
  id: true,
  key: true,
  title: true,
  accentClass: true,
  position: true,
  isDefault: true,
} as const;

export async function getColumns(userId: string): Promise<PublicBoardColumn[]> {
  const existing = await prisma.boardColumn.findMany({
    where: { userId },
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    select: columnSelect,
  });

  if (existing.length > 0) {
    return existing;
  }

  await prisma.boardColumn.createMany({
    data: DEFAULT_COLUMNS.map((col) => ({
      ...col,
      userId,
    })),
  });

  return prisma.boardColumn.findMany({
    where: { userId },
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    select: columnSelect,
  });
}

export async function createColumn(
  userId: string,
  input: CreateColumnInput
): Promise<PublicBoardColumn> {
  await getColumns(userId);

  const aggregate = await prisma.boardColumn.aggregate({
    where: { userId },
    _max: { position: true },
  });

  const nextPosition = (aggregate._max.position ?? -1) + 1;
  const key = `col_${crypto.randomBytes(4).toString('hex')}`;

  return prisma.boardColumn.create({
    data: {
      userId,
      key,
      title: input.title,
      accentClass: input.accentClass ?? 'bg-violet-500',
      position: nextPosition,
      isDefault: false,
    },
    select: columnSelect,
  });
}

export async function updateColumn(
  userId: string,
  columnId: string,
  input: UpdateColumnInput
): Promise<PublicBoardColumn> {
  const existing = await prisma.boardColumn.findFirst({
    where: { id: columnId, userId },
    select: { id: true },
  });

  if (!existing) {
    throw ApiError.notFound('Category not found.');
  }

  return prisma.boardColumn.update({
    where: { id: columnId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.accentClass !== undefined
        ? { accentClass: input.accentClass }
        : {}),
    },
    select: columnSelect,
  });
}

export async function deleteColumn(
  userId: string,
  columnId: string
): Promise<void> {
  const columns = await getColumns(userId);
  const target = columns.find((col) => col.id === columnId);

  if (!target) {
    throw ApiError.notFound('Category not found.');
  }

  if (columns.length <= 1) {
    throw ApiError.badRequest('At least one category must remain.');
  }

  const fallback =
    columns.find((col) => col.id !== columnId && col.key === 'todo') ??
    columns.find((col) => col.id !== columnId)!;

  await prisma.$transaction([
    prisma.task.updateMany({
      where: { userId, status: target.key },
      data: { status: fallback.key, completed: fallback.key === 'done' },
    }),
    prisma.boardColumn.delete({
      where: { id: columnId },
    }),
  ]);
}
