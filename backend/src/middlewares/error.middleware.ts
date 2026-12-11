import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z, ZodError } from 'zod';

import { env } from '@/config/env.js';
import { Prisma } from '@/generated/prisma/client.js';
import { ApiError } from '@/utils/api-error.js';
import type { ApiErrorResponse } from '@/utils/api-response.js';

export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found.`));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ApiError) {
    const body: ApiErrorResponse = {
      success: false,
      message: err.message,
      error: {
        code: err.code,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
    };
    res.status(err.statusCode).json(body);
    return;
  }

  if (err instanceof ZodError) {
    const body: ApiErrorResponse = {
      success: false,
      message: 'Validation failed.',
      error: {
        code: 'VALIDATION_ERROR',
        details: z.flattenError(err),
      },
    };
    res.status(400).json(body);
    return;
  }

  if (
    err instanceof jwt.JsonWebTokenError ||
    err instanceof jwt.TokenExpiredError
  ) {
    const body: ApiErrorResponse = {
      success: false,
      message: 'Invalid or expired authentication token.',
      error: {
        code: 'UNAUTHORIZED',
      },
    };
    res.status(401).json(body);
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const body: ApiErrorResponse = {
        success: false,
        message: 'A record with this value already exists.',
        error: {
          code: 'CONFLICT',
        },
      };
      res.status(409).json(body);
      return;
    }

    if (err.code === 'P2025') {
      const body: ApiErrorResponse = {
        success: false,
        message: 'Requested record was not found.',
        error: {
          code: 'NOT_FOUND',
        },
      };
      res.status(404).json(body);
      return;
    }

    if (err.code === 'P2003') {
      const body: ApiErrorResponse = {
        success: false,
        message: 'Invalid reference to a related resource.',
        error: {
          code: 'BAD_REQUEST',
        },
      };
      res.status(400).json(body);
      return;
    }
  }

  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: number }).status === 400
  ) {
    const body: ApiErrorResponse = {
      success: false,
      message: 'Malformed JSON request body.',
      error: {
        code: 'BAD_REQUEST',
      },
    };
    res.status(400).json(body);
    return;
  }

  console.error('Unhandled error:', err);

  const message =
    env.NODE_ENV === 'production'
      ? 'Internal server error.'
      : err instanceof Error
        ? err.message
        : 'Internal server error.';

  const body: ApiErrorResponse = {
    success: false,
    message,
    error: {
      code: 'INTERNAL_ERROR',
    },
  };
  res.status(500).json(body);
}
