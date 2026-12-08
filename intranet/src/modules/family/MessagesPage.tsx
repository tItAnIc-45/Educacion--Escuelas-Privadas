import { MessageSquare } from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getGuardianChildren } from '@/data/selectors';
import { getDemoUserIdForProfile, getPerson } from '@/lib/people';
import { PageHeader } from '@/components/ui/PageHeader';
import { Messenger, type Contact } from '@/components/domain/Messenger';

export function MessagesPage() {
  const user = useCurrentUser();
  const db = useDataStore();

  if (!user) return null;

  const children = getGuardianChildren(db, user.profileId);
  const map = new Map<string, { courses: string[]; children: string[] }>();

  for (const child of children) {
    for (const teaching of db.teachings.filter((item) => item.sectionId === child.sectionId)) {
      const teacher = db.teachers.find((item) => item.id === teaching.teacherId);
      const course = db.courses.find((item) => item.id === teaching.courseId);
      if (!teacher || !course) continue;
      const contactId = getDemoUserIdForProfile(teacher.id) ?? teacher.id;
      const current = map.get(contactId) ?? { courses: [], children: [] };
      if (!current.courses.includes(course.short)) current.courses.push(course.short);
      if (!current.children.includes(child.firstName)) current.children.push(child.firstName);
      map.set(contactId, current);
    }
  }

  const contacts: Contact[] = [...map.entries()].map(([id, value]) => {
    const person = getPerson(db, id);
    return {
      id,
      name: person.name,
      subtitle: `${value.courses.join(' · ')} · ${value.children.join(', ')}`,
      color: person.color,
    };
  });

  const adminId = 'u-admin-carmen';
  if (!contacts.some((contact) => contact.id === adminId)) {
    const person = getPerson(db, adminId);
    contacts.push({
      id: adminId,
      name: person.name,
      subtitle: 'Dirección Académica',
      color: person.color,
    });
  }

  contacts.sort((a, b) => a.name.localeCompare(b.name, 'es'));

  return (
    <div>
      <PageHeader
        eyebrow="Familia · Comunicación"
        title="Mensajes y tutoría"
        description="Conversaciones privadas con los docentes de tus hijos y con Dirección Académica."
      />

      <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-blue/15 bg-blue-light/40 px-3.5 py-2.5">
        <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-blue" />
        <p className="text-[11px] leading-relaxed text-ink/80">
          Los mensajes quedan registrados en la intranet. Para temas urgentes de salud o
          seguridad, comunícate directamente con secretaría académica.
        </p>
      </div>

      <Messenger user={user} contacts={contacts} />
    </div>
  );
}