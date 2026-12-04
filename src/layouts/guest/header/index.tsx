import BrandName from './BrandName';
import NavActions from './NavActions';
import NavList from './NavList';

const Header = () => {
  return (
    <header className='border-border bg-card rounded-md border px-4 py-1'>
      <div className='flex items-center justify-between gap-4'>
        <BrandName />
        <NavList />
        <NavActions />
      </div>
    </header>
  );
};

export default Header;
