import { cn } from 'cn';
import { Plus, Star, Sun } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';

interface QuickAddTaskBarProps {
  autoFocus?: boolean;
  centered?: boolean;
  onAddTask: (
    title: string,
    options: { isToday?: boolean; isImportant?: boolean }
  ) => void;
}

export function QuickAddTaskBar({
  autoFocus = false,
  centered = false,
  onAddTask,
}: QuickAddTaskBarProps) {
  const [title, setTitle] = useState('');
  const [isToday, setIsToday] = useState(false);
  const [isImportant, setIsImportant] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask(title, {
      ...(isToday ? { isToday: true } : {}),
      ...(isImportant ? { isImportant: true } : {}),
    });
    setTitle('');
    setIsToday(false);
    setIsImportant(false);
  };

  return (
    <div className='shrink-0 border-b px-4 py-3'>
      <form
        onSubmit={handleSubmit}
        className={cn(
          'flex items-center gap-2',
          centered && 'mx-auto w-full max-w-3xl'
        )}
      >
        <InputGroup className='h-9 flex-1'>
          <InputGroupAddon align='inline-start'>
            <Plus />
          </InputGroupAddon>
          <InputGroupInput
            autoFocus={autoFocus}
            placeholder='Add a new task...'
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label='Add a new task'
          />
          <InputGroupAddon align='inline-end' className='gap-1'>
            <InputGroupButton
              size='icon-xs'
              variant={isToday ? 'secondary' : 'ghost'}
              title='Add to Today'
              aria-label='Toggle Today for new task'
              onClick={() => setIsToday((v) => !v)}
            >
              <Sun />
            </InputGroupButton>
            <InputGroupButton
              size='icon-xs'
              variant={isImportant ? 'secondary' : 'ghost'}
              title='Mark Important'
              aria-label='Toggle Important for new task'
              onClick={() => setIsImportant((v) => !v)}
            >
              <Star className={cn(isImportant && 'fill-current')} />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <Button type='submit' size='sm' disabled={!title.trim()}>
          Add
        </Button>
      </form>
    </div>
  );
}
