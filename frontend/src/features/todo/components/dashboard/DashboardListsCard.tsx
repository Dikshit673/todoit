import { Folder } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { useTodo } from '../../contexts/todo-context';

export function DashboardListsCard() {
  const { lists, tasks, setActiveView } = useTodo();

  return (
    <Card className='min-w-0 @3xl:col-span-3 @4xl:col-span-3'>
      <CardHeader className='border-b'>
        <CardTitle className='flex items-center gap-2'>
          <span>Lists</span>
          <Badge variant='secondary' className='tabular-nums'>
            {lists.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className='flex flex-col gap-3'>
        {lists.length === 0 ? (
          <p className='text-muted-foreground py-6 text-center text-sm'>
            No custom lists yet.
          </p>
        ) : (
          lists.map((list) => {
            const listTasks = tasks.filter((t) => t.listId === list.id);
            const doneCount = listTasks.filter((t) => t.completed).length;
            const pct =
              listTasks.length > 0
                ? Math.round((doneCount / listTasks.length) * 100)
                : 0;
            return (
              <Card
                key={list.id}
                size='sm'
                role='button'
                tabIndex={0}
                onClick={() => setActiveView({ type: 'list', id: list.id })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveView({ type: 'list', id: list.id });
                  }
                }}
                className='hover:ring-primary/40 cursor-pointer transition-all'
              >
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Folder className='text-muted-foreground size-4 shrink-0' />
                    <span className='truncate'>{list.name}</span>
                  </CardTitle>
                  <CardAction className='text-muted-foreground text-xs tabular-nums'>
                    {doneCount}/{listTasks.length}
                  </CardAction>
                </CardHeader>
                <CardContent className='space-y-1'>
                  <div className='flex items-center justify-between text-xs'>
                    <span className='text-muted-foreground'>Progress</span>
                    <span className='font-medium tabular-nums'>{pct}%</span>
                  </div>
                  <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                    <div
                      className='bg-primary h-full rounded-full transition-all'
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
