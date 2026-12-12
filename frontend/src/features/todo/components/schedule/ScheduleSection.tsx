import { cn } from 'cn';

import { Badge } from '@/components/ui/badge';

import { useTodo } from '../../contexts/todo-context';
import type { TodoItem } from '../../model/types';
import { TaskRow } from '../shared/TaskRow';

interface ScheduleSectionProps {
  title: string;
  accentClass: string;
  titleClass?: string;
  tasks: TodoItem[];
}

export function ScheduleSection({
  title,
  accentClass,
  titleClass,
  tasks,
}: ScheduleSectionProps) {
  const {
    selectedTaskId,
    setSelectedTaskId,
    getListName,
    toggleTaskComplete,
    toggleTaskImportant,
  } = useTodo();

  if (tasks.length === 0) return null;

  return (
    <section className='space-y-2'>
      <div className='flex items-center gap-2'>
        <span className={cn('h-3.5 w-1 rounded-full', accentClass)} />
        <h2 className={cn('text-sm font-semibold', titleClass)}>{title}</h2>
        <Badge variant='secondary' className='h-5 px-1.5 text-xs tabular-nums'>
          {tasks.length}
        </Badge>
      </div>
      <div className='space-y-1.5'>
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            isSelected={selectedTaskId === task.id}
            showListBadge
            listName={getListName(task.listId)}
            onSelect={() => setSelectedTaskId(task.id)}
            onToggleComplete={() => toggleTaskComplete(task.id)}
            onToggleImportant={() => toggleTaskImportant(task.id)}
          />
        ))}
      </div>
    </section>
  );
}
