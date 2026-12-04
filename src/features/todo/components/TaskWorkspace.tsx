import { cn } from 'cn';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Ellipsis,
  Eye,
  EyeOff,
  Folder,
  Plus,
  Search,
  Star,
  Sun,
} from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { SidebarTrigger } from '@/components/ui/sidebar';

import { useTodo } from '../contexts/todo-context';
import { SYSTEM_FOLDERS } from '../system-folders';
import type { SortOption } from '../todo.type';
import { TaskDetailPanel } from './TaskDetailPanel';
import { TaskRow } from './TaskRow';

function subscribeDesktopLg(callback: () => void) {
  const mql = window.matchMedia('(min-width: 1024px)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getDesktopLgSnapshot() {
  return window.matchMedia('(min-width: 1024px)').matches;
}

function useIsDesktopLg() {
  return useSyncExternalStore(
    subscribeDesktopLg,
    getDesktopLgSnapshot,
    () => true
  );
}

const SORT_LABELS: Record<SortOption, string> = {
  created: 'Newest first',
  dueDate: 'Due date',
  important: 'Importance',
};

export function TaskWorkspace() {
  const {
    lists,
    activeView,
    searchQuery,
    visibleTasks,
    selectedTask,
    selectedTaskId,
    setSelectedTaskId,
    sortBy,
    setSortBy,
    showCompleted,
    setShowCompleted,
    getListName,
    addTask,
    toggleTaskComplete,
    toggleTaskImportant,
  } = useTodo();

  const isDesktop = useIsDesktopLg();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [quickToday, setQuickToday] = useState(false);
  const [quickImportant, setQuickImportant] = useState(false);
  const [completedOpen, setCompletedOpen] = useState(true);

  const isSearching = searchQuery.trim().length > 0;
  const isCompletedView =
    !isSearching &&
    activeView.type === 'system' &&
    activeView.id === 'completed';
  const showListBadge = isSearching || activeView.type === 'system';

  const activeSystemFolder =
    activeView.type === 'system'
      ? SYSTEM_FOLDERS.find((f) => f.id === activeView.id)
      : undefined;
  const activeUserList =
    activeView.type === 'list'
      ? lists.find((l) => l.id === activeView.id)
      : undefined;

  const HeaderIcon = isSearching
    ? Search
    : (activeSystemFolder?.icon ?? Folder);

  const headerTitle = isSearching
    ? `Search: "${searchQuery.trim()}"`
    : (activeSystemFolder?.label ?? activeUserList?.name ?? 'Tasks');

  const incompleteTasks = visibleTasks.filter((task) => !task.completed);
  const completedTasks = visibleTasks.filter((task) => task.completed);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask(newTaskTitle, {
      ...(quickToday ? { isToday: true } : {}),
      ...(quickImportant ? { isImportant: true } : {}),
    });
    setNewTaskTitle('');
    setQuickToday(false);
    setQuickImportant(false);
  };

  return (
    <div className='flex h-full min-h-0 w-full overflow-hidden'>
      {/* Main Task List Column */}
      <div className='flex min-h-0 min-w-0 flex-1 flex-col'>
        <header className='flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4'>
          <div className='flex min-w-0 items-center gap-2.5'>
            <SidebarTrigger />
            <HeaderIcon className='text-muted-foreground size-5 shrink-0' />
            <h1 className='truncate text-lg font-semibold'>{headerTitle}</h1>
            <Badge className='text-muted size-4 text-xs! tabular-nums'>
              {isCompletedView ? completedTasks.length : incompleteTasks.length}
            </Badge>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant='ghost'
                  size='icon-sm'
                  aria-label='View options'
                >
                  <Ellipsis />
                </Button>
              }
            />
            <DropdownMenuContent
              align='end'
              className='w-48 rounded-lg'
              sideOffset={16}
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                  <DropdownMenuItem
                    key={option}
                    onClick={() => setSortBy(option)}
                    className='justify-between'
                  >
                    <span className='flex items-center gap-2'>
                      <ArrowUpDown className='size-3.5' />
                      {SORT_LABELS[option]}
                    </span>
                    {sortBy === option && (
                      <span className='text-xs font-semibold'>✓</span>
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>

              {!isCompletedView && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setShowCompleted(!showCompleted)}
                  >
                    {showCompleted ? <EyeOff /> : <Eye />}
                    <span>
                      {showCompleted ? 'Hide completed' : 'Show completed'}
                    </span>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <ScrollArea className='min-h-0 flex-1 overflow-y-auto p-4'>
          <div className='mx-auto flex w-full max-w-3xl flex-col gap-2'>
            {isCompletedView ? (
              completedTasks.length > 0 ? (
                completedTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    listName={getListName(task.listId)}
                    showListBadge={showListBadge}
                    isSelected={selectedTaskId === task.id}
                    onSelect={() => setSelectedTaskId(task.id)}
                    onToggleComplete={() => toggleTaskComplete(task.id)}
                    onToggleImportant={() => toggleTaskImportant(task.id)}
                  />
                ))
              ) : (
                <div className='text-muted-foreground py-16 text-center text-sm'>
                  No completed tasks yet.
                </div>
              )
            ) : (
              <>
                {incompleteTasks.length > 0 ? (
                  incompleteTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      listName={getListName(task.listId)}
                      showListBadge={showListBadge}
                      isSelected={selectedTaskId === task.id}
                      onSelect={() => setSelectedTaskId(task.id)}
                      onToggleComplete={() => toggleTaskComplete(task.id)}
                      onToggleImportant={() => toggleTaskImportant(task.id)}
                    />
                  ))
                ) : (
                  <div className='text-muted-foreground py-12 text-center text-sm'>
                    {isSearching
                      ? 'No tasks match your search.'
                      : 'No tasks here yet. Add one below.'}
                  </div>
                )}

                {showCompleted && completedTasks.length > 0 && (
                  <Collapsible
                    open={completedOpen}
                    onOpenChange={setCompletedOpen}
                    className='mt-3'
                  >
                    <CollapsibleTrigger
                      render={
                        <Button
                          variant='ghost'
                          size='sm'
                          className='text-muted-foreground mb-2 gap-1.5 px-2'
                        />
                      }
                    >
                      {completedOpen ? (
                        <ChevronDown className='size-4' />
                      ) : (
                        <ChevronRight className='size-4' />
                      )}
                      <span>Completed</span>
                      <span className='tabular-nums'>
                        ({completedTasks.length})
                      </span>
                    </CollapsibleTrigger>

                    <CollapsibleContent className='flex flex-col gap-2'>
                      {completedTasks.map((task) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          listName={getListName(task.listId)}
                          showListBadge={showListBadge}
                          isSelected={selectedTaskId === task.id}
                          onSelect={() => setSelectedTaskId(task.id)}
                          onToggleComplete={() => toggleTaskComplete(task.id)}
                          onToggleImportant={() => toggleTaskImportant(task.id)}
                        />
                      ))}
                    </CollapsibleContent>
                  </Collapsible>
                )}
              </>
            )}
          </div>
        </ScrollArea>

        {!isCompletedView && (
          <div className='shrink-0 border-t p-4'>
            <form
              onSubmit={handleAddTask}
              className='mx-auto flex w-full max-w-3xl items-center gap-2'
            >
              <InputGroup className='h-10 flex-1'>
                <InputGroupAddon align='inline-start'>
                  <Plus />
                </InputGroupAddon>
                <InputGroupInput
                  placeholder='Add a task...'
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  aria-label='Add a task'
                />
                <InputGroupAddon align='inline-end' className='gap-1'>
                  <InputGroupButton
                    size='icon-xs'
                    variant={quickToday ? 'secondary' : 'ghost'}
                    title='Add to Today'
                    aria-label='Toggle Today for new task'
                    onClick={() => setQuickToday((v) => !v)}
                  >
                    <Sun />
                  </InputGroupButton>
                  <InputGroupButton
                    size='icon-xs'
                    variant={quickImportant ? 'secondary' : 'ghost'}
                    title='Mark Important'
                    aria-label='Toggle Important for new task'
                    onClick={() => setQuickImportant((v) => !v)}
                  >
                    <Star className={cn(quickImportant && 'fill-current')} />
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              <Button type='submit' size='lg' disabled={!newTaskTitle.trim()}>
                Add
              </Button>
            </form>
          </div>
        )}
      </div>

      {/* Desktop Task Detail Panel */}
      {isDesktop && selectedTask && (
        <aside className='bg-background hidden h-full w-80 shrink-0 border-l lg:block xl:w-96'>
          <TaskDetailPanel
            task={selectedTask}
            onClose={() => setSelectedTaskId(null)}
          />
        </aside>
      )}

      {/* Mobile / Tablet Task Detail Sheet */}
      {!isDesktop && (
        <Sheet
          open={Boolean(selectedTask)}
          onOpenChange={(open) => {
            if (!open) setSelectedTaskId(null);
          }}
        >
          <SheetContent side='right' className='w-full p-0 sm:max-w-sm'>
            <SheetHeader className='sr-only'>
              <SheetTitle>Task details</SheetTitle>
              <SheetDescription>Edit selected task details.</SheetDescription>
            </SheetHeader>
            {selectedTask && (
              <TaskDetailPanel
                task={selectedTask}
                hideCloseButton
                onClose={() => setSelectedTaskId(null)}
              />
            )}
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
