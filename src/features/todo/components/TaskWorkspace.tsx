import { cn } from 'cn';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Filter,
  Home,
  LayoutGrid,
  List,
  Plus,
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
import type { SortOption } from '../todo.type';
import { HomeDashboard } from './HomeDashboard';
import { ScheduleView } from './ScheduleView';
import { TaskBoardView } from './TaskBoardView';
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

type TaskFilter = 'all' | 'important' | 'today' | 'scheduled';

const FILTER_LABELS: Record<TaskFilter, string> = {
  all: 'All tasks',
  important: 'Important only',
  today: 'Due today',
  scheduled: 'With due date',
};

const SORT_LABELS: Record<SortOption, string> = {
  important: 'Importance',
  dueDate: 'Due date',
  created: 'Newest first',
};

export function TaskWorkspace() {
  const {
    lists,
    activeView,
    taskViewMode,
    setTaskViewMode,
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
  const [filterBy, setFilterBy] = useState<TaskFilter>('all');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [quickToday, setQuickToday] = useState(false);
  const [quickImportant, setQuickImportant] = useState(false);
  const [completedOpen, setCompletedOpen] = useState(true);

  const isSearching = searchQuery.trim().length > 0;
  const isHomeView =
    !isSearching && activeView.type === 'system' && activeView.id === 'home';
  const isScheduleView =
    !isSearching &&
    activeView.type === 'system' &&
    activeView.id === 'schedule';

  const activeUserList =
    activeView.type === 'list'
      ? lists.find((l) => l.id === activeView.id)
      : undefined;

  const headerTitle = isSearching
    ? `Search: "${searchQuery.trim()}"`
    : (activeUserList?.name ?? 'Tasks');

  const showListBadge = isSearching || activeView.type === 'system';

  const filteredTasks = visibleTasks.filter((task) => {
    if (filterBy === 'important') return task.isImportant;
    if (filterBy === 'today') return task.isToday;
    if (filterBy === 'scheduled') return Boolean(task.dueDate);
    return true;
  });

  const incompleteTasks = filteredTasks.filter((task) => !task.completed);
  const completedTasks = filteredTasks.filter((task) => task.completed);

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
      {isHomeView ? (
        <HomeDashboard />
      ) : isScheduleView ? (
        <ScheduleView />
      ) : (
        /* Tasks Workspace (Board / List) */
        <div className='flex min-h-0 min-w-0 flex-1 flex-col'>
          {/* Breadcrumb Header */}
          <header className='flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4'>
            <div className='flex min-w-0 items-center gap-2 text-sm'>
              <SidebarTrigger />
              <Home className='text-muted-foreground size-4 shrink-0' />
              <ChevronRight className='text-muted-foreground size-3.5 shrink-0' />
              <span className='text-muted-foreground truncate'>
                {headerTitle}
              </span>
              <ChevronRight className='text-muted-foreground size-3.5 shrink-0' />
              <span className='font-medium capitalize'>{taskViewMode}</span>
            </div>

            <Button
              type='button'
              size='sm'
              className='gap-1.5'
              onClick={() => setShowQuickAdd((prev) => !prev)}
            >
              <Plus className='size-4' />
              New task
            </Button>
          </header>

          {/* Title & View Toolbar */}
          <div className='flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex items-center gap-2.5'>
              <h1 className='truncate text-xl font-semibold tracking-tight'>
                {headerTitle}
              </h1>
              <Badge
                variant='secondary'
                className='h-5 px-1.5 text-xs tabular-nums'
              >
                {incompleteTasks.length}
              </Badge>
            </div>

            <div className='flex flex-wrap items-center gap-2'>
              {/* Board / List Switcher */}
              <div className='bg-muted/40 flex items-center gap-1 rounded-lg border p-0.5'>
                <Button
                  type='button'
                  size='xs'
                  variant={taskViewMode === 'board' ? 'secondary' : 'ghost'}
                  className='h-7 gap-1.5 px-2.5 text-xs'
                  onClick={() => setTaskViewMode('board')}
                >
                  <LayoutGrid className='size-3.5' />
                  Board
                </Button>
                <Button
                  type='button'
                  size='xs'
                  variant={taskViewMode === 'list' ? 'secondary' : 'ghost'}
                  className='h-7 gap-1.5 px-2.5 text-xs'
                  onClick={() => setTaskViewMode('list')}
                >
                  <List className='size-3.5' />
                  List
                </Button>
              </div>

              {/* Filter Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant={filterBy !== 'all' ? 'secondary' : 'outline'}
                      size='sm'
                      className='h-8 gap-1.5 text-xs'
                    >
                      <Filter className='size-3.5' />
                      {filterBy === 'all' ? 'Filter' : FILTER_LABELS[filterBy]}
                    </Button>
                  }
                />
                <DropdownMenuContent align='end' className='w-44'>
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Filter tasks</DropdownMenuLabel>
                    {(Object.keys(FILTER_LABELS) as TaskFilter[]).map(
                      (option) => (
                        <DropdownMenuItem
                          key={option}
                          onClick={() => setFilterBy(option)}
                          className='justify-between'
                        >
                          <span>{FILTER_LABELS[option]}</span>
                          {filterBy === option && (
                            <span className='text-xs font-semibold'>✓</span>
                          )}
                        </DropdownMenuItem>
                      )
                    )}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Sort Dropdown (Default: Importance) */}
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant='outline'
                      size='sm'
                      className='h-8 gap-1.5 text-xs'
                    >
                      <ArrowUpDown className='size-3.5' />
                      {SORT_LABELS[sortBy]}
                    </Button>
                  }
                />
                <DropdownMenuContent align='end' className='w-44'>
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                    {(Object.keys(SORT_LABELS) as SortOption[]).map(
                      (option) => (
                        <DropdownMenuItem
                          key={option}
                          onClick={() => setSortBy(option)}
                          className='justify-between'
                        >
                          <span>{SORT_LABELS[option]}</span>
                          {sortBy === option && (
                            <span className='text-xs font-semibold'>✓</span>
                          )}
                        </DropdownMenuItem>
                      )
                    )}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Optional Quick-Add Bar (toggled by + New task or always visible in List view) */}
          {(showQuickAdd || taskViewMode === 'list') && (
            <div className='shrink-0 border-b px-4 py-3'>
              <form
                onSubmit={handleAddTask}
                className={cn(
                  'flex items-center gap-2',
                  taskViewMode === 'list' && 'mx-auto w-full max-w-3xl'
                )}
              >
                <InputGroup className='h-9 flex-1'>
                  <InputGroupAddon align='inline-start'>
                    <Plus />
                  </InputGroupAddon>
                  <InputGroupInput
                    autoFocus={showQuickAdd}
                    placeholder='Add a new task...'
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    aria-label='Add a new task'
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
                <Button
                  type='submit'
                  size='sm'
                  disabled={!newTaskTitle.trim()}
                >
                  Add
                </Button>
              </form>
            </div>
          )}

          {/* Main Content: Board View or List View */}
          {taskViewMode === 'board' ? (
            <div className='min-h-0 flex-1 overflow-hidden'>
              <TaskBoardView tasks={filteredTasks} />
            </div>
          ) : (
            <ScrollArea className='min-h-0 flex-1 overflow-y-auto p-4'>
              <div className='mx-auto flex w-full max-w-3xl flex-col gap-2'>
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
                      : 'No tasks here yet. Add one above.'}
                  </div>
                )}

                {completedTasks.length > 0 && (
                  <Collapsible
                    open={completedOpen}
                    onOpenChange={setCompletedOpen}
                    className='mt-3'
                  >
                    <div className='flex items-center justify-between'>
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
                      <Button
                        type='button'
                        variant='ghost'
                        size='xs'
                        className='text-muted-foreground text-xs'
                        onClick={() => setShowCompleted(!showCompleted)}
                      >
                        {showCompleted ? 'Hide' : 'Show'}
                      </Button>
                    </div>

                    {showCompleted && (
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
                            onToggleImportant={() =>
                              toggleTaskImportant(task.id)
                            }
                          />
                        ))}
                      </CollapsibleContent>
                    )}
                  </Collapsible>
                )}
              </div>
            </ScrollArea>
          )}
        </div>
      )}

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
