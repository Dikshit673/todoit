import { prisma } from '@/config/prisma.js';
import { ApiError } from '@/utils/api-error.js';

import type { ListNameBody } from './list.schema.js';

export interface PublicList {
  id: string;
  name: string;
  createdAt: string;
}

function toPublicList(list: {
  id: string;
  name: string;
  createdAt: Date;
}): PublicList {
  return {
    id: list.id,
    name: list.name,
    createdAt: list.createdAt.toISOString(),
  };
}

async function ensureListOwnedByUser(userId: string, listId: string) {
  const list = await prisma.todoList.findFirst({
    where: { id: listId, userId },
    select: { id: true },
  });

  if (!list) {
    throw ApiError.notFound('List not found.');
  }
}

export async function getLists(userId: string): Promise<PublicList[]> {
  const lists = await prisma.todoList.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      name: true,
      createdAt: true,
    },
  });

  return lists.map(toPublicList);
}

export async function createList(
  userId: string,
  input: ListNameBody
): Promise<PublicList> {
  const list = await prisma.todoList.create({
    data: {
      name: input.name,
      userId,
    },
    select: {
      id: true,
      name: true,
      createdAt: true,
    },
  });

  return toPublicList(list);
}

export async function renameList(
  userId: string,
  listId: string,
  input: ListNameBody
): Promise<PublicList> {
  await ensureListOwnedByUser(userId, listId);

  const updated = await prisma.todoList.update({
    where: { id: listId },
    data: { name: input.name },
    select: {
      id: true,
      name: true,
      createdAt: true,
    },
  });

  return toPublicList(updated);
}

export async function deleteList(
  userId: string,
  listId: string
): Promise<void> {
  await ensureListOwnedByUser(userId, listId);

  await prisma.todoList.delete({
    where: { id: listId },
  });
}
