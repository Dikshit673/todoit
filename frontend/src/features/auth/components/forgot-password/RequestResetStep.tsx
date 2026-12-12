import { useForm } from '@tanstack/react-form';
import { Link } from '@tanstack/react-router';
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

import { useRequestPasswordResetMutation } from '../../api/auth-queries';
import { requestResetSchema } from '../../model/schemas';
import { FormErrorAlert } from '../shared/FormErrorAlert';

interface RequestResetStepProps {
  onCodeSent: (email: string, code?: string) => void;
}

export function RequestResetStep({ onCodeSent }: RequestResetStepProps) {
  const [formError, setFormError] = useState<string | null>(null);

  const requestResetMutation = useRequestPasswordResetMutation();

  const form = useForm({
    defaultValues: { email: '' },
    validators: { onSubmit: requestResetSchema },
    onSubmit: async ({ value }) => {
      setFormError(null);
      try {
        const { code } = await requestResetMutation.mutateAsync(value.email);
        onCodeSent(value.email.trim(), code);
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

        <form.Field name='email'>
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
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <Field className='gap-2'>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button type='submit' disabled={isSubmitting}>
                {isSubmitting ? 'Sending code...' : 'Send reset code'}
              </Button>
            )}
          </form.Subscribe>
          <FieldDescription className='text-center'>
            Remembered your password? <Link to='/login'>Back to login</Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
