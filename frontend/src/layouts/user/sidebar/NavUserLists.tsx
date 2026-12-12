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
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSelectList = (id: string) => {
    setActiveView({ type: 'list', id });
    if (searchQuery) setSearchQuery('');
    if (isMobile) setOpenMobile(false);
    if (pathname !== '/dashboard') {
      void navigate({ to: '/dashboard' });
    }
  };

  const handleCreateSubmit = (name: string) => {
    const created = addList(name);
    if (created) {
      setIsCreating(false);
      if (isMobile) setOpenMobile(false);
      if (pathname !== '/dashboard') {
        void navigate({ to: '/dashboard' });
      }
    }
  };

  const handleRenameSubmit = (id: string, name: string) => {
    renameList(id, name);
    setEditingId(null);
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
                const isActive =
                  pathname === '/dashboard' &&
                  !searchQuery.trim() &&
                  activeView.type === 'list' &&
                  activeView.id === list.id;

                return (
                  <NavUserListItem
                    key={list.id}
                    name={list.name}
                    count={getListTaskCount(list.id)}
                    isActive={isActive}
                    isEditing={editingId === list.id}
                    isMobile={isMobile}
                    onSelect={() => handleSelectList(list.id)}
                    onStartRename={() => {
                      setEditingId(list.id);
                      setIsCreating(false);
                    }}
                    onSaveRename={(newName) =>
                      handleRenameSubmit(list.id, newName)
                    }
                    onCancelRename={() => setEditingId(null)}
                    onDelete={() => deleteList(list.id)}
                  />
                );
              })}

              {isCreating && (
                <NavUserListForm
                  placeholder='New list name...'
                  inputAriaLabel='New list name'
                  submitAriaLabel='Create list'
                  cancelAriaLabel='Cancel new list'
                  onSubmit={handleCreateSubmit}
                  onCancel={() => setIsCreating(false)}
                />
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}

interface NavUserListItemProps {
  name: string;
  count: number;
  isActive: boolean;
  isEditing: boolean;
  isMobile: boolean;
  onSelect: () => void;
  onStartRename: () => void;
  onSaveRename: (newName: string) => void;
  onCancelRename: () => void;
  onDelete: () => void;
}

function NavUserListItem({
  name,
  count,
  isActive,
  isEditing,
  isMobile,
  onSelect,
  onStartRename,
  onSaveRename,
  onCancelRename,
  onDelete,
}: NavUserListItemProps) {
  if (isEditing) {
    return (
      <NavUserListForm
        initialValue={name}
        inputAriaLabel='Rename list'
        submitAriaLabel='Save list name'
        cancelAriaLabel='Cancel rename'
        onSubmit={onSaveRename}
        onCancel={onCancelRename}
      />
    );
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={name}
        className='max-md:pr-14 md:group-hover/menu-item:pr-14 md:group-focus-within/menu-item:pr-14 md:group-has-[[aria-expanded=true]]/menu-item:pr-14'
        onClick={onSelect}
      >
        <Folder />
        <span>{name}</span>
      </SidebarMenuButton>

      {count > 0 && (
        <SidebarMenuBadge className='right-6 tabular-nums transition-[right] duration-100 md:right-1 md:group-hover/menu-item:right-6 md:group-focus-within/menu-item:right-6 md:group-has-[[aria-expanded=true]]/menu-item:right-6'>
          {count}
        </SidebarMenuBadge>
      )}

      <NavUserListItemMenu
        isMobile={isMobile}
        onRename={onStartRename}
        onDelete={onDelete}
      />
    </SidebarMenuItem>
  );
}

interface NavUserListItemMenuProps {
  isMobile: boolean;
  onRename: () => void;
  onDelete: () => void;
}

function NavUserListItemMenu({
  isMobile,
  onRename,
  onDelete,
}: NavUserListItemMenuProps) {
  return (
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
        <DropdownMenuItem onClick={onRename}>
          <Pencil />
          <span>Rename</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant='destructive' onClick={onDelete}>
          <Trash2 />
          <span>Delete</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface NavUserListFormProps {
  initialValue?: string;
  placeholder?: string;
  inputAriaLabel?: string;
  submitAriaLabel: string;
  cancelAriaLabel: string;
  onSubmit: (name: string) => void;
  onCancel: () => void;
}

function NavUserListForm({
  initialValue = '',
  placeholder,
  inputAriaLabel,
  submitAriaLabel,
  cancelAriaLabel,
  onSubmit,
  onCancel,
}: NavUserListFormProps) {
  const [name, setName] = useState(initialValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(name);
  };

  return (
    <SidebarMenuItem>
      <form
        onSubmit={handleSubmit}
        className='flex items-center gap-1 px-1 py-1'
      >
        <Input
          autoFocus
          placeholder={placeholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              onCancel();
            }
          }}
          className='h-7 text-sm'
          aria-label={inputAriaLabel}
        />
        <button
          type='submit'
          className='text-muted-foreground hover:text-foreground p-1'
          aria-label={submitAriaLabel}
        >
          <Check className='size-3.5' />
        </button>
        <button
          type='button'
          onClick={onCancel}
          className='text-muted-foreground hover:text-foreground p-1'
          aria-label={cancelAriaLabel}
        >
          <X className='size-3.5' />
        </button>
      </form>
    </SidebarMenuItem>
  );
}
