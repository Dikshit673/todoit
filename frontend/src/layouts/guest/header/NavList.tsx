import { Link, type LinkProps } from '@tanstack/react-router';

import { cn } from '@/lib/utils';

type ListItem = {
  name: string;
  label: string;
  path: LinkProps['to'];
};

const navigationList = [
  {
    name: 'home',
    label: 'home',
    path: '/',
  },
  {
    name: 'about',
    label: 'about',
    path: '/',
  },
  {
    name: 'contact',
    label: 'contact',
    path: '/',
  },
  {
    name: 'pricing',
    label: 'pricing',
    path: '/',
  },
] satisfies ListItem[];

interface NavListProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  onNavigate?: () => void;
}

const NavList = ({
  orientation = 'horizontal',
  className,
  onNavigate,
}: NavListProps) => {
  return (
    <ul
      className={cn(
        'flex capitalize',
        orientation === 'horizontal'
          ? 'items-center gap-4'
          : 'flex-col gap-1',
        className
      )}
    >
      {navigationList.map(({ name, label, path }) => (
        <li key={name}>
          <Link
            to={path}
            onClick={onNavigate}
            className={cn(
              orientation === 'vertical' &&
                'hover:bg-accent hover:text-accent-foreground block rounded-md px-3 py-2 text-sm font-medium transition-colors'
            )}
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default NavList;
