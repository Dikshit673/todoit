import { Router } from 'express';

import { validate } from '@/middlewares/validate.middleware.js';

import {
  forgotPassword,
  login,
  resetPassword,
  signup,
  verifyResetCode,
} from './auth.controller.js';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  verifyResetCodeSchema,
} from './auth.schema.js';

const authRouter = Router();

authRouter.post('/signup', validate({ body: signupSchema }), signup);
authRouter.post('/login', validate({ body: loginSchema }), login);
authRouter.post(
  '/forgot-password',
  validate({ body: forgotPasswordSchema }),
  forgotPassword
);
authRouter.post(
  '/verify-reset-code',
  validate({ body: verifyResetCodeSchema }),
  verifyResetCode
);
authRouter.post(
  '/reset-password',
  validate({ body: resetPasswordSchema }),
  resetPassword
);

export { authRouter };
