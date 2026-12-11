import { Router } from 'express';

import { authenticate } from '@/middlewares/auth.middleware.js';
import { validate } from '@/middlewares/validate.middleware.js';

import {
  createList,
  deleteList,
  getLists,
  renameList,
} from './list.controller.js';
import { listIdParamSchema, listNameBodySchema } from './list.schema.js';

const listRouter = Router();

listRouter.use(authenticate);

listRouter.get('/', getLists);
listRouter.post('/', validate({ body: listNameBodySchema }), createList);
listRouter.patch(
  '/:listId',
  validate({ params: listIdParamSchema, body: listNameBodySchema }),
  renameList
);
listRouter.delete(
  '/:listId',
  validate({ params: listIdParamSchema }),
  deleteList
);

export { listRouter };
