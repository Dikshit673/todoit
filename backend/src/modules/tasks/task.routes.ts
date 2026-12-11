import { Router } from 'express';

import { authenticate } from '@/middlewares/auth.middleware.js';
import { validate } from '@/middlewares/validate.middleware.js';

import {
  addStep,
  createTask,
  deleteStep,
  deleteTask,
  getTaskById,
  getTasks,
  updateStep,
  updateTask,
} from './task.controller.js';
import {
  createStepSchema,
  createTaskSchema,
  stepParamsSchema,
  taskIdParamSchema,
  taskQuerySchema,
  updateStepSchema,
  updateTaskSchema,
} from './task.schema.js';

const taskRouter = Router();

taskRouter.use(authenticate);

taskRouter.get('/', validate({ query: taskQuerySchema }), getTasks);
taskRouter.get('/:taskId', validate({ params: taskIdParamSchema }), getTaskById);
taskRouter.post('/', validate({ body: createTaskSchema }), createTask);
taskRouter.patch(
  '/:taskId',
  validate({ params: taskIdParamSchema, body: updateTaskSchema }),
  updateTask
);
taskRouter.delete('/:taskId', validate({ params: taskIdParamSchema }), deleteTask);

taskRouter.post(
  '/:taskId/steps',
  validate({ params: taskIdParamSchema, body: createStepSchema }),
  addStep
);
taskRouter.patch(
  '/:taskId/steps/:stepId',
  validate({ params: stepParamsSchema, body: updateStepSchema }),
  updateStep
);
taskRouter.delete(
  '/:taskId/steps/:stepId',
  validate({ params: stepParamsSchema }),
  deleteStep
);

export { taskRouter };
