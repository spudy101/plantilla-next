import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

const tones = {
  neutral: 'bg-muted text-ink-soft',
  brand: 'bg-brand/10 text-brand-strong',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning-strong',
  danger: 'bg-danger/10 text-danger'
} as const;

export type BadgeTone = keyof typeof tones;

/** Etiqueta de estado. Sin lógica: quien la usa decide el tono. */
export function Badge({ tone = 'neutral', className, ...props }: ComponentProps<'span'> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
