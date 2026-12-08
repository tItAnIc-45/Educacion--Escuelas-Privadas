import { Check } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { useDataStore } from '@/store/dataStore';
import { useCurrentUser } from '@/store/authStore';
import { useFamilyStore } from '@/store/familyStore';
import { getGuardianChildren } from '@/data/selectors';
import { cn } from '@/lib/cn';

/** Selector de hijo compartido por todas las vistas de la familia. */
export function ChildTabs({ className }: { className?: string }) {
  const user = useCurrentUser();
  const db = useDataStore();
  const selectedId = useFamilyStore((state) => state.selectedStudentId);
  const selectStudent = useFamilyStore((state) => state.selectStudent);

  if (!user || user.role !== 'familia') return null;
  const children = getGuardianChildren(db, user.profileId);

  return (
    <div
      role="tablist"
      aria-label="Seleccionar hijo"
      className={cn('flex gap-2 overflow-x-auto pb-1', className)}
    >
      {children.map((child) => {
        const section = db.sections.find((item) => item.id === child.sectionId);
        const active = child.id === selectedId;
        return (
          <button
            key={child.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => selectStudent(child.id)}
            className={cn(
              'flex min-w-[190px] shrink-0 items-center gap-3 rounded-2xl border p-3 text-left transition',
              active
                ? 'border-blue/40 bg-blue-light/50 ring-1 ring-blue/20'
                : 'border-line bg-white hover:border-navy/15 hover:bg-navy-50/40',
            )}
          >
            <Avatar name={child.fullName} color={child.color} size="sm" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-navy">{child.fullName}</span>
              <span className="block truncate text-[11px] text-muted">{section?.name} · {child.code}</span>
            </span>
            {active && (
              <span className="ml-auto grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue text-white">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}