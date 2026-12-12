import { useState } from 'react';

import { useTodo } from '../../contexts/todo-context';
import { filterTasks, type TaskFilter } from '../../model/selectors';
import { TaskBoardView } from '../board/TaskBoardView';
import { HomeDashboard } from '../dashboard/HomeDashboard';
import { TaskDetailDrawer } from '../detail/TaskDetailDrawer';
import { ScheduleView } from '../schedule/ScheduleView';
import { QuickAddTaskBar } from './QuickAddTaskBar';
import { TaskListView } from './TaskListView';
import { TasksToolbar } from './TasksToolbar';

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

  const [filterBy, setFilterBy] = useState<TaskFilter>('all');
  const [showQuickAdd, setShowQuickAdd] = useState(false);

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
            <QuickAddTaskBar
              autoFocus={showQuickAdd}
              centered={taskViewMode === 'list'}
              onAddTask={addTask}
            />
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

      <TaskDetailDrawer
        task={selectedTask}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
