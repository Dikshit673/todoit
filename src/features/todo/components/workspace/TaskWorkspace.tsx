import { cn } from 'cn';
import { Plus, Star, Sun } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';

import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

import { useTodo } from '../../contexts/todo-context';
import { filterTasks, type TaskFilter } from '../../utils/task.util';
import { TaskBoardView } from '../board/TaskBoardView';
import { HomeDashboard } from '../dashboard/HomeDashboard';
import { TaskDetailPanel } from '../detail/TaskDetailPanel';
import { ScheduleView } from '../schedule/ScheduleView';
import { TaskListView } from './TaskListView';
import { TasksToolbar } from './TasksToolbar';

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

export function TaskWorkspace() {
  const {
    lists,
    activeView,
    taskViewMode,
    setTaskViewMode,
    searchQuery,
    visibleTasks,
    selectedTask,
    setSelectedTaskId,
    sortBy,
    setSortBy,
    addTask,
  } = useTodo();

  const isDesktop = useIsDesktopLg();
  const [filterBy, setFilterBy] = useState<TaskFilter>('all');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [quickToday, setQuickToday] = useState(false);
  const [quickImportant, setQuickImportant] = useState(false);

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

  const filteredTasks = filterTasks(visibleTasks, filterBy);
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
        <div className='flex min-h-0 min-w-0 flex-1 flex-col'>
          <TasksToolbar
            headerTitle={headerTitle}
            taskCount={incompleteTasks.length}
            taskViewMode={taskViewMode}
            onChangeViewMode={setTaskViewMode}
            filterBy={filterBy}
            onChangeFilter={setFilterBy}
            sortBy={sortBy}
            onChangeSort={setSortBy}
            onToggleQuickAdd={() => setShowQuickAdd((prev) => !prev)}
          />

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

          {taskViewMode === 'board' ? (
            <div className='min-h-0 flex-1 overflow-hidden'>
              <TaskBoardView tasks={filteredTasks} />
            </div>
          ) : (
            <TaskListView
              incompleteTasks={incompleteTasks}
              completedTasks={completedTasks}
              showListBadge={showListBadge}
              isSearching={isSearching}
            />
          )}
        </div>
      )}

      {isDesktop && selectedTask && (
        <aside className='bg-background hidden h-full w-80 shrink-0 border-l lg:block xl:w-96'>
          <TaskDetailPanel
            task={selectedTask}
            onClose={() => setSelectedTaskId(null)}
          />
        </aside>
      )}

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
