import { useState } from 'react';
import { CheckCheck, ChevronDown, Megaphone } from 'lucide-react';
import type { Announcement, DemoUser } from '@/types';
import { useDataStore } from '@/store/dataStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';

export function AnnouncementList({
  user,
  announcements,
  showSection = true,
}: {
  user: DemoUser;
  announcements: Announcement[];
  showSection?: boolean;
}) {
  const db = useDataStore();
  const confirmAnnouncement = useDataStore((state) => state.confirmAnnouncement);
  const [openId, setOpenId] = useState<string | null>(announcements[0]?.id ?? null);

  if (announcements.length === 0) {
    return (
      <EmptyState
        icon={Megaphone}
        title="Sin comunicados"
        description="Cuando el colegio publique un aviso aparecerá aquí."
      />
    );
  }

  return (
    <div className="space-y-3">
      {announcements.map((announcement) => {
        const open = announcement.id === openId;
        const read = announcement.readBy.includes(user.id);
        const section = announcement.sectionId
          ? db.sections.find((item) => item.id === announcement.sectionId)
          : null;

        return (
          <Card key={announcement.id} className={cn('overflow-hidden', !read && 'ring-1 ring-gold/30')}>
            <button
              type="button"
              onClick={() => setOpenId(open ? null : announcement.id)}
              aria-expanded={open}
              className="flex w-full items-start gap-3 px-4 py-3.5 text-left"
            >
              <span
                className={cn(
                  'mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl',
                  announcement.requiresRead && !read
                    ? 'bg-gold/20 text-gold-deep'
                    : 'bg-navy-50 text-navy',
                )}
              >
                <Megaphone className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold leading-snug text-navy">
                    {announcement.title}
                  </span>
                  {announcement.requiresRead &&
                    (read ? (
                      <Badge tone="green">Leído</Badge>
                    ) : (
                      <Badge tone="gold">Por confirmar</Badge>
                    ))}
                </span>
                {!open && (
                  <span className="mt-0.5 block truncate text-xs text-muted">{announcement.excerpt}</span>
                )}
                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-muted">
                  <span>{formatDate(announcement.date)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{announcement.author}</span>
                  {showSection && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{section ? section.name : 'Todo el colegio'}</span>
                    </>
                  )}
                </span>
              </span>
              <ChevronDown
                className={cn('mt-1 h-4 w-4 shrink-0 text-muted transition', open && 'rotate-180')}
              />
            </button>

            {open && (
              <div className="border-t border-line/70 px-4 pb-4 pt-3">
                <p className="whitespace-pre-line text-xs leading-relaxed text-ink">{announcement.body}</p>
                {announcement.requiresRead && !read && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-cream/70 px-3 py-2.5">
                    <p className="text-[11px] text-muted">
                      Este comunicado requiere confirmación de lectura.
                    </p>
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => confirmAnnouncement(announcement.id, user.id)}
                    >
                      <CheckCheck className="h-4 w-4" /> Confirmar lectura
                    </Button>
                  </div>
                )}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}