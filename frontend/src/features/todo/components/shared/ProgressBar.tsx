import { cn } from 'cn';

interface ProgressBarProps {
  value: number;
  barClassName?: string;
}

export function ProgressBar({
  value,
  barClassName = 'bg-primary',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
      <div
        className={cn('h-full rounded-full transition-all', barClassName)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
