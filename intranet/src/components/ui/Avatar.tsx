import { cn } from '@/lib/cn';
import { initials } from '@/lib/format';

const sizes = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-16 w-16 text-lg',
};

export function Avatar({
  name,
  color = '#0d4c92',
  size = 'md',
  className,
}: {
  name: string;
  color?: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: color }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold tracking-wide text-white ring-2 ring-white/20',
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}