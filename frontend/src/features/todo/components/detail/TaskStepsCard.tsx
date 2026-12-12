import { cn } from 'cn';
import { Check, Plus, Star, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

import { useTodo } from '../../contexts/todo-context';
import type { TodoItem } from '../../model/types';

export function TaskStepsCard({ task }: { task: TodoItem }) {
  const {
    updateTask,
    toggleTaskComplete,
    toggleTaskImportant,
    addStep,
    toggleStep,
    deleteStep,
  } = useTodo();

  const [stepTitle, setStepTitle] = useState('');

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stepTitle.trim()) return;
    addStep(task.id, stepTitle);
    setStepTitle('');
  };

  return (
    <Card size='sm' className='gap-2 p-3'>
      <div className='flex items-center gap-2.5 p-1'>
        <Checkbox
          checked={task.completed}
          onCheckedChange={() => toggleTaskComplete(task.id)}
          aria-label='Toggle task completed'
          className='size-4.5 rounded-full'
        />
        <Input
          value={task.title}
          onChange={(e) => updateTask(task.id, { title: e.target.value })}
          className={cn(
            'focus-visible:border-input focus-visible:bg-background h-8 border-transparent bg-transparent px-1.5 font-medium shadow-none',
            task.completed && 'text-muted-foreground line-through'
          )}
          aria-label='Task title'
        />
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          onClick={() => toggleTaskImportant(task.id)}
          aria-label='Toggle important'
        >
          <Star className={cn('size-4', task.isImportant && 'fill-current')} />
        </Button>
      </div>

      <Separator />

      {task.steps.length > 0 && (
        <div className='space-y-1.5 pl-1'>
          {task.steps.map((step) => (
            <div
              key={step.id}
              className='group flex items-center gap-2 rounded-md px-1 py-0.5 text-sm'
            >
              <Checkbox
                checked={step.completed}
                onCheckedChange={() => toggleStep(task.id, step.id)}
                aria-label={`Toggle step ${step.title}`}
                className='rounded-full'
              />
              <span
                className={cn(
                  'min-w-0 flex-1 truncate',
                  step.completed && 'text-muted-foreground line-through'
                )}
              >
                {step.title}
              </span>
              <Button
                type='button'
                variant='ghost'
                size='icon-xs'
                onClick={() => deleteStep(task.id, step.id)}
                aria-label={`Remove step ${step.title}`}
                className='text-muted-foreground opacity-0 group-hover:opacity-100'
              >
                <X />
              </Button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleAddStep} className='flex items-center gap-1.5 px-1'>
        <Plus className='text-muted-foreground size-4 shrink-0' />
        <Input
          placeholder='Add step'
          value={stepTitle}
          onChange={(e) => setStepTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setStepTitle('');
            }
          }}
          className='h-7 flex-1 text-sm'
          aria-label='Add step'
        />
        <button
          type='submit'
          disabled={!stepTitle.trim()}
          className='text-muted-foreground hover:text-foreground disabled:opacity-40 p-1'
          aria-label='Save step'
        >
          <Check className='size-3.5' />
        </button>
        <button
          type='button'
          disabled={!stepTitle}
          onClick={() => setStepTitle('')}
          className='text-muted-foreground hover:text-foreground disabled:opacity-40 p-1'
          aria-label='Clear step'
        >
          <X className='size-3.5' />
        </button>
      </form>
    </Card>
  );
}
