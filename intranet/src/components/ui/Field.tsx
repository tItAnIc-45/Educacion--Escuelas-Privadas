import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const inputStyles =
  'h-10 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink placeholder:text-muted/70 transition focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/15 disabled:bg-navy-50/60';

export const textareaStyles =
  'w-full rounded-xl border border-line bg-white px-3 py-2 text-sm leading-relaxed text-ink placeholder:text-muted/70 transition focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/15';

export const selectStyles = `${inputStyles} pr-8`;

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={htmlFor} className="block text-[11px] font-bold uppercase tracking-wide text-muted">
        {label}
      </label>
      {children}
      {hint && <p className="text-[11px] leading-snug text-muted">{hint}</p>}
    </div>
  );
}