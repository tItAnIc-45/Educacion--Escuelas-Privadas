import { useState } from 'react';
import { CheckCheck, Megaphone, School, Users } from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getAnnouncementsForUser, getSection, getStudent } from '@/data/selectors';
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

  const student = getStudent(db, user.profileId);
  const section = student ? getSection(db, student.sectionId) : null;
  const announcements = getAnnouncementsForUser(db, user);

  const pending = announcements.filter(
    (announcement) => announcement.requiresRead && !announcement.readBy.includes(user.id),
  );
  const global = announcements.filter((announcement) => announcement.scope === 'global');
  const own = announcements.filter((announcement) => announcement.scope === 'seccion');

  const filtered =
    tab === 'pendientes'
      ? pending
      : tab === 'globales'
        ? global
        : tab === 'seccion'
          ? own
          : announcements;

  return (
    <div>
      <PageHeader
        eyebrow="Alumno · Tablón"
        title="Anuncios del colegio"
        description="Comunicados de Dirección y de tu sección. Los avisos marcados requieren confirmación de lectura."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <StatCard
          label="Por confirmar"
          value={pending.length}
          hint="Avisos que aún no marcas como leídos"
          icon={CheckCheck}
          tone={pending.length > 0 ? 'gold' : 'green'}
        />
        <StatCard
          label="Todo el colegio"
          value={global.length}
          hint="Comunicados de Dirección Académica"
          icon={School}
          tone="blue"
        />
        <StatCard
          label={section ? `Sección ${section.name}` : 'Tu sección'}
          value={own.length}
          hint="Avisos de tutoría y docentes del aula"
          icon={Users}
          tone="navy"
        />
      </div>

      <Card className="mt-4 p-4 sm:p-5">
        <Tabs
          className="mb-4 flex-nowrap overflow-x-auto"
          items={[
            { value: 'todos', label: 'Todos', count: announcements.length },
            { value: 'pendientes', label: 'Por confirmar', count: pending.length },
            { value: 'globales', label: 'Del colegio', count: global.length },
            { value: 'seccion', label: section?.name ?? 'Sección', count: own.length },
          ]}
          value={tab}
          onChange={setTab}
          ariaLabel="Filtrar comunicados"
        />

        {filtered.length === 0 ? (
          <div className="py-2">
            <AnnouncementList user={user} announcements={[]} />
          </div>
        ) : (
          <AnnouncementList user={user} announcements={filtered} />
        )}
      </Card>

      <p className="mt-3 flex items-center gap-1.5 text-[10.5px] text-muted">
        <Megaphone className="h-3.5 w-3.5" /> Confirma la lectura de los comunicados marcados
        para que tutoría registre la recepción.
      </p>
    </div>
  );
}