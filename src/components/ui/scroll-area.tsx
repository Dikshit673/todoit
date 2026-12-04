'use client';

import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const scrollBarVariants = cva(
  'flex touch-none p-px transition-colors select-none data-horizontal:flex-col data-horizontal:border-t data-horizontal:border-t-transparent data-vertical:h-full data-vertical:border-l data-vertical:border-l-transparent',
  {
    variants: {
      thumbSize: {
        thin: 'data-vertical:w-1.5 data-horizontal:h-1.5',
        auto: 'data-vertical:w-2 data-horizontal:h-2',
        wide: 'data-vertical:w-2.5 data-horizontal:h-2.5',
      },
      track: {
        transparent: 'bg-transparent',
        muted: 'bg-muted rounded-full',
      },
    },
    defaultVariants: {
      thumbSize: 'auto',
      track: 'transparent',
    },
  }
);

const scrollThumbVariants = cva('relative flex-1 rounded-full', {
  variants: {
    thumb: {
      primary: 'bg-primary opacity-75 transition-opacity hover:opacity-100',
      muted:
        'bg-muted-foreground/40 transition-colors hover:bg-muted-foreground/70',
      border: 'bg-border',
    },
  },
  defaultVariants: {
    thumb: 'primary',
  },
});

interface ScrollBarProps
  extends
    ScrollAreaPrimitive.Scrollbar.Props,
    VariantProps<typeof scrollBarVariants>,
    VariantProps<typeof scrollThumbVariants> {}

interface ScrollAreaProps
  extends
    ScrollAreaPrimitive.Root.Props,
    VariantProps<typeof scrollBarVariants>,
    VariantProps<typeof scrollThumbVariants> {
  direction?: 'x' | 'y' | 'both';
}

function ScrollArea({
  className,
  children,
  direction = 'y',
  thumbSize,
  thumb,
  track,
  ...props
}: ScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot='scroll-area'
      className={cn('relative', className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot='scroll-area-viewport'
        className='focus-visible:ring-ring/50 size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1'
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {(direction === 'y' || direction === 'both') && (
        <ScrollBar
          orientation='vertical'
          thumbSize={thumbSize}
          thumb={thumb}
          track={track}
        />
      )}
      {(direction === 'x' || direction === 'both') && (
        <ScrollBar
          orientation='horizontal'
          thumbSize={thumbSize}
          thumb={thumb}
          track={track}
        />
      )}
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

function ScrollBar({
  className,
  orientation = 'vertical',
  thumbSize,
  thumb,
  track,
  ...props
}: ScrollBarProps) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot='scroll-area-scrollbar'
      data-orientation={orientation}
      orientation={orientation}
      className={cn(scrollBarVariants({ thumbSize, track }), className)}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot='scroll-area-thumb'
        className={cn(scrollThumbVariants({ thumb }))}
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

export { ScrollArea, ScrollBar };
