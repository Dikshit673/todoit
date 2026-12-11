import { z } from 'zod';

export const listIdParamSchema = z.object({
  listId: z.uuid('Invalid list ID'),
});

export const listNameBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'List name is required')
    .max(100, 'List name exceeds 100 characters'),
});

export type ListIdParam = z.infer<typeof listIdParamSchema>;
export type ListNameBody = z.infer<typeof listNameBodySchema>;
