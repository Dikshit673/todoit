import { z } from 'zod';

export const emailSchema = z
  .email('Enter a valid email address')
  .trim()
  .nonempty('Email is required');

export const passwordSchema = z
  .string()
  .trim()
  .min(8, { message: 'Password must be at least 8 characters long' })
  .max(50, { message: 'Password exceeds 50 characters' });

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters long' })
    .max(50, { message: 'Password exceeds 50 characters' }),
});

export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { message: 'Name must be at least 2 characters long' }),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Password and Confirm Password do not match',
    path: ['confirmPassword'],
  });

export const requestResetSchema = z.object({
  email: emailSchema,
});

export const verifyResetCodeSchema = z.object({
  code: z.string().trim().min(6, 'Enter the 6-digit verification code'),
});

export const resetPasswordSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Password and Confirm Password do not match',
    path: ['confirmPassword'],
  });
