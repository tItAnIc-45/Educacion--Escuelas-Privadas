import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Overlay } from '@/components/ui/Overlay';
import { cn } from '@/lib/cn';

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}) {
  return (
    <Overlay open={open} onClose={onClose} labelledBy="modal-title" className="m-auto w-full px-3 sm:px-0">
      <div
        className={cn(
          'mx-auto flex max-h-[88vh] w-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-lift',
          width,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 id="modal-title" className="font-display text-base font-semibold text-navy">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-navy-50 hover:text-navy"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-cream/50 px-5 py-3">
            {footer}
          </div>
        )}
      </div>
    </Overlay>
  );
}