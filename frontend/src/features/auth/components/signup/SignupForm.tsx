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
import { signupSchema } from '../../model/schemas';
import { AuthCard } from '../shared/AuthCard';
import { FormErrorAlert } from '../shared/FormErrorAlert';
import { PasswordInput } from '../shared/PasswordInput';

const SignupForm = ({ className, ...props }: React.ComponentProps<'div'>) => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    validators: {
      onSubmit: signupSchema,
    },
    onSubmit: async ({ value }) => {
      setFormError(null);
      try {
        await signup({
          name: value.name,
          email: value.email,
          password: value.password,
        });
        toast.add({
          type: 'success',
          title: 'Account created successfully',
        });
        await navigate({ to: '/dashboard' });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to create account.';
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
      title='Create an account'
      description='Enter your information below to create your account'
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

          <form.Field name='name'>
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field className='gap-2' data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Full Name</FieldLabel>
                  <Input
                    id={field.name}
                    type='text'
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      setFormError(null);
                      field.handleChange(e.target.value);
                    }}
                    aria-invalid={isInvalid}
                    placeholder='John Doe'
                    autoComplete='name'
                    required
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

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
                  <FieldLabel htmlFor={field.name}>Password</FieldLabel>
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
                    autoComplete='new-password'
                    required
                  />
                  <FieldDescription>
                    Must be at least 8 characters long.
                  </FieldDescription>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name='confirmPassword'>
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field className='gap-2' data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Confirm Password</FieldLabel>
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
                    autoComplete='new-password'
                    required
                  />
                  <FieldDescription>
                    Please confirm your password.
                  </FieldDescription>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <Field className='gap-2'>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type='submit' disabled={isSubmitting}>
                  {isSubmitting ? 'Creating account...' : 'Sign up'}
                </Button>
              )}
            </form.Subscribe>
            <FieldDescription className='text-center'>
              Already have an account? <Link to='/login'>Login</Link>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </AuthCard>
  );
};

export default SignupForm;
