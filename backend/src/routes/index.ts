import { Router } from 'express';

import { authRouter } from '@/modules/auth/auth.routes.js';
import { columnRouter } from '@/modules/columns/column.routes.js';
import { listRouter } from '@/modules/lists/list.routes.js';
import { taskRouter } from '@/modules/tasks/task.routes.js';
import { userRouter } from '@/modules/user/user.routes.js';
import { sendSuccess } from '@/utils/api-response.js';

const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  sendSuccess(res, { status: 'ok', timestamp: new Date().toISOString() }, 'Healthy');
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/columns', columnRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/lists', listRouter);
apiRouter.use('/tasks', taskRouter);

export { apiRouter };
