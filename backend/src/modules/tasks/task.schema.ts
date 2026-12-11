import { z } from 'zod';

export const taskStatusSchema = z.enum(['todo', 'in_progress', 'done']);
export const repeatFrequencySchema = z.enum([
  'none',
  'daily',
  'weekly',
  'monthly',
]);
export const taskSortBySchema = z.enum(['created', 'dueDate', 'important']);

const booleanQuerySchema = z.enum(['true', 'false']).transform((v) => v === 'true');

const nullableDueDateSchema = z
  .union([
    z.iso.datetime({ offset: true }),
    z.iso.datetime(),
    z.iso.date(),
    z.null(),
  ])
  .optional();

export const taskIdParamSchema = z.object({
  taskId: z.uuid('Invalid task ID'),
});

export const stepParamsSchema = z.object({
  taskId: z.uuid('Invalid task ID'),
  stepId: z.uuid('Invalid step ID'),
});

export const taskQuerySchema = z.object({
  listId: z.union([z.uuid('Invalid list ID'), z.literal('null')]).optional(),
  status: taskStatusSchema.optional(),
  completed: booleanQuerySchema.optional(),
  isImportant: booleanQuerySchema.optional(),
  isToday: booleanQuerySchema.optional(),
  search: z.string().trim().max(200).optional(),
  sortBy: taskSortBySchema.optional(),
});

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Task title is required')
    .max(200, 'Task title exceeds 200 characters'),
  completed: z.boolean().optional(),
  status: taskStatusSchema.optional(),
  isImportant: z.boolean().optional(),
  isToday: z.boolean().optional(),
  listId: z.uuid('Invalid list ID').nullable().optional(),
  dueDate: nullableDueDateSchema,
  repeat: repeatFrequencySchema.optional(),
  note: z.string().max(5000, 'Note exceeds 5000 characters').optional(),
});

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Task title is required')
      .max(200, 'Task title exceeds 200 characters')
      .optional(),
    completed: z.boolean().optional(),
    status: taskStatusSchema.optional(),
    isImportant: z.boolean().optional(),
    isToday: z.boolean().optional(),
    listId: z.uuid('Invalid list ID').nullable().optional(),
    dueDate: nullableDueDateSchema,
    repeat: repeatFrequencySchema.optional(),
    note: z.string().max(5000, 'Note exceeds 5000 characters').optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const createStepSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Step title is required')
    .max(200, 'Step title exceeds 200 characters'),
});

export const updateStepSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Step title is required')
      .max(200, 'Step title exceeds 200 characters')
      .optional(),
    completed: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type TaskIdParam = z.infer<typeof taskIdParamSchema>;
export type StepParams = z.infer<typeof stepParamsSchema>;
export type TaskQuery = z.infer<typeof taskQuerySchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type CreateStepInput = z.infer<typeof createStepSchema>;
export type UpdateStepInput = z.infer<typeof updateStepSchema>;
