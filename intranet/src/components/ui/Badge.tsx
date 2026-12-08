import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'neutral' | 'navy' | 'blue' | 'gold' | 'green' | 'amber' | 'red';

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-navy-50 text-muted ring-line',
  navy: 'bg-navy text-white ring-navy',
  blue: 'bg-blue-light text-blue ring-blue/10',
  gold: 'bg-gold-50 text-gold-deep ring-gold/30',
  green: 'bg-success-soft text-success ring-success/15',
  amber: 'bg-warn-soft text-warn ring-warn/15',
  red: 'bg-danger-soft text-danger ring-danger/15',
};

export function Badge({
  tone = 'neutral',
  dot = false,
  className,
  children,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset',
        tones[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
}