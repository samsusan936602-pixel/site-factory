import * as React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'flex h-11 w-full rounded-full border bg-[var(--surface)] px-4 py-2 text-sm transition-colors',
        'placeholder:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      style={{ borderColor: 'var(--border)' }}
      {...props}
    />
  )
);
Input.displayName = 'Input';
