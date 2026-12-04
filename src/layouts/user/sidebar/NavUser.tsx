import { useNavigate } from '@tanstack/react-router';
import {
  Check,
  EllipsisVertical,
  LogOut,
  Moon,
  Palette,
  Settings,
  Sun,
  UserCircle,
  Waves,
} from 'lucide-react';
import type * as React from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { toast } from '@/components/ui/toast';
import { useAuth } from '@/features/auth/contexts/auth-context';
import type { Theme } from '@/features/theme';
import { THEMES, useTheme } from '@/features/theme';
import type { UserProfile } from '@/features/todo/todo.type';

/** Map theme id → human label + icon */
const THEME_META: Record<Theme, { label: string; icon: React.ReactNode }> = {
  light: { label: 'Light', icon: <Sun className='size-4' /> },
  dark: { label: 'Dark', icon: <Moon className='size-4' /> },
  rose: { label: 'Rose', icon: <Palette className='size-4' /> },
  ocean: { label: 'Ocean', icon: <Waves className='size-4' /> },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function NavUser({ user }: { user: UserProfile }) {
  const { isMobile, setOpenMobile } = useSidebar();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme, isDark } = useTheme();

  const initials = getInitials(user.name);

  const handleOpenAccount = () => {
    if (isMobile) setOpenMobile(false);
    void navigate({ to: '/account' });
  };

  const handleLogout = async () => {
    if (isMobile) setOpenMobile(false);
    await logout();
    toast.add({
      type: 'success',
      title: 'Signed out',
    });
    await navigate({ to: '/login' });
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size='lg'
                className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
              >
                <Avatar className='size-8 rounded-lg'>
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className='rounded-lg'>
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className='grid flex-1 text-left text-sm leading-tight'>
                  <span className='truncate font-medium'>{user.name}</span>
                  <span className='text-muted-foreground truncate text-xs'>
                    {user.email}
                  </span>
                </div>
                <EllipsisVertical className='ml-auto size-4' />
              </SidebarMenuButton>
            }
          />
          <DropdownMenuContent
            className='min-w-56 rounded-lg'
            side={isMobile ? 'bottom' : 'right'}
            align='end'
            sideOffset={12}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className='p-0 font-normal'>
                <div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
                  <Avatar className='size-8 rounded-lg'>
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className='rounded-lg'>
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className='grid flex-1 text-left text-sm leading-tight'>
                    <span className='truncate font-medium'>{user.name}</span>
                    <span className='text-muted-foreground truncate text-xs'>
                      {user.email}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={handleOpenAccount}>
                <UserCircle />
                <span>Account</span>
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  {isDark ? <Moon /> : <Sun />}
                  <span>Theme</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent sideOffset={8}>
                  {THEMES.map((t) => (
                    <DropdownMenuItem key={t} onClick={() => setTheme(t)}>
                      {THEME_META[t].icon}
                      <span>{THEME_META[t].label}</span>
                      {theme === t && <Check className='ml-auto size-4' />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuItem onClick={handleOpenAccount}>
                <Settings />
                <span>Settings</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant='destructive' onClick={handleLogout}>
                <LogOut />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
