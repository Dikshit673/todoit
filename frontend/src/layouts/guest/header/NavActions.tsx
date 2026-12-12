import { Link, useNavigate } from '@tanstack/react-router';

import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { useAuth } from '@/features/auth/contexts/auth-context';
import { cn } from '@/lib/utils';

interface NavActionsProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  onNavigate?: () => void;
}

const NavActions = ({
  orientation = 'horizontal',
  className,
  onNavigate,
}: NavActionsProps) => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    onNavigate?.();
    toast.add({
      type: 'success',
      title: 'Signed out',
    });
    await navigate({ to: '/login' });
  };

  const containerClass = cn(
    'flex gap-2',
    orientation === 'horizontal' ? 'items-center' : 'flex-col',
    className
  );
  const buttonClass = orientation === 'vertical' ? 'w-full' : undefined;

  if (isAuthenticated && user) {
    return (
      <div className={containerClass}>
        <Button
          variant='ghost'
          size='sm'
          className={buttonClass}
          onClick={onNavigate}
          render={<Link to='/dashboard' />}
        >
          Dashboard
        </Button>
        <Button
          variant='outline'
          size='sm'
          className={buttonClass}
          onClick={handleLogout}
        >
          Log out
        </Button>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <Button
        variant='outline'
        size='sm'
        className={buttonClass}
        onClick={onNavigate}
        render={<Link to='/login' />}
      >
        Login
      </Button>
      <Button
        variant='default'
        size='sm'
        className={buttonClass}
        onClick={onNavigate}
        render={<Link to='/signup' />}
      >
        Sign up
      </Button>
    </div>
  );
};

export default NavActions;
