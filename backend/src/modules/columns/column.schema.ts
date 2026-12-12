import { z } from 'zod';

export const columnIdParamSchema = z.object({
  columnId: z.uuid('Invalid column ID'),
});

export const createColumnSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Category title is required')
    .max(50, 'Category title exceeds 50 characters'),
  accentClass: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .optional(),
});

export const updateColumnSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Category title is required')
      .max(50, 'Category title exceeds 50 characters')
      .optional(),
    accentClass: z
      .string()
      .trim()
      .min(1)
      .max(50)
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type ColumnIdParam = z.infer<typeof columnIdParamSchema>;
export type CreateColumnInput = z.infer<typeof createColumnSchema>;
export type UpdateColumnInput = z.infer<typeof updateColumnSchema>;
