import { useLocation, useNavigate } from '@tanstack/react-router';
import {
  Check,
  ChevronRight,
  EllipsisVertical,
  Folder,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { useTodo } from '@/features/todo/contexts/todo-context';

export function NavUserLists() {
  const {
    lists,
    activeView,
    setActiveView,
    searchQuery,
    setSearchQuery,
    getListTaskCount,
    addList,
    renameList,
    deleteList,
  } = useTodo();
  const { isMobile, setOpenMobile } = useSidebar();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [listsOpen, setListsOpen] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addList(newListName);
    if (created) {
      setNewListName('');
      setIsCreating(false);
      if (isMobile) setOpenMobile(false);
      if (pathname !== '/dashboard') {
        void navigate({ to: '/dashboard' });
      }
    }
  };

  const handleRenameSubmit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    renameList(id, editingName);
    setEditingId(null);
    setEditingName('');
  };

  return (
    <Collapsible
      open={listsOpen}
      onOpenChange={setListsOpen}
      className='group/collapsible'
    >
      <SidebarGroup className='group-data-[collapsible=icon]:hidden'>
        <SidebarGroupLabel
          render={
            <CollapsibleTrigger className='hover:text-sidebar-foreground flex w-full items-center gap-1 pr-6 text-left transition-colors' />
          }
        >
          <ChevronRight className='size-3.5 shrink-0 transition-transform duration-150 group-data-open/collapsible:rotate-90' />
          <span>Lists</span>
        </SidebarGroupLabel>
        <SidebarGroupAction
          title='New list'
          aria-label='New list'
          onClick={() => {
            setListsOpen(true);
            setIsCreating(true);
            setEditingId(null);
          }}
        >
          <Plus />
        </SidebarGroupAction>

        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu>
              {lists.map((list) => {
                const count = getListTaskCount(list.id);
                const isActive =
                  pathname === '/dashboard' &&
                  !searchQuery.trim() &&
                  activeView.type === 'list' &&
                  activeView.id === list.id;

                if (editingId === list.id) {
                  return (
                    <SidebarMenuItem key={list.id}>
                      <form
                        onSubmit={(e) => handleRenameSubmit(e, list.id)}
                        className='flex items-center gap-1 px-1 py-1'
                      >
                        <Input
                          autoFocus
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              setEditingId(null);
                              setEditingName('');
                            }
                          }}
                          className='h-7 text-sm'
                          aria-label='Rename list'
                        />
                        <button
                          type='submit'
                          className='text-muted-foreground hover:text-foreground p-1'
                          aria-label='Save list name'
                        >
                          <Check className='size-3.5' />
                        </button>
                        <button
                          type='button'
                          onClick={() => {
                            setEditingId(null);
                            setEditingName('');
                          }}
                          className='text-muted-foreground hover:text-foreground p-1'
                          aria-label='Cancel rename'
                        >
                          <X className='size-3.5' />
                        </button>
                      </form>
                    </SidebarMenuItem>
                  );
                }

                return (
                  <SidebarMenuItem key={list.id}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={list.name}
                      className='pr-14'
                      onClick={() => {
                        setActiveView({ type: 'list', id: list.id });
                        if (searchQuery) setSearchQuery('');
                        if (isMobile) setOpenMobile(false);
                        if (pathname !== '/dashboard') {
                          void navigate({ to: '/dashboard' });
                        }
                      }}
                    >
                      <Folder />
                      <span>{list.name}</span>
                    </SidebarMenuButton>

                    {count > 0 && (
                      <SidebarMenuBadge className='right-6 tabular-nums'>
                        {count}
                      </SidebarMenuBadge>
                    )}

                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <SidebarMenuAction
                            showOnHover
                            className='transition-opacity duration-100'
                          >
                            <EllipsisVertical />
                            <span className='sr-only'>List options</span>
                          </SidebarMenuAction>
                        }
                      />
                      <DropdownMenuContent
                        className='w-36 rounded-lg'
                        side={isMobile ? 'bottom' : 'right'}
                        align='start'
                      >
                        <DropdownMenuItem
                          onClick={() => {
                            setEditingId(list.id);
                            setEditingName(list.name);
                            setIsCreating(false);
                          }}
                        >
                          <Pencil />
                          <span>Rename</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant='destructive'
                          onClick={() => deleteList(list.id)}
                        >
                          <Trash2 />
                          <span>Delete</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </SidebarMenuItem>
                );
              })}

              {isCreating && (
                <SidebarMenuItem>
                  <form
                    onSubmit={handleCreateSubmit}
                    className='flex items-center gap-1 px-1 py-1'
                  >
                    <Input
                      autoFocus
                      placeholder='New list name...'
                      value={newListName}
                      onChange={(e) => setNewListName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          setIsCreating(false);
                          setNewListName('');
                        }
                      }}
                      className='h-7 text-sm'
                    />
                    <button
                      type='submit'
                      className='text-muted-foreground hover:text-foreground p-1'
                      aria-label='Create list'
                    >
                      <Check className='size-3.5' />
                    </button>
                    <button
                      type='button'
                      onClick={() => {
                        setIsCreating(false);
                        setNewListName('');
                      }}
                      className='text-muted-foreground hover:text-foreground p-1'
                      aria-label='Cancel new list'
                    >
                      <X className='size-3.5' />
                    </button>
                  </form>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}
