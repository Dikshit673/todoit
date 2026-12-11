import { Link, type LinkProps } from '@tanstack/react-router';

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

const NavList = () => {
  return (
    <ul className='flex items-center gap-4 capitalize'>
      {navigationList.map(({ name, label, path }) => {
        return (
          <li key={name}>
            <Link to={path}>{label}</Link>
          </li>
        );
      })}
      <li></li>
    </ul>
  );
};

export default NavList;
