import type { Request, Response } from 'express';

import { ApiError } from '@/utils/api-error.js';
import { sendCreated, sendSuccess } from '@/utils/api-response.js';

import type {
  CreateStepInput,
  CreateTaskInput,
  StepParams,
  TaskIdParam,
  TaskQuery,
  UpdateStepInput,
  UpdateTaskInput,
} from './task.schema.js';
import * as taskService from './task.service.js';

export async function getTasks(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const query = (req.validated?.query ?? {}) as TaskQuery;
  const tasks = await taskService.getTasks(req.user.id, query);
  sendSuccess(res, tasks, 'Tasks fetched successfully.');
}

export async function getTaskById(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const { taskId } = req.validated?.params as TaskIdParam;
  const task = await taskService.getTaskById(req.user.id, taskId);
  sendSuccess(res, task, 'Task fetched successfully.');
}

export async function createTask(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const body = req.body as CreateTaskInput;
  const task = await taskService.createTask(req.user.id, body);
  sendCreated(res, task, 'Task created successfully.');
}

export async function updateTask(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const { taskId } = req.validated?.params as TaskIdParam;
  const body = req.body as UpdateTaskInput;
  const task = await taskService.updateTask(req.user.id, taskId, body);
  sendSuccess(res, task, 'Task updated successfully.');
}

export async function deleteTask(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const { taskId } = req.validated?.params as TaskIdParam;
  await taskService.deleteTask(req.user.id, taskId);
  sendSuccess(res, null, 'Task deleted successfully.');
}

export async function addStep(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const { taskId } = req.validated?.params as TaskIdParam;
  const body = req.body as CreateStepInput;
  const step = await taskService.addStep(req.user.id, taskId, body);
  sendCreated(res, step, 'Task step created successfully.');
}

export async function updateStep(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const { taskId, stepId } = req.validated?.params as StepParams;
  const body = req.body as UpdateStepInput;
  const step = await taskService.updateStep(req.user.id, taskId, stepId, body);
  sendSuccess(res, step, 'Task step updated successfully.');
}

export async function deleteStep(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  const { taskId, stepId } = req.validated?.params as StepParams;
  await taskService.deleteStep(req.user.id, taskId, stepId);
  sendSuccess(res, null, 'Task step deleted successfully.');
}
