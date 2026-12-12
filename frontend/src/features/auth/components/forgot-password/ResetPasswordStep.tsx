import { useForm } from '@tanstack/react-form';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { toast } from '@/components/ui/toast';

import { useResetPasswordMutation } from '../../api/auth-queries';
import { resetPasswordSchema } from '../../model/schemas';
import { FormErrorAlert } from '../shared/FormErrorAlert';
import { PasswordInput } from '../shared/PasswordInput';

interface ResetPasswordStepProps {
  resetEmail: string;
  resetCode: string;
  onSuccess: () => void;
  onRestart: () => void;
}

export function ResetPasswordStep({
  resetEmail,
  resetCode,
  onSuccess,
  onRestart,
}: ResetPasswordStepProps) {
  const [formError, setFormError] = useState<string | null>(null);

  const resetPasswordMutation = useResetPasswordMutation();

  const form = useForm({
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
    validators: { onSubmit: resetPasswordSchema },
    onSubmit: async ({ value }) => {
      setFormError(null);
      try {
        await resetPasswordMutation.mutateAsync({
          email: resetEmail,
          code: resetCode,
          newPassword: value.newPassword,
        });
        toast.add({
          type: 'success',
          title: 'Password updated successfully',
        });
        onSuccess();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to reset password.';
        setFormError(message);
        toast.add({ type: 'error', title: message });
      }
    },
  });

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <FieldGroup>
        <FormErrorAlert message={formError} />

        <form.Field name='newPassword'>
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
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <Field className='gap-2'>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button type='submit' disabled={isSubmitting}>
                {isSubmitting ? 'Resetting...' : 'Reset password'}
              </Button>
            )}
          </form.Subscribe>
          <Button type='button' variant='ghost' onClick={onRestart}>
            Use another email
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
