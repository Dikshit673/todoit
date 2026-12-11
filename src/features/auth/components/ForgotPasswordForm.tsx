import { useForm } from '@tanstack/react-form';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';

import { requestPasswordReset, resetPassword } from '../utils/account.util';
import { PasswordInput } from './ui/PasswordInput';

const requestSchema = z.object({
  email: z.email('Enter a valid email address').trim().nonempty('Email is required'),
});

const verifySchema = z.object({
  code: z.string().trim().min(6, 'Enter the 6-digit verification code'),
});

const resetSchema = z
  .object({
    newPassword: z
      .string()
      .trim()
      .min(8, { message: 'Password must be at least 8 characters long' })
      .max(50, { message: 'Password exceeds 50 characters' }),
    confirmPassword: z
      .string()
      .trim()
      .min(8, { message: 'Password must be at least 8 characters long' })
      .max(50, { message: 'Password exceeds 50 characters' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Password and Confirm Password do not match',
    path: ['confirmPassword'],
  });

type ResetStep = 'request' | 'verify' | 'reset' | 'done';

const ForgotPasswordForm = ({
  className,
  ...props
}: React.ComponentProps<'div'>) => {
  const [step, setStep] = useState<ResetStep>('request');
  const [resetEmail, setResetEmail] = useState('');
  const [issuedCode, setIssuedCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const requestForm = useForm({
    defaultValues: { email: '' },
    validators: { onSubmit: requestSchema },
    onSubmit: async ({ value }) => {
      setFormError(null);
      try {
        const { code } = await requestPasswordReset(value.email);
        setResetEmail(value.email.trim());
        setIssuedCode(code);
        setStep('verify');
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to send reset code.';
        setFormError(message);
        toast.add({ type: 'error', title: message });
      }
    },
  });

  const verifyForm = useForm({
    defaultValues: { code: '' },
    validators: { onSubmit: verifySchema },
    onSubmit: async ({ value }) => {
      setFormError(null);
      if (value.code.trim() !== issuedCode) {
        setFormError('Verification code does not match the code above.');
        return;
      }
      setStep('reset');
    },
  });

  const resetForm = useForm({
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
    validators: { onSubmit: resetSchema },
    onSubmit: async ({ value }) => {
      setFormError(null);
      try {
        await resetPassword({
          email: resetEmail,
          newPassword: value.newPassword,
        });
        toast.add({
          type: 'success',
          title: 'Password updated successfully',
        });
        setStep('done');
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to reset password.';
        setFormError(message);
        toast.add({ type: 'error', title: message });
      }
    },
  });

  const handleRestart = () => {
    setStep('request');
    setFormError(null);
    verifyForm.reset();
    resetForm.reset();
  };

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card>
        <CardHeader className='text-center'>
          <CardTitle className='text-xl'>
            {step === 'done' ? 'Password updated' : 'Reset your password'}
          </CardTitle>
          <CardDescription>
            {step === 'request' &&
              'Enter your account email to generate a verification code'}
            {step === 'verify' &&
              `Enter the 6-digit verification code for ${resetEmail}`}
            {step === 'reset' &&
              `Create a new password for ${resetEmail}`}
            {step === 'done' &&
              'Your password has been reset. You can now sign in.'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {step === 'request' && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                requestForm.handleSubmit();
              }}
            >
              <FieldGroup>
                {formError && (
                  <div
                    role='alert'
                    className='border-destructive/30 bg-destructive/10 text-destructive rounded-lg border px-3 py-2 text-sm'
                  >
                    {formError}
                  </div>
                )}

                <requestForm.Field name='email'>
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field className='gap-2' data-invalid={isInvalid}>
                        <FieldLabel htmlFor='reset-email'>Email</FieldLabel>
                        <Input
                          id='reset-email'
                          type='email'
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => {
                            setFormError(null);
                            field.handleChange(e.target.value);
                          }}
                          aria-invalid={isInvalid}
                          placeholder='john_doe@example.com'
                          autoComplete='email'
                          required
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                </requestForm.Field>

                <Field className='gap-2'>
                  <requestForm.Subscribe
                    selector={(state) => state.isSubmitting}
                  >
                    {(isSubmitting) => (
                      <Button type='submit' disabled={isSubmitting}>
                        {isSubmitting ? 'Sending code...' : 'Send reset code'}
                      </Button>
                    )}
                  </requestForm.Subscribe>
                  <FieldDescription className='text-center'>
                    Remembered your password?{' '}
                    <Link to='/login'>Back to login</Link>
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </form>
          )}

          {step === 'verify' && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                verifyForm.handleSubmit();
              }}
            >
              <FieldGroup>
                <div className='bg-muted rounded-lg border px-3 py-2 text-xs'>
                  Demo reset code:{' '}
                  <span className='font-mono font-semibold'>{issuedCode}</span>
                </div>

                {formError && (
                  <div
                    role='alert'
                    className='border-destructive/30 bg-destructive/10 text-destructive rounded-lg border px-3 py-2 text-sm'
                  >
                    {formError}
                  </div>
                )}

                <verifyForm.Field name='code'>
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field className='gap-2' data-invalid={isInvalid}>
                        <FieldLabel htmlFor='reset-code'>
                          Verification Code
                        </FieldLabel>
                        <Input
                          id='reset-code'
                          inputMode='numeric'
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => {
                            setFormError(null);
                            field.handleChange(e.target.value);
                          }}
                          aria-invalid={isInvalid}
                          placeholder='6-digit code'
                          required
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                </verifyForm.Field>

                <Field className='gap-2'>
                  <verifyForm.Subscribe
                    selector={(state) => state.isSubmitting}
                  >
                    {(isSubmitting) => (
                      <Button type='submit' disabled={isSubmitting}>
                        {isSubmitting ? 'Verifying...' : 'Verify code'}
                      </Button>
                    )}
                  </verifyForm.Subscribe>
                  <Button
                    type='button'
                    variant='ghost'
                    onClick={handleRestart}
                  >
                    Use another email
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          )}

          {step === 'reset' && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                resetForm.handleSubmit();
              }}
            >
              <FieldGroup>
                {formError && (
                  <div
                    role='alert'
                    className='border-destructive/30 bg-destructive/10 text-destructive rounded-lg border px-3 py-2 text-sm'
                  >
                    {formError}
                  </div>
                )}

                <resetForm.Field name='newPassword'>
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field className='gap-2' data-invalid={isInvalid}>
                        <FieldLabel htmlFor='reset-new-password'>
                          New Password
                        </FieldLabel>
                        <PasswordInput
                          id='reset-new-password'
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => {
                            setFormError(null);
                            field.handleChange(e.target.value);
                          }}
                          aria-invalid={isInvalid}
                          placeholder='••••••••'
                          autoComplete='new-password'
                          required
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                </resetForm.Field>

                <resetForm.Field name='confirmPassword'>
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field className='gap-2' data-invalid={isInvalid}>
                        <FieldLabel htmlFor='reset-confirm-password'>
                          Confirm Password
                        </FieldLabel>
                        <PasswordInput
                          id='reset-confirm-password'
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => {
                            setFormError(null);
                            field.handleChange(e.target.value);
                          }}
                          aria-invalid={isInvalid}
                          placeholder='••••••••'
                          autoComplete='new-password'
                          required
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                </resetForm.Field>

                <Field className='gap-2'>
                  <resetForm.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                      <Button type='submit' disabled={isSubmitting}>
                        {isSubmitting ? 'Resetting...' : 'Reset password'}
                      </Button>
                    )}
                  </resetForm.Subscribe>
                  <Button
                    type='button'
                    variant='ghost'
                    onClick={handleRestart}
                  >
                    Use another email
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          )}

          {step === 'done' && (
            <div className='flex flex-col items-center gap-4 py-2 text-center'>
              <CheckCircle2 className='text-primary size-10' />
              <Button render={<Link to='/login' />} className='w-full'>
                Back to login
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgotPasswordForm;
