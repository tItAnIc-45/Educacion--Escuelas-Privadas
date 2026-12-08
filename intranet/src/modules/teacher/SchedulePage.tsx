import { CalendarDays, GraduationCap, NotebookPen } from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getSectionStats, getTeacherOverview, getTeacherSchedule } from '@/data/selectors';
import { formatDate, formatScore, TODAY_ISO } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { WeekSchedule, type WeekSlot } from '@/components/domain/WeekSchedule';
import { InlineLink } from '@/components/ui/InlineLink';

const DAYS = [1, 2, 3, 4, 5];

export function SchedulePage() {
  const user = useCurrentUser();
  const db = useDataStore();

  if (!user) return null;

  const overview = getTeacherOverview(db, user.profileId);
  const slots: WeekSlot[] = [];
  for (const day of DAYS) {
    for (const row of getTeacherSchedule(db, user.profileId, day)) {
      slots.push({
        id: row.slot.id,
        day,
        start: row.slot.start,
        end: row.slot.end,
        title: row.course.name,
        subtitle: `${row.section.name} · ${row.section.room}`,
        room: row.slot.room,
        color: row.course.color,
      });
    }
  }

  const assessmentRows = db.assessments
    .filter((assessment) => {
      const teaching = db.teachings.find((item) => item.id === assessment.teachingId);
      return teaching?.teacherId === user.profileId && assessment.date >= TODAY_ISO;
    })
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5)
    .map((assessment) => {
      const teaching = db.teachings.find((item) => item.id === assessment.teachingId);
      const course = teaching ? db.courses.find((item) => item.id === teaching.courseId) : null;
      const section = teaching ? db.sections.find((item) => item.id === teaching.sectionId) : null;
      return { assessment, course, section };
    });

  const tutored = overview.tutoredSection;
  const tutoredStats = tutored ? getSectionStats(db, tutored.id) : null;

  return (
    <div>
      <PageHeader
        eyebrow="Docente · Semana"
        title="Horario y agenda"
        description="Tus bloques de clase por sección, las próximas evaluaciones y el resumen de tu tutoría."
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="p-4">
          <CardTitle className="mb-3" action={<Badge tone="blue">IV bimestre</Badge>}>
            Semana de clases
          </CardTitle>
          <WeekSchedule slots={slots} />
        </Card>

        <div className="space-y-4">
          <Card className="p-4">
            <CardTitle
              className="mb-3"
              action={<InlineLink to="/docente/libreta">Libreta</InlineLink>}
            >
              Próximas evaluaciones
            </CardTitle>
            {assessmentRows.length === 0 ? (
              <p className="text-xs text-muted">No hay evaluaciones programadas por ahora.</p>
            ) : (
              <ul className="space-y-2.5">
                {assessmentRows.map(({ assessment, course, section }) => (
                  <li key={assessment.id} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gold/15 text-gold-deep">
                      <NotebookPen className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[11.5px] font-semibold text-navy">{assessment.title}</p>
                      <p className="text-[10.5px] text-muted">
                        {course?.name} · {section?.name}
                      </p>
                      <p className="text-[10px] text-muted">
                        {formatDate(assessment.date)} · peso {assessment.weight}%
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {tutored && tutoredStats && (
            <Card className="p-4">
              <CardTitle className="mb-3">Tutoría {tutored.name}</CardTitle>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-cream/70 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Promedio</p>
                  <p className="mt-0.5 text-lg font-semibold text-navy">{formatScore(tutoredStats.average)}</p>
                </div>
                <div className="rounded-xl bg-cream/70 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Asistencia</p>
                  <p className="mt-0.5 text-lg font-semibold text-navy">{tutoredStats.attendanceRate}%</p>
                </div>
              </div>
              <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-muted">
                <GraduationCap className="h-3.5 w-3.5" /> {tutoredStats.studentCount} estudiantes a tu cargo
              </p>
              <div className="mt-2 flex gap-2">
                <InlineLink to="/docente/asistencia">Asistencia</InlineLink>
                <InlineLink to="/docente/incidencias">Incidencias</InlineLink>
              </div>
            </Card>
          )}

          <Card className="bg-navy p-4 text-white">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-gold">
              <CalendarDays className="h-4 w-4" /> Cierre del bimestre
            </p>
            <p className="mt-1.5 font-display text-sm font-semibold">
              {formatDate(db.schoolYear.terms.find((term) => term.id === db.schoolYear.currentTermId)?.end ?? '2026-12-18')}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-white/70">
              Recuerda registrar las evaluaciones pendientes antes del cierre de la libreta.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}