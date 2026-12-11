import type { NextFunction, Request, Response } from 'express';
import { z,type ZodType } from 'zod';

import { ApiError } from '@/utils/api-error.js';

export interface ValidationSchemas<
  TBody extends ZodType = ZodType,
  TQuery extends ZodType = ZodType,
  TParams extends ZodType = ZodType,
> {
  body?: TBody;
  query?: TQuery;
  params?: TParams;
}

export function validate<
  TBody extends ZodType = ZodType,
  TQuery extends ZodType = ZodType,
  TParams extends ZodType = ZodType,
>(schemas: ValidationSchemas<TBody, TQuery, TParams>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const validated: NonNullable<Request['validated']> = {};

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        next(
          ApiError.validation(
            'Invalid route parameters.',
            z.flattenError(result.error)
          )
        );
        return;
      }
      validated.params = result.data;
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        next(
          ApiError.validation(
            'Invalid query parameters.',
            z.flattenError(result.error)
          )
        );
        return;
      }
      validated.query = result.data;
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        next(
          ApiError.validation(
            'Validation failed.',
            z.flattenError(result.error)
          )
        );
        return;
      }
      req.body = result.data;
      validated.body = result.data;
    }

    req.validated = validated;
    next();
  };
}
