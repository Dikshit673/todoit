import { useLocation, useNavigate } from '@tanstack/react-router';

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { useTodo } from '@/features/todo/contexts/todo-context';
import { SYSTEM_FOLDERS } from '@/features/todo/system-folders';

export function NavSystemFolders() {
  const {
    activeView,
    setActiveView,
    searchQuery,
    setSearchQuery,
    getSystemFolderCount,
  } = useTodo();
  const { isMobile, setOpenMobile } = useSidebar();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {SYSTEM_FOLDERS.map((folder) => {
            const count = getSystemFolderCount(folder.id);
            const isActive =
              pathname === '/dashboard' &&
              !searchQuery.trim() &&
              activeView.type === 'system' &&
              activeView.id === folder.id;

            return (
              <SidebarMenuItem key={folder.id}>
                <SidebarMenuButton
                  isActive={isActive}
                  tooltip={folder.label}
                  onClick={() => {
                    setActiveView({ type: 'system', id: folder.id });
                    if (searchQuery) setSearchQuery('');
                    if (isMobile) setOpenMobile(false);
                    if (pathname !== '/dashboard') {
                      void navigate({ to: '/dashboard' });
                    }
                  }}
                >
                  <folder.icon />
                  <span>{folder.label}</span>
                </SidebarMenuButton>
                {count > 0 && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
