import type { Request, Response } from 'express';

import { ApiError } from '@/utils/api-error.js';
import { sendCreated, sendSuccess } from '@/utils/api-response.js';

import type { ListIdParam, ListNameBody } from './list.schema.js';
import * as listService from './list.service.js';

export async function getLists(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const lists = await listService.getLists(req.user.id);
  sendSuccess(res, lists, 'Lists fetched successfully.');
}

export async function createList(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const body = req.body as ListNameBody;
  const list = await listService.createList(req.user.id, body);
  sendCreated(res, list, 'List created successfully.');
}

export async function renameList(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const { listId } = req.validated?.params as ListIdParam;
  const body = req.body as ListNameBody;
  const list = await listService.renameList(req.user.id, listId, body);
  sendSuccess(res, list, 'List updated successfully.');
}

export async function deleteList(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const { listId } = req.validated?.params as ListIdParam;
  await listService.deleteList(req.user.id, listId);
  sendSuccess(res, null, 'List deleted successfully.');
}
