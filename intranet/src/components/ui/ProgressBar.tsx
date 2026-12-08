import { cn } from '@/lib/cn';

const tones = {
  navy: 'bg-navy',
  gold: 'bg-gold',
  green: 'bg-success',
  amber: 'bg-warn',
  red: 'bg-danger',
  blue: 'bg-blue',
};

export function ProgressBar({
  value,
  tone = 'navy',
  label,
  className,
}: {
  value: number;
  tone?: keyof typeof tones;
  label?: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={className}>
      {label && (
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-muted">
          <span>{label}</span>
          <span className="font-semibold text-navy">{Math.round(clamped)}%</span>
        </div>
      )}
      <div
        className="h-2 overflow-hidden rounded-full bg-navy-50"
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn('h-full rounded-full transition-all duration-500', tones[tone])}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}