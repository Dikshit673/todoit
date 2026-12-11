import { Router } from 'express';

import { sendSuccess } from '@/utils/api-response.js';

const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  sendSuccess(res, { status: 'ok', timestamp: new Date().toISOString() }, 'Healthy');
});

export { apiRouter };
