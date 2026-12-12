import { useForm } from '@tanstack/react-form';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';

import { useVerifyResetCodeMutation } from '../../api/auth-queries';
import { verifyResetCodeSchema } from '../../model/schemas';
import { FormErrorAlert } from '../shared/FormErrorAlert';

interface VerifyCodeStepProps {
  email: string;
  issuedCode?: string;
  onVerified: (code: string) => void;
  onRestart: () => void;
}

export function VerifyCodeStep({
  email,
  issuedCode,
  onVerified,
  onRestart,
}: VerifyCodeStepProps) {
  const [formError, setFormError] = useState<string | null>(null);

  const verifyCodeMutation = useVerifyResetCodeMutation();

  const form = useForm({
    defaultValues: { code: '' },
    validators: { onSubmit: verifyResetCodeSchema },
    onSubmit: async ({ value }) => {
      setFormError(null);
      try {
        const code = value.code.trim();
        await verifyCodeMutation.mutateAsync({ email, code });
        onVerified(code);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Invalid or expired verification code.';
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
        {issuedCode && (
          <div className='bg-muted rounded-lg border px-3 py-2 text-xs'>
            Reset code:{' '}
            <span className='font-mono font-semibold'>{issuedCode}</span>
          </div>
        )}

        <FormErrorAlert message={formError} />

        <form.Field name='code'>
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field className='gap-2' data-invalid={isInvalid}>
                <FieldLabel htmlFor='reset-code'>Verification Code</FieldLabel>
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
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <Field className='gap-2'>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button type='submit' disabled={isSubmitting}>
                {isSubmitting ? 'Verifying...' : 'Verify code'}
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
