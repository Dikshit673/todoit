import { useForm } from '@tanstack/react-form';
import { Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';

import { useAuth } from '../../contexts/auth-context';
import { loginSchema } from '../../model/schemas';
import { AuthCard } from '../shared/AuthCard';
import { FormErrorAlert } from '../shared/FormErrorAlert';
import { PasswordInput } from '../shared/PasswordInput';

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
      onSubmit: loginSchema,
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

  return (
    <AuthCard
      title='Login to your account'
      description='Enter your email below to login to your account'
      className={className}
      {...props}
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <FieldGroup>
          <FormErrorAlert message={formError} />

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
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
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
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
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
            <FieldDescription className='text-center'>
              Don&apos;t have an account? <Link to='/signup'>Sign up</Link>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </AuthCard>
  );
};

export default LoginForm;
