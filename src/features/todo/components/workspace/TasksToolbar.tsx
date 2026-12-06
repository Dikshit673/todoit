import {
  ArrowUpDown,
  ChevronRight,
  Filter,
  Home,
  LayoutGrid,
  List,
  Plus,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';

import type { SortOption, TaskViewMode } from '../../todo.type';
import type { TaskFilter } from '../../utils/task.util';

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

interface TasksToolbarProps {
  headerTitle: string;
  taskCount: number;
  taskViewMode: TaskViewMode;
  onChangeViewMode: (mode: TaskViewMode) => void;
  filterBy: TaskFilter;
  onChangeFilter: (filter: TaskFilter) => void;
  sortBy: SortOption;
  onChangeSort: (sort: SortOption) => void;
  onToggleQuickAdd: () => void;
}

export function TasksToolbar({
  headerTitle,
  taskCount,
  taskViewMode,
  onChangeViewMode,
  filterBy,
  onChangeFilter,
  sortBy,
  onChangeSort,
  onToggleQuickAdd,
}: TasksToolbarProps) {
  return (
    <>
      <header className='flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4'>
        <div className='flex min-w-0 items-center gap-2 text-sm'>
          <SidebarTrigger />
          <Home className='text-muted-foreground size-4 shrink-0' />
          <ChevronRight className='text-muted-foreground size-3.5 shrink-0' />
          <span className='text-muted-foreground truncate'>{headerTitle}</span>
          <ChevronRight className='text-muted-foreground size-3.5 shrink-0' />
          <span className='font-medium capitalize'>{taskViewMode}</span>
        </div>

        <Button
          type='button'
          size='sm'
          className='gap-1.5'
          onClick={onToggleQuickAdd}
        >
          <Plus className='size-4' />
          New task
        </Button>
      </header>

      <div className='flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex items-center gap-2.5'>
          <h1 className='truncate text-xl font-semibold tracking-tight'>
            {headerTitle}
          </h1>
          <Badge variant='secondary' className='h-5 px-1.5 text-xs tabular-nums'>
            {taskCount}
          </Badge>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <div className='bg-muted/40 flex items-center gap-1 rounded-lg border p-0.5'>
            <Button
              type='button'
              size='xs'
              variant={taskViewMode === 'board' ? 'secondary' : 'ghost'}
              className='h-7 gap-1.5 px-2.5 text-xs'
              onClick={() => onChangeViewMode('board')}
            >
              <LayoutGrid className='size-3.5' />
              Board
            </Button>
            <Button
              type='button'
              size='xs'
              variant={taskViewMode === 'list' ? 'secondary' : 'ghost'}
              className='h-7 gap-1.5 px-2.5 text-xs'
              onClick={() => onChangeViewMode('list')}
            >
              <List className='size-3.5' />
              List
            </Button>
          </div>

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
                {(Object.keys(FILTER_LABELS) as TaskFilter[]).map((option) => (
                  <DropdownMenuItem
                    key={option}
                    onClick={() => onChangeFilter(option)}
                    className='justify-between'
                  >
                    <span>{FILTER_LABELS[option]}</span>
                    {filterBy === option && (
                      <span className='text-xs font-semibold'>✓</span>
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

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
                {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                  <DropdownMenuItem
                    key={option}
                    onClick={() => onChangeSort(option)}
                    className='justify-between'
                  >
                    <span>{SORT_LABELS[option]}</span>
                    {sortBy === option && (
                      <span className='text-xs font-semibold'>✓</span>
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </>
  );
}
