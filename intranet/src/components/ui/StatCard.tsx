import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type StatTone = 'navy' | 'gold' | 'green' | 'amber' | 'red' | 'blue';

const toneClasses: Record<StatTone, string> = {
  navy: 'bg-navy text-gold',
  gold: 'bg-gold/20 text-gold-deep',
  green: 'bg-success-soft text-success',
  amber: 'bg-warn-soft text-warn',
  red: 'bg-danger-soft text-danger',
  blue: 'bg-blue-light text-blue',
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'navy',
  footer,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: LucideIcon;
  tone?: StatTone;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10.5px] font-bold uppercase leading-snug tracking-[0.12em] text-muted">
          {label}
        </p>
        <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', toneClasses[tone])}>
          <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
        </span>
      </div>
      <p className="mt-2 font-display text-[26px] font-semibold leading-none text-navy">
        {value}
      </p>
      {hint && <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-muted">{hint}</p>}
      {footer && <div className="mt-3 border-t border-line/80 pt-3">{footer}</div>}
    </div>
  );
}