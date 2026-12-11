import { Router } from 'express';

import { authenticate } from '@/middlewares/auth.middleware.js';
import { validate } from '@/middlewares/validate.middleware.js';

import { changePassword, getMe, updateMe } from './user.controller.js';
import { changePasswordSchema, updateProfileSchema } from './user.schema.js';

const userRouter = Router();

userRouter.use(authenticate);

userRouter.get('/me', getMe);
userRouter.patch('/me', validate({ body: updateProfileSchema }), updateMe);
userRouter.patch(
  '/me/password',
  validate({ body: changePasswordSchema }),
  changePassword
);

export { userRouter };
