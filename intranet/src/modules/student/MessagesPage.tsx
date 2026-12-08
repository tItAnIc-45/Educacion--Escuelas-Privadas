import { MessageSquare } from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getStudent } from '@/data/selectors';
import { getDemoUserIdForProfile, getPerson } from '@/lib/people';
import { PageHeader } from '@/components/ui/PageHeader';
import { Messenger, type Contact } from '@/components/domain/Messenger';

export function MessagesPage() {
  const user = useCurrentUser();
  const db = useDataStore();

  if (!user) return null;

  const student = getStudent(db, user.profileId);
  if (!student) return null;

  const map = new Map<string, { courses: string[] }>();
  for (const teaching of db.teachings.filter((item) => item.sectionId === student.sectionId)) {
    const teacher = db.teachers.find((item) => item.id === teaching.teacherId);
    const course = db.courses.find((item) => item.id === teaching.courseId);
    if (!teacher || !course) continue;
    const contactId = getDemoUserIdForProfile(teacher.id) ?? teacher.id;
    const current = map.get(contactId) ?? { courses: [] };
    if (!current.courses.includes(course.short)) current.courses.push(course.short);
    map.set(contactId, current);
  }

  const contacts: Contact[] = [...map.entries()]
    .map(([id, value]) => {
      const person = getPerson(db, id);
      return {
        id,
        name: person.name,
        subtitle: value.courses.join(' · '),
        color: person.color,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));

  return (
    <div>
      <PageHeader
        eyebrow="Alumno · Comunicación"
        title="Mensajes a docentes"
        description="Conversaciones privadas con los docentes de tu sección. Las respuestas llegan al centro de notificaciones."
      />

      <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-blue/15 bg-blue-light/40 px-3.5 py-2.5">
        <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-blue" />
        <p className="text-[11px] leading-relaxed text-ink/80">
          Usa este canal para consultas académicas. Para situaciones personales, acude a tu
          tutoría o al departamento psicopedagógico.
        </p>
      </div>

      <Messenger user={user} contacts={contacts} />
    </div>
  );
}