import React from 'react';
import { cn } from '../../utils/cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        'w-full px-4 py-3 bg-brain-ink border border-brain-line rounded-xl text-brain-paper placeholder-brain-text-muted focus:outline-none focus:ring-2 focus:ring-brain-amber/50 transition-all duration-200',
        className
      )}
      {...props}
    />
  );
}
