import { Link } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  GraduationCap,
  MapPin,
  Megaphone,
  TrendingUp,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { InlineLink } from '@/components/ui/InlineLink';
import { buttonStyles } from '@/components/ui/Button';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import {
  getAnnouncementsForUser,
  getSectionStats,
  getTeacherOverview,
  getTeacherSchedule,
} from '@/data/selectors';
import {
  formatDate,
  formatRelative,
  formatScore,
  getScheduleTarget,
  greeting,
  termProgress,
} from '@/lib/format';

export function TeacherDashboard() {
  const user = useCurrentUser();
  const data = useDataStore();

  if (!user) return null;

  const teacher = data.teachers.find((item) => item.id === user.profileId);
  const overview = getTeacherOverview(data, user.profileId);
  const tutorSection = overview.tutoredSection;
  const tutorStats = tutorSection ? getSectionStats(data, tutorSection.id) : null;
  const target = getScheduleTarget();
  const classes = getTeacherSchedule(data, user.profileId, target.day);
  const pending = overview.pendingSubmissions;
  const announcements = getAnnouncementsForUser(data, user).slice(0, 3);
  const term = data.schoolYear.terms.find((item) => item.id === data.schoolYear.currentTermId);
  const sectionNames = overview.sections.map((section) => section.name).join(' · ');

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={`Panel docente · ${term?.name ?? ''}`}
        title={greeting(user.name)}
        description={`${teacher?.specialty ?? 'Docente'} · Tutoría ${tutorSection?.name ?? '—'}. Revisa tus clases, entregas pendientes y novedades de la semana.`}
        actions={
          <>
            <Link to="/docente/asistencia" className={buttonStyles('secondary', 'md')}>
              <ClipboardCheck className="h-4 w-4" />
              Asistencia
            </Link>
            <Link to="/docente/tareas" className={buttonStyles('primary', 'md')}>
              <ClipboardList className="h-4 w-4" />
              Revisar tareas
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Alumnos a cargo"
          value={overview.students.length}
          hint={sectionNames}
          icon={Users}
          tone="navy"
        />
        <StatCard
          label="Entregas por revisar"
          value={pending.length}
          hint="Fichas y proyectos esperando retroalimentación"
          icon={ClipboardList}
          tone="amber"
        />
        <StatCard
          label={`Asistencia ${tutorSection?.name ?? ''}`}
          value={`${tutorStats?.attendanceRate ?? 100}%`}
          hint="Registro de asistencia del bimestre en tu tutoría"
          icon={TrendingUp}
          tone="green"
        />
        <StatCard
          label="Promedio de la tutoría"
          value={formatScore(tutorStats?.average)}
          hint="Escala vigesimal 0–20 · todas las áreas"
          icon={GraduationCap}
          tone="gold"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/docente/horario">Ver horario</InlineLink>}>
              Clases de {target.label.toLowerCase()}
            </CardTitle>
            {!target.isToday && (
              <p className="mt-1 text-[11px] text-muted">
                Hoy no hay jornada escolar; mostramos la programación del {target.label.toLowerCase()}.
              </p>
            )}
            <div className="mt-3 divide-y divide-line">
              {classes.length === 0 && (
                <p className="py-4 text-xs text-muted">No tienes clases programadas para este día.</p>
              )}
              {classes.map(({ slot, course, section }) => (
                <div key={slot.id} className="flex items-center gap-3 py-2.5">
                  <div className="w-14 shrink-0 text-right">
                    <p className="text-[11px] font-bold text-navy">{slot.start}</p>
                    <p className="text-[9.5px] text-muted">{slot.end}</p>
                  </div>
                  <span
                    className="h-9 w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: course.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-navy">{course.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {slot.room}
                    </p>
                  </div>
                  <Badge tone="neutral">{section.name}</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle
              action={<InlineLink to="/docente/tareas">Ver todas</InlineLink>}
            >
              <span className="flex items-center gap-2">
                Entregas por revisar
                <Badge tone="gold">{pending.length}</Badge>
              </span>
            </CardTitle>
            {pending.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Todo al día"
                description="No tienes entregas pendientes de retroalimentación."
                className="py-7"
              />
            ) : (
              <div className="mt-2 divide-y divide-line">
                {pending.slice(0, 4).map(({ submission, task, student, course }) => (
                  <div key={submission.id} className="flex items-center gap-3 py-2.5">
                    <Avatar name={student.fullName} color={student.color} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-navy">{student.fullName}</p>
                      <p className="mt-0.5 truncate text-[10.5px] text-muted">
                        {task.title} · {course.short}
                      </p>
                    </div>
                    <span className="hidden shrink-0 text-[10px] text-muted sm:block">
                      {submission.submittedAt ? formatRelative(submission.submittedAt) : ''}
                    </span>
                    <Link
                      to="/docente/tareas"
                      className={buttonStyles('secondary', 'sm', 'shrink-0')}
                    >
                      Revisar
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/docente/libreta">Libreta</InlineLink>}>
              Tutoría {tutorSection?.name ?? ''}
            </CardTitle>
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-cream/70 p-3">
              <div>
                <p className="font-display text-2xl font-semibold leading-none text-navy">
                  {tutorStats?.studentCount ?? 0}
                </p>
                <p className="mt-1 text-[10.5px] text-muted">estudiantes matriculados</p>
              </div>
              <Badge tone="green">Promedio {formatScore(tutorStats?.average)}</Badge>
            </div>
            <ProgressBar
              className="mt-4"
              label="Asistencia del bimestre"
              value={tutorStats?.attendanceRate ?? 100}
              tone="green"
            />
            <ProgressBar
              className="mt-3"
              label={`Avance del ${term?.name ?? 'bimestre'}`}
              value={termProgress(term?.start ?? '2026-10-05', term?.end ?? '2026-12-18')}
              tone="gold"
            />
            <Link
              to="/docente/asistencia"
              className={buttonStyles('secondary', 'md', 'mt-4 w-full')}
            >
              <CalendarDays className="h-4 w-4" />
              Gestionar asistencia
            </Link>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/docente/mensajes">Mensajes</InlineLink>}>
              Comunicados recientes
            </CardTitle>
            <ul className="mt-2 divide-y divide-line">
              {announcements.map((announcement) => (
                <li key={announcement.id} className="flex gap-2.5 py-2.5">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gold-50 text-gold-deep">
                    <Megaphone className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-[11.5px] font-semibold leading-snug text-navy">
                      {announcement.title}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted">
                      {formatDate(announcement.date)} · {announcement.author.split('·')[0].trim()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}