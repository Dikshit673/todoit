import { useForm } from '@tanstack/react-form';
import { Link, useNavigate } from '@tanstack/react-router';
import { cn } from 'cn';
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

import { DEMO_ACCOUNT } from '../utils/storage.util';
import { useAuth } from '../contexts/auth-context';
import { PasswordInput } from './ui/PasswordInput';

const formSchema = z.object({
  email: z.email('Enter a valid email address').nonempty('Email is required'),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters long' })
    .max(50, { message: 'Password exceeds 50 characters' }),
});

interface LoginFormProps extends React.ComponentProps<'div'> {
  redirectTo?: string;
}

const LoginForm = ({ className, redirectTo, ...props }: LoginFormProps) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      setFormError(null);
      try {
        await login({ email: value.email, password: value.password });
        toast.add({
          type: 'success',
          title: 'Signed in successfully',
        });
        await navigate({ to: redirectTo ?? '/dashboard' });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to log in.';
        setFormError(message);
        toast.add({
          type: 'error',
          title: message,
        });
      }
    },
  });

  const handleFillDemo = () => {
    setFormError(null);
    form.setFieldValue('email', DEMO_ACCOUNT.email);
    form.setFieldValue('password', DEMO_ACCOUNT.password);
  };

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card>
        <CardHeader className='text-center'>
          <CardTitle className='text-xl'>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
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

              <form.Field name='email'>
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field className='gap-2' data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                      <Input
                        id={field.name}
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
              </form.Field>

              <form.Field name='password'>
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field className='gap-2' data-invalid={isInvalid}>
                      <div className='flex items-center'>
                        <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                        <Link
                          to='/forgot-password'
                          className='text-muted-foreground hover:text-foreground ml-auto inline-block text-sm underline-offset-4 hover:underline'
                        >
                          Forgot your password?
                        </Link>
                      </div>
                      <PasswordInput
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => {
                          setFormError(null);
                          field.handleChange(e.target.value);
                        }}
                        aria-invalid={isInvalid}
                        placeholder='••••••••'
                        autoComplete='current-password'
                        required
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              <Field className='gap-2'>
                <form.Subscribe selector={(state) => state.isSubmitting}>
                  {(isSubmitting) => (
                    <Button type='submit' disabled={isSubmitting}>
                      {isSubmitting ? 'Signing in...' : 'Login'}
                    </Button>
                  )}
                </form.Subscribe>
                <Button
                  variant='outline'
                  type='button'
                  onClick={handleFillDemo}
                >
                  Fill demo account
                </Button>
                <FieldDescription className='text-center'>
                  Don&apos;t have an account? <Link to='/signup'>Sign up</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginForm;
