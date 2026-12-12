import { Link } from '@tanstack/react-router';
import { CheckCircle2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

export function ResetDoneStep() {
  return (
    <div className='flex flex-col items-center gap-4 py-2 text-center'>
      <CheckCircle2 className='text-primary size-10' />
      <Button render={<Link to='/login' />} className='w-full'>
        Back to login
      </Button>
    </div>
  );
}
