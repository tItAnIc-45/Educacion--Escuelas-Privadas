import { CalendarDays, GraduationCap, MapPin } from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import {
  getSection,
  getSectionSchedule,
  getStudent,
  getUpcomingAssessments,
} from '@/data/selectors';
import { formatDate, getScheduleTarget } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { WeekSchedule, type WeekSlot } from '@/components/domain/WeekSchedule';

const DAYS = [1, 2, 3, 4, 5];

export function SchedulePage() {
  const user = useCurrentUser();
  const db = useDataStore();

  if (!user) return null;

  const student = getStudent(db, user.profileId);
  if (!student) return null;

  const section = getSection(db, student.sectionId);
  const target = getScheduleTarget();

  const slots: WeekSlot[] = [];
  for (const day of DAYS) {
    for (const row of getSectionSchedule(db, student.sectionId, day)) {
      slots.push({
        id: row.slot.id,
        day,
        start: row.slot.start,
        end: row.slot.end,
        title: row.course.name,
        subtitle: row.teacher.name,
        room: row.slot.room,
        color: row.course.color,
      });
    }
  }

  const teacherRows = db.teachings
    .filter((teaching) => teaching.sectionId === student.sectionId)
    .map((teaching) => ({
      teacher: db.teachers.find((item) => item.id === teaching.teacherId),
      course: db.courses.find((item) => item.id === teaching.courseId),
    }))
    .filter(
      (row): row is { teacher: NonNullable<typeof row.teacher>; course: NonNullable<typeof row.course> } =>
        Boolean(row.teacher && row.course),
    );

  const byTeacher = new Map<string, { teacher: (typeof teacherRows)[number]['teacher']; courses: string[] }>();
  for (const row of teacherRows) {
    const current = byTeacher.get(row.teacher.id) ?? { teacher: row.teacher, courses: [] };
    current.courses.push(row.course.short);
    byTeacher.set(row.teacher.id, current);
  }
  const teachers = [...byTeacher.values()].sort((a, b) =>
    a.teacher.name.localeCompare(b.teacher.name, 'es'),
  );

  const upcoming = getUpcomingAssessments(db, student.sectionId).slice(0, 5);
  const term = db.schoolYear.terms.find((item) => item.id === db.schoolYear.currentTermId);

  return (
    <div>
      <PageHeader
        eyebrow="Alumno · Semana"
        title="Horario semanal"
        description={`${section?.name ?? ''} · ${section?.grade ?? ''}. Bloques de clase, aulas y docentes del IV bimestre.`}
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="p-4">
          <CardTitle
            className="mb-3"
            action={<Badge tone="blue">{target.label === 'Hoy' ? 'Hoy' : target.label}</Badge>}
          >
            Semana de clases
          </CardTitle>
          <WeekSchedule slots={slots} />
          <p className="mt-3 flex items-center gap-1.5 text-[10.5px] text-muted">
            <MapPin className="h-3 w-3" /> Los talleres y Educación Física se dictan en espacios
            especializados fuera del aula.
          </p>
        </Card>

        <div className="space-y-4">
          <Card className="p-4">
            <CardTitle className="mb-3">Próximas evaluaciones</CardTitle>
            {upcoming.length === 0 ? (
              <p className="text-xs text-muted">No hay evaluaciones programadas por ahora.</p>
            ) : (
              <ul className="space-y-2.5">
                {upcoming.map(({ assessment, course }) => (
                  <li key={assessment.id} className="flex items-start gap-2.5">
                    <span
                      className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[9px] font-bold text-white"
                      style={{ backgroundColor: course.color }}
                    >
                      {course.short.slice(0, 2)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[11.5px] font-semibold text-navy">
                        {assessment.title}
                      </p>
                      <p className="text-[10.5px] text-muted">{course.name}</p>
                      <p className="text-[10px] text-muted">
                        {formatDate(assessment.date)} · peso {assessment.weight}%
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-4">
            <CardTitle className="mb-3">Tus docentes</CardTitle>
            <ul className="space-y-2.5">
              {teachers.map(({ teacher, courses }) => (
                <li key={teacher.id} className="flex items-start gap-2.5">
                  <Avatar name={teacher.name} color={teacher.color} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-semibold text-navy">{teacher.name}</p>
                    <p className="truncate text-[10px] text-muted">{courses.join(' · ')}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="bg-navy p-4 text-white">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-gold">
              <GraduationCap className="h-4 w-4" /> {term?.name ?? 'IV bimestre'}
            </p>
            <p className="mt-1.5 font-display text-sm font-semibold">
              {formatDate(term?.start ?? '2026-10-05')} — {formatDate(term?.end ?? '2026-12-18')}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[10.5px] text-white/70">
              <CalendarDays className="h-3.5 w-3.5" /> Cierre de notas el 18 de diciembre
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}