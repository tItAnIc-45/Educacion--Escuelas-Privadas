import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export function InlineLink({
  to,
  children,
  className,
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-0.5 whitespace-nowrap text-[11px] font-semibold text-blue underline-offset-2 transition hover:text-navy hover:underline',
        className,
      )}
    >
      {children}
      <ChevronRight className="h-3 w-3" />
    </Link>
  );
}