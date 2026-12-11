import { Link, useNavigate } from '@tanstack/react-router';

import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { useAuth } from '@/features/auth/contexts/auth-context';

const NavActions = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.add({
      type: 'success',
      title: 'Signed out',
    });
    await navigate({ to: '/login' });
  };

  if (isAuthenticated && user) {
    return (
      <div className='flex items-center gap-2'>
        <Button variant='ghost' size='sm' render={<Link to='/dashboard' />}>
          Dashboard
        </Button>
        <Button variant='outline' size='sm' onClick={handleLogout}>
          Log out
        </Button>
      </div>
    );
  }

  return (
    <div className='flex items-center gap-2'>
      <Button variant={'outline'} size='sm' render={<Link to='/login' />}>
        Login
      </Button>
      <Button variant={'default'} size='sm' render={<Link to='/signup' />}>
        Sign up
      </Button>
    </div>
  );
};

export default NavActions;
