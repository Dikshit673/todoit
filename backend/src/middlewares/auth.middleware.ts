import type { NextFunction, Request, Response } from 'express';

import { prisma } from '@/config/prisma.js';
import { ApiError } from '@/utils/api-error.js';
import { verifyAccessToken } from '@/utils/jwt.js';

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Missing or invalid authorization header.');
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    throw ApiError.unauthorized('Authentication token is required.');
  }

  const payload = verifyAccessToken(token);

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true },
  });

  if (!user) {
    throw ApiError.unauthorized('User session is no longer valid.');
  }

  req.user = user;
  next();
}
