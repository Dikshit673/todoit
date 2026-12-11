import { Router } from 'express';

import { authRouter } from '@/modules/auth/auth.routes.js';
import { userRouter } from '@/modules/user/user.routes.js';
import { sendSuccess } from '@/utils/api-response.js';

const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  sendSuccess(res, { status: 'ok', timestamp: new Date().toISOString() }, 'Healthy');
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', userRouter);

export { apiRouter };
