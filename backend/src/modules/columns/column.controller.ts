import type { Request, Response } from 'express';

import { ApiError } from '@/utils/api-error.js';
import { sendCreated, sendSuccess } from '@/utils/api-response.js';

import type {
  ColumnIdParam,
  CreateColumnInput,
  UpdateColumnInput,
} from './column.schema.js';
import * as columnService from './column.service.js';

export async function getColumns(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const columns = await columnService.getColumns(req.user.id);
  sendSuccess(res, columns, 'Categories fetched successfully.');
}

export async function createColumn(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const body = req.body as CreateColumnInput;
  const column = await columnService.createColumn(req.user.id, body);
  sendCreated(res, column, 'Category created successfully.');
}

export async function updateColumn(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const { columnId } = req.validated?.params as ColumnIdParam;
  const body = req.body as UpdateColumnInput;
  const column = await columnService.updateColumn(req.user.id, columnId, body);
  sendSuccess(res, column, 'Category updated successfully.');
}

export async function deleteColumn(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const { columnId } = req.validated?.params as ColumnIdParam;
  await columnService.deleteColumn(req.user.id, columnId);
  sendSuccess(res, null, 'Category deleted successfully.');
}
