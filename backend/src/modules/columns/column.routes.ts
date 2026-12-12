import { Router } from 'express';

import { authenticate } from '@/middlewares/auth.middleware.js';
import { validate } from '@/middlewares/validate.middleware.js';

import {
  createColumn,
  deleteColumn,
  getColumns,
  updateColumn,
} from './column.controller.js';
import {
  columnIdParamSchema,
  createColumnSchema,
  updateColumnSchema,
} from './column.schema.js';

const columnRouter = Router();

columnRouter.use(authenticate);

columnRouter.get('/', getColumns);
columnRouter.post('/', validate({ body: createColumnSchema }), createColumn);
columnRouter.patch(
  '/:columnId',
  validate({ params: columnIdParamSchema, body: updateColumnSchema }),
  updateColumn
);
columnRouter.delete(
  '/:columnId',
  validate({ params: columnIdParamSchema }),
  deleteColumn
);

export { columnRouter };
