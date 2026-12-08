import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { useFamilyStore } from '@/store/familyStore';
import { getGuardianChildren, getSection } from '@/data/selectors';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/lib/cn';

export function ChildSwitcher({ className }: { className?: string }) {
  const user = useCurrentUser();
  const data = useDataStore();
  const selectedId = useFamilyStore((state) => state.selectedStudentId);
  const selectStudent = useFamilyStore((state) => state.selectStudent);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointer = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  if (!user || user.role !== 'familia') return null;
  const children = getGuardianChildren(data, user.profileId);
  if (children.length === 0) return null;

  const selected = children.find((child) => child.id === selectedId) ?? children[0];
  const section = getSection(data, selected.sectionId);

  return (
    <div ref={wrapperRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Cambiar de hijo. Viendo a ${selected.fullName}`}
        className="flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-2 pr-2.5 text-left transition hover:border-navy/20 hover:bg-navy-50/60"
      >
        <Avatar name={selected.fullName} color={selected.color} size="xs" />
        <span className="hidden min-w-0 sm:block">
          <span className="block text-[9px] font-bold uppercase leading-none tracking-wider text-muted">
            Viendo a
          </span>
          <span className="mt-0.5 block max-w-[9.5rem] truncate text-[12px] font-semibold leading-none text-navy">
            {selected.firstName} · {section?.name}
          </span>
        </span>
        <ChevronDown
          className={cn('h-3.5 w-3.5 text-muted transition', open && 'rotate-180')}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 z-50 mt-2 w-72 animate-fade-up rounded-2xl border border-line bg-white p-2 shadow-lift"
        >
          <p className="px-2 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
            Cambiar de hijo
          </p>
          {children.map((child) => {
            const childSection = getSection(data, child.sectionId);
            const active = child.id === selected.id;
            return (
              <button
                key={child.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  selectStudent(child.id);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition',
                  active ? 'bg-blue-light' : 'hover:bg-cream',
                )}
              >
                <Avatar name={child.fullName} color={child.color} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-navy">
                    {child.firstName} {child.lastName.split(' ')[0]}
                  </span>
                  <span className="block text-[11px] text-muted">
                    {childSection?.name} · {childSection?.level}
                  </span>
                </span>
                {active && <Check className="h-4 w-4 shrink-0 text-blue" />}
              </button>
            );
          })}
          <p className="border-t border-line px-2 pb-1 pt-2 text-[10px] leading-relaxed text-muted">
            Las notas, la asistencia y los pagos se actualizan al cambiar de hijo.
          </p>
        </div>
      )}
    </div>
  );
}