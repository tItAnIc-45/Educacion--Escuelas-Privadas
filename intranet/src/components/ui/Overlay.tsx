import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';

/**
 * Capa modal reutilizable: cajón lateral, hoja inferior o diálogo centrado.
 * Bloquea el scroll del documento y cierra con Escape.
 */
export function Overlay({
  open,
  onClose,
  children,
  className,
  labelledBy,
  closeLabel = 'Cerrar',
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
  closeLabel?: string;
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <button
        type="button"
        aria-label={closeLabel}
        className="absolute inset-0 h-full w-full cursor-default bg-navy-dark/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className={cn('relative z-10', className)}>{children}</div>
    </div>,
    document.body,
  );
}