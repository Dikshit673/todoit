import { cn } from 'cn';
import { Plus } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export const COLUMN_COLOR_OPTIONS = [
  { label: 'Sky', value: 'bg-sky-500' },
  { label: 'Amber', value: 'bg-amber-500' },
  { label: 'Emerald', value: 'bg-emerald-500' },
  { label: 'Violet', value: 'bg-violet-500' },
  { label: 'Rose', value: 'bg-rose-500' },
  { label: 'Slate', value: 'bg-slate-500' },
] as const;

interface AddColumnCardProps {
  onAddColumn: (title: string, accentClass: string) => void;
}

export function AddColumnCard({ onAddColumn }: AddColumnCardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [accentClass, setAccentClass] = useState<string>('bg-violet-500');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddColumn(title, accentClass);
    setTitle('');
    setAccentClass('bg-violet-500');
    setIsAdding(false);
  };

  if (!isAdding) {
    return (
      <div className='w-72 shrink-0'>
        <Button
          type='button'
          variant='outline'
          className='text-muted-foreground hover:text-foreground h-11 w-full justify-start gap-2 border-dashed'
          onClick={() => setIsAdding(true)}
        >
          <Plus className='size-4' />
          Add category
        </Button>
      </div>
    );
  }

  return (
    <Card size='sm' className='bg-muted/30 h-fit w-72 shrink-0'>
      <CardContent className='pt-3'>
        <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
          <Input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder='Category name...'
            className='bg-background h-8 text-sm'
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsAdding(false);
                setTitle('');
              }
            }}
          />

          <div className='flex items-center gap-1.5'>
            {COLUMN_COLOR_OPTIONS.map((color) => (
              <button
                key={color.value}
                type='button'
                title={color.label}
                aria-label={`Select ${color.label} color`}
                onClick={() => setAccentClass(color.value)}
                className={cn(
                  'size-5 rounded-full transition-transform',
                  color.value,
                  accentClass === color.value
                    ? 'ring-foreground ring-offset-background scale-110 ring-2 ring-offset-2'
                    : 'opacity-70 hover:opacity-100'
                )}
              />
            ))}
          </div>

          <div className='flex items-center justify-end gap-1.5'>
            <Button
              type='button'
              variant='ghost'
              size='xs'
              onClick={() => {
                setIsAdding(false);
                setTitle('');
              }}
            >
              Cancel
            </Button>
            <Button type='submit' size='xs' disabled={!title.trim()}>
              Add category
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
