import {
  ArrowUpDown,
  ChevronRight,
  Filter,
  LayoutGrid,
  List,
  type LucideIcon,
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

import type { TaskFilter } from '../../model/selectors';
import type { SortOption, TaskViewMode } from '../../model/types';
import { WorkspaceHeader } from '../shared/WorkspaceHeader';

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

interface ToolbarDropdownProps<T extends string> {
  label: string;
  menuTitle: string;
  icon: LucideIcon;
  value: T;
  options: Record<T, string>;
  variant?: 'outline' | 'secondary';
  onChange: (value: T) => void;
}

function ToolbarDropdown<T extends string>({
  label,
  menuTitle,
  icon: Icon,
  value,
  options,
  variant = 'outline',
  onChange,
}: ToolbarDropdownProps<T>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant={variant}
            size='sm'
            className='h-8 gap-1.5 text-xs'
          >
            <Icon className='size-3.5' />
            {label}
          </Button>
        }
      />
      <DropdownMenuContent align='end' className='w-44'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>{menuTitle}</DropdownMenuLabel>
          {(Object.keys(options) as T[]).map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => onChange(option)}
              className='justify-between'
            >
              <span>{options[option]}</span>
              {value === option && (
                <span className='text-xs font-semibold'>✓</span>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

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
      <WorkspaceHeader
        actions={
          <Button
            type='button'
            size='sm'
            className='gap-1.5'
            onClick={onToggleQuickAdd}
          >
            <Plus className='size-4' />
            New task
          </Button>
        }
      >
        <span className='text-muted-foreground truncate'>{headerTitle}</span>
        <ChevronRight className='text-muted-foreground size-3.5 shrink-0' />
        <span className='font-medium capitalize'>{taskViewMode}</span>
      </WorkspaceHeader>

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

          <ToolbarDropdown
            label={filterBy === 'all' ? 'Filter' : FILTER_LABELS[filterBy]}
            menuTitle='Filter tasks'
            icon={Filter}
            value={filterBy}
            options={FILTER_LABELS}
            variant={filterBy !== 'all' ? 'secondary' : 'outline'}
            onChange={onChangeFilter}
          />

          <ToolbarDropdown
            label={SORT_LABELS[sortBy]}
            menuTitle='Sort by'
            icon={ArrowUpDown}
            value={sortBy}
            options={SORT_LABELS}
            onChange={onChangeSort}
          />
        </div>
      </div>
    </>
  );
}
