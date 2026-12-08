import { useState } from 'react';
import { CheckCheck, Megaphone, School } from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getAnnouncementsForUser, getGuardianChildren } from '@/data/selectors';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatCard } from '@/components/ui/StatCard';
import { AnnouncementList } from '@/components/domain/AnnouncementList';

export function AnnouncementsPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const [tab, setTab] = useState('todos');

  if (!user) return null;

  const children = getGuardianChildren(db, user.profileId);
  const announcements = getAnnouncementsForUser(db, user);
  const pending = announcements.filter(
    (announcement) => announcement.requiresRead && !announcement.readBy.includes(user.id),
  );
  const global = announcements.filter((announcement) => announcement.scope === 'global');

  const forChild = (childId: string) => {
    const child = children.find((item) => item.id === childId);
    if (!child) return announcements;
    return announcements.filter(
      (announcement) =>
        announcement.scope === 'global' || announcement.sectionId === child.sectionId,
    );
  };

  const filtered =
    tab === 'pendientes'
      ? pending
      : children.some((child) => child.id === tab)
        ? forChild(tab)
        : announcements;

  return (
    <div>
      <PageHeader
        eyebrow="Familia · Comunicación"
        title="Comunicados"
        description="Avisos de Dirección y de las secciones de tus hijos. Confirma la lectura de los comunicados oficiales."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <StatCard
          label="Por confirmar"
          value={pending.length}
          hint="Comunicados que requieren tu lectura"
          icon={CheckCheck}
          tone={pending.length > 0 ? 'gold' : 'green'}
        />
        <StatCard
          label="Del colegio"
          value={global.length}
          hint="Avisos generales de Dirección"
          icon={School}
          tone="blue"
        />
        <StatCard
          label="Total recibidos"
          value={announcements.length}
          hint={`Incluye las secciones de ${children.map((child) => child.firstName).join(' y ')}`}
          icon={Megaphone}
          tone="navy"
        />
      </div>

      <Card className="mt-4 p-4 sm:p-5">
        <Tabs
          className="mb-4 flex-nowrap overflow-x-auto"
          items={[
            { value: 'todos', label: 'Todos', count: announcements.length },
            { value: 'pendientes', label: 'Por confirmar', count: pending.length },
            ...children.map((child) => ({
              value: child.id,
              label: child.firstName,
              count: forChild(child.id).length,
            })),
          ]}
          value={tab}
          onChange={setTab}
          ariaLabel="Filtrar comunicados por hijo"
        />

        {filtered.length === 0 ? (
          <AnnouncementList user={user} announcements={[]} />
        ) : (
          <AnnouncementList user={user} announcements={filtered} />
        )}
      </Card>
    </div>
  );
}