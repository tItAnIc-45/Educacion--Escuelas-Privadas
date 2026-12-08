import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardList,
  GraduationCap,
  MapPin,
  Megaphone,
  NotebookPen,
  TrendingUp,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { InlineLink } from '@/components/ui/InlineLink';
import { buttonStyles } from '@/components/ui/Button';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import {
  getAnnouncementsForUser,
  getRecentGrades,
  getSection,
  getSectionSchedule,
  getStudent,
  getStudentAttendance,
  getStudentAverage,
  getUnreadAnnouncementCount,
  getUpcomingTasks,
} from '@/data/selectors';
import { scoreTone } from '@/lib/grades';
import {
  daysUntil,
  dueLabel,
  formatDate,
  formatScore,
  getScheduleTarget,
  greeting,
} from '@/lib/format';
import { cn } from '@/lib/cn';

export function StudentDashboard() {
  const user = useCurrentUser();
  const data = useDataStore();

  if (!user) return null;

  const student = getStudent(data, user.profileId);
  if (!student) return null;

  const section = getSection(data, student.sectionId);
  const average = getStudentAverage(data, student.id);
  const attendance = getStudentAttendance(data, student.id);
  const allTasks = getUpcomingTasks(data, student.id, 50);
  const tasks = allTasks.slice(0, 3);
  const grades = getRecentGrades(data, student.id, 4);
  const announcements = getAnnouncementsForUser(data, user).slice(0, 3);
  const unreadAnnouncements = getUnreadAnnouncementCount(data, user);
  const target = getScheduleTarget();
  const classes = getSectionSchedule(data, student.sectionId, target.day);
  const term = data.schoolYear.terms.find((item) => item.id === data.schoolYear.currentTermId);

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={`Panel del estudiante · ${term?.name ?? ''}`}
        title={greeting(user.name)}
        description={`${section?.name ?? ''} · Código ${student.code}. Revisa tus próximas entregas, tus notas y las novedades del colegio.`}
        actions={
          <>
            <Link to="/alumno/notas" className={buttonStyles('secondary', 'md')}>
              <NotebookPen className="h-4 w-4" />
              Mis notas
            </Link>
            <Link to="/alumno/agenda" className={buttonStyles('primary', 'md')}>
              <ClipboardList className="h-4 w-4" />
              Mi agenda
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Promedio general"
          value={formatScore(average)}
          hint="Promedio ponderado de tus cursos"
          icon={GraduationCap}
          tone="gold"
        />
        <StatCard
          label="Asistencia"
          value={`${attendance.rate}%`}
          hint={`${attendance.tardanza} tardanza${attendance.tardanza === 1 ? '' : 's'} · ${attendance.faltaInjustificada + attendance.faltaJustificada} falta${attendance.faltaInjustificada + attendance.faltaJustificada === 1 ? '' : 's'}`}
          icon={TrendingUp}
          tone="green"
        />
        <StatCard
          label="Tareas por entregar"
          value={allTasks.length}
          hint="Proyectos y fichas del IV bimestre"
          icon={ClipboardList}
          tone="blue"
        />
        <StatCard
          label="Comunicados sin leer"
          value={unreadAnnouncements}
          hint="Avisos que requieren tu lectura"
          icon={Megaphone}
          tone={unreadAnnouncements > 0 ? 'amber' : 'navy'}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/alumno/agenda">Ver agenda</InlineLink>}>
              Próximas entregas
            </CardTitle>
            {tasks.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="No tienes entregas pendientes"
                description="Cuando tus docentes publiquen una tarea, aparecerá aquí con su fecha límite."
                className="py-7"
              />
            ) : (
              <div className="mt-3 space-y-2">
                {tasks.map(({ task, course, teacher }) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 rounded-xl border border-line/80 bg-cream/40 p-3"
                  >
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[10px] font-bold text-white"
                      style={{ backgroundColor: course.color }}
                    >
                      {course.short.slice(0, 3)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-navy">{task.title}</p>
                      <p className="mt-0.5 truncate text-[10.5px] text-muted">
                        {course.name} · {teacher?.name ?? 'Docente'}
                      </p>
                    </div>
                    <Badge tone={daysUntil(task.dueDate) <= 5 ? 'amber' : 'neutral'}>
                      {dueLabel(task.dueDate)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/alumno/notas">Ver todas</InlineLink>}>
              Últimas calificaciones
            </CardTitle>
            <div className="mt-3 divide-y divide-line">
              {grades.map(({ grade, assessment, course, teacher }) => {
                const tone = scoreTone(grade.score);
                return (
                  <div key={grade.id} className="flex items-start gap-3 py-2.5">
                    <span
                      className={cn(
                        'grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display text-sm font-bold',
                        tone === 'high' && 'bg-success-soft text-success',
                        tone === 'mid' && 'bg-blue-light text-blue',
                        tone === 'low' && 'bg-danger-soft text-danger',
                      )}
                    >
                      {formatScore(grade.score)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-navy">
                        {course.name} · {assessment.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[10.5px] text-muted">
                        {grade.feedback ?? `Calificado por ${teacher.name}`}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] text-muted">{formatDate(assessment.date)}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/alumno/horario">Ver horario</InlineLink>}>
              Clases de {target.label.toLowerCase()}
            </CardTitle>
            {!target.isToday && (
              <p className="mt-1 text-[10.5px] text-muted">Hoy no hay clases; esta es tu próxima jornada.</p>
            )}
            <div className="mt-2.5 divide-y divide-line">
              {classes.map(({ slot, course, teacher }) => (
                <div key={slot.id} className="flex items-center gap-2.5 py-2">
                  <span className="w-11 shrink-0 text-[10px] font-bold text-navy">{slot.start}</span>
                  <span
                    className="h-7 w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: course.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-semibold text-navy">{course.short}</p>
                    <p className="flex items-center gap-1 truncate text-[9.5px] text-muted">
                      <MapPin className="h-2.5 w-2.5 shrink-0" />
                      {slot.room}
                    </p>
                  </div>
                  <span className="hidden shrink-0 text-[9.5px] text-muted sm:block">
                    {teacher.name.split(' ')[0]}
                  </span>
                </div>
              ))}
            </div>
            <Link
              to="/alumno/horario"
              className={buttonStyles('ghost', 'sm', 'mt-2 w-full')}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Semana completa
            </Link>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/alumno/anuncios">Tablón</InlineLink>}>
              Avisos del colegio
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
                    <p className="mt-0.5 text-[10px] text-muted">{formatDate(announcement.date)}</p>
                  </div>
                  {announcement.requiresRead && !announcement.readBy.includes(user.id) && (
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}