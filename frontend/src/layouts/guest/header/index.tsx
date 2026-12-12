import { MenuIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

import BrandName from './BrandName';
import NavActions from './NavActions';
import NavList from './NavList';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className='border-border bg-card rounded-md border px-4 py-1'>
      <div className='flex items-center justify-between gap-4'>
        <BrandName />
        <NavList className='hidden lg:flex' />
        <NavActions className='hidden lg:flex' />

        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger
            render={
              <Button
                variant='ghost'
                size='icon-sm'
                className='lg:hidden'
                aria-label='Open menu'
              />
            }
          >
            <MenuIcon />
          </SheetTrigger>
          <SheetContent
            side='right'
            className='flex flex-col data-[side=right]:w-64 data-[side=right]:max-w-[80vw] data-[side=right]:sm:max-w-64'
          >
            <SheetHeader className='border-b'>
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            <nav className='flex-1 px-2'>
              <NavList
                orientation='vertical'
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </nav>
            <SheetFooter className='border-t'>
              <NavActions
                orientation='vertical'
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default Header;
