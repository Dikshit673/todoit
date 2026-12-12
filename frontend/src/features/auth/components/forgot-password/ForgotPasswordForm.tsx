import { useState } from 'react';

import { AuthCard } from '../shared/AuthCard';
import { RequestResetStep } from './RequestResetStep';
import { ResetDoneStep } from './ResetDoneStep';
import { ResetPasswordStep } from './ResetPasswordStep';
import { VerifyCodeStep } from './VerifyCodeStep';

type ResetStep = 'request' | 'verify' | 'reset' | 'done';

const STEP_DESCRIPTIONS: Record<ResetStep, (email: string) => string> = {
  request: () => 'Enter your account email to generate a verification code',
  verify: (email) => `Enter the 6-digit verification code for ${email}`,
  reset: (email) => `Create a new password for ${email}`,
  done: () => 'Your password has been reset. You can now sign in.',
};

const ForgotPasswordForm = ({
  className,
  ...props
}: React.ComponentProps<'div'>) => {
  const [step, setStep] = useState<ResetStep>('request');
  const [resetEmail, setResetEmail] = useState('');
  const [issuedCode, setIssuedCode] = useState<string | undefined>(undefined);
  const [verifiedCode, setVerifiedCode] = useState('');

  const handleRestart = () => {
    setStep('request');
    setResetEmail('');
    setIssuedCode(undefined);
    setVerifiedCode('');
  };

  return (
    <AuthCard
      title={step === 'done' ? 'Password updated' : 'Reset your password'}
      description={STEP_DESCRIPTIONS[step](resetEmail)}
      className={className}
      {...props}
    >
      {step === 'request' && (
        <RequestResetStep
          onCodeSent={(email, code) => {
            setResetEmail(email);
            setIssuedCode(code);
            setStep('verify');
          }}
        />
      )}

      {step === 'verify' && (
        <VerifyCodeStep
          email={resetEmail}
          issuedCode={issuedCode}
          onVerified={(code) => {
            setVerifiedCode(code);
            setStep('reset');
          }}
          onRestart={handleRestart}
        />
      )}

      {step === 'reset' && (
        <ResetPasswordStep
          resetEmail={resetEmail}
          resetCode={verifiedCode}
          onSuccess={() => setStep('done')}
          onRestart={handleRestart}
        />
      )}

      {step === 'done' && <ResetDoneStep />}
    </AuthCard>
  );
};

export default ForgotPasswordForm;
