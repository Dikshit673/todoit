import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { Search, X } from 'lucide-react';
import type * as React from 'react';

import { AppBrandIcon } from '@/assets/icons';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { useTodo } from '@/features/todo/contexts/todo-context';

import { NavSystemFolders } from './NavSystemFolders';
import { NavUser } from './NavUser';
import { NavUserLists } from './NavUserLists';

const UserSidebar = ({ ...props }: React.ComponentProps<typeof Sidebar>) => {
  const { user, searchQuery, setSearchQuery, setActiveView } = useTodo();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <Sidebar collapsible='icon' variant='sidebar' {...props}>
      <SidebarHeader className='has-data-open:py-0'>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size='md'
              tooltip='To Do'
              render={
                <Link
                  to='/dashboard'
                  onClick={() => {
                    setActiveView({ type: 'system', id: 'home' });
                    if (searchQuery) setSearchQuery('');
                  }}
                >
                  <div className='flex size-8 shrink-0 items-center justify-center rounded-lg'>
                    <AppBrandIcon className='mx-auto size-6' />
                  </div>
                  <span className='text-base font-semibold tracking-tight'>
                    To Do
                  </span>
                </Link>
              }
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarSeparator className={'mx-0'} />

      <SidebarContent className='grid grid-cols-1 grid-rows-[auto_minmax(0,1fr)] py-2'>
        <div className='p-2 group-data-[collapsible=icon]:hidden'>
          <InputGroup className='bg-background'>
            <InputGroupAddon align='inline-start'>
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              placeholder='Search'
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value && pathname !== '/dashboard') {
                  void navigate({ to: '/dashboard' });
                }
              }}
              aria-label='Search tasks'
            />
            {searchQuery && (
              <InputGroupAddon align='inline-end'>
                <InputGroupButton
                  size='icon-xs'
                  aria-label='Clear search'
                  onClick={() => setSearchQuery('')}
                >
                  <X />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
        </div>
        <ScrollArea
          direction='y'
          thumb='primary'
          track='transparent'
          className='h-full'
        >
          <div className='flex flex-col'>
            <NavSystemFolders />
            <SidebarSeparator className={'mx-0'} />
            <NavUserLists />
          </div>
        </ScrollArea>
      </SidebarContent>

      <SidebarSeparator className={'mx-0'} />

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
};

export default UserSidebar;
