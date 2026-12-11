import { z } from 'zod';

const passwordField = z
  .string()
  .trim()
  .min(8, 'Password must be at least 8 characters long')
  .max(50, 'Password exceeds 50 characters');

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters long')
    .max(100, 'Name exceeds 100 characters'),
  email: z.email('Enter a valid email address').trim().toLowerCase(),
  password: passwordField,
});

export const loginSchema = z.object({
  email: z.email('Enter a valid email address').trim().toLowerCase(),
  password: passwordField,
});

export const forgotPasswordSchema = z.object({
  email: z.email('Enter a valid email address').trim().toLowerCase(),
});

export const verifyResetCodeSchema = z.object({
  email: z.email('Enter a valid email address').trim().toLowerCase(),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});

export const resetPasswordSchema = z.object({
  email: z.email('Enter a valid email address').trim().toLowerCase(),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
  newPassword: passwordField,
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type VerifyResetCodeInput = z.infer<typeof verifyResetCodeSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
