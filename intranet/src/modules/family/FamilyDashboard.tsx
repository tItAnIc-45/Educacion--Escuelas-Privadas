import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  FileSignature,
  GraduationCap,
  Megaphone,
  NotebookPen,
  Receipt,
  TrendingUp,
  Wallet,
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
import { useFamilyStore } from '@/store/familyStore';
import {
  getAnnouncementsForUser,
  getGuardianChildren,
  getPendingSlipsForGuardian,
  getRecentAbsences,
  getRecentGrades,
  getSection,
  getStudentAttendance,
  getStudentAverage,
  getStudentBalance,
  getTeacher,
  getUnreadAnnouncementCount,
  getUpcomingTasks,
} from '@/data/selectors';
import { scoreTone } from '@/lib/grades';
import {
  formatDate,
  formatMoney,
  formatScore,
  greeting,
  TODAY_ISO,
} from '@/lib/format';
import { cn } from '@/lib/cn';

interface FamilyAlert {
  id: string;
  icon: LucideIcon;
  iconClass: string;
  title: string;
  body: string;
  href: string;
  cta: string;
}

export function FamilyDashboard() {
  const user = useCurrentUser();
  const data = useDataStore();
  const selectedId = useFamilyStore((state) => state.selectedStudentId);
  const selectStudent = useFamilyStore((state) => state.selectStudent);

  if (!user) return null;

  const children = getGuardianChildren(data, user.profileId);
  if (children.length === 0) return null;

  const child = children.find((item) => item.id === selectedId) ?? children[0];
  const section = getSection(data, child.sectionId);
  const average = getStudentAverage(data, child.id);
  const attendance = getStudentAttendance(data, child.id);
  const balance = getStudentBalance(data, child.id);
  const tasks = getUpcomingTasks(data, child.id, 3);
  const grades = getRecentGrades(data, child.id, 4);
  const absences = getRecentAbsences(data, child.id, 3);
  const slips = getPendingSlipsForGuardian(data, user.profileId).filter(
    (slip) => slip.studentId === child.id,
  );
  const meetings = data.meetings
    .filter(
      (meeting) =>
        meeting.guardianId === user.profileId &&
        meeting.studentId === child.id &&
        meeting.date >= TODAY_ISO,
    )
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const nextMeeting = meetings[0];
  const meetingTeacher = nextMeeting ? getTeacher(data, nextMeeting.teacherId) : null;
  const announcements = getAnnouncementsForUser(data, user).slice(0, 3);
  const unreadAnnouncements = getUnreadAnnouncementCount(data, user);
  const term = data.schoolYear.terms.find((item) => item.id === data.schoolYear.currentTermId);
  const overdueInvoice = balance.pendingInvoices.find((invoice) => invoice.status === 'vencido');
  const nextInvoice =
    balance.pendingInvoices.find((invoice) => invoice.status === 'pendiente') ??
    balance.pendingInvoices[0];

  const alerts: FamilyAlert[] = [];
  if (overdueInvoice) {
    alerts.push({
      id: 'alert-pago',
      icon: Receipt,
      iconClass: 'bg-danger-soft text-danger',
      title: `Pensión de ${overdueInvoice.period.toLowerCase()} vencida`,
      body: `${formatMoney(overdueInvoice.amount)} · venció el ${formatDate(overdueInvoice.dueDate)}.`,
      href: '/familia/pagos',
      cta: 'Regularizar',
    });
  }
  const unjustified = absences.find((absence) => absence.state === 'falta_injustificada');
  if (unjustified) {
    alerts.push({
      id: 'alert-asistencia',
      icon: ClipboardCheck,
      iconClass: 'bg-warn-soft text-warn',
      title: 'Inasistencia sin justificar',
      body: `${child.firstName} · ${formatDate(unjustified.date)}. Puedes adjuntar un documento.`,
      href: '/familia/asistencia',
      cta: 'Justificar',
    });
  }
  if (slips[0]) {
    alerts.push({
      id: 'alert-autorizacion',
      icon: FileSignature,
      iconClass: 'bg-gold-50 text-gold-deep',
      title: 'Autorización pendiente de firma',
      body: `${slips[0].title} · vence el ${formatDate(slips[0].deadline)}.`,
      href: '/familia/tramites',
      cta: 'Firmar',
    });
  }
  if (unreadAnnouncements > 0) {
    alerts.push({
      id: 'alert-comunicados',
      icon: Megaphone,
      iconClass: 'bg-blue-light text-blue',
      title: `${unreadAnnouncements} comunicado${unreadAnnouncements === 1 ? '' : 's'} sin leer`,
      body: 'Hay avisos del colegio que requieren confirmación de lectura.',
      href: '/familia/comunicados',
      cta: 'Leer avisos',
    });
  }

  const absenceCount = attendance.faltaInjustificada + attendance.faltaJustificada;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={`Portal de familias · ${term?.name ?? ''}`}
        title={greeting(user.name)}
        description={`Seguimiento de ${child.fullName} · ${section?.name ?? ''}. Cambia de hijo en cualquier momento sin cerrar sesión.`}
        actions={
          <>
            <Link to="/familia/notas" className={buttonStyles('secondary', 'md')}>
              <NotebookPen className="h-4 w-4" />
              Libreta
            </Link>
            <Link to="/familia/pagos" className={buttonStyles('primary', 'md')}>
              <Wallet className="h-4 w-4" />
              {balance.pending > 0 ? 'Ver pagos' : 'Estado de cuenta'}
            </Link>
          </>
        }
      />

      <Card className="mb-4 p-2 sm:p-2.5">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
          <div className="grid flex-1 gap-1.5 sm:grid-cols-2">
            {children.map((item) => {
              const childSection = getSection(data, item.sectionId);
              const active = item.id === child.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectStudent(item.id)}
                  aria-pressed={active}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition',
                    active
                      ? 'border-blue/25 bg-blue-light'
                      : 'border-transparent hover:border-line hover:bg-cream',
                  )}
                >
                  <Avatar name={item.fullName} color={item.color} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-navy">
                      {item.fullName}
                    </span>
                    <span className="block truncate text-[10.5px] text-muted">
                      {childSection?.name} · {childSection?.grade}
                    </span>
                  </span>
                  {active && (
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="hidden max-w-[9.5rem] px-2 text-right text-[9.5px] leading-snug text-muted lg:block">
            Todo el panel se actualiza según el hijo seleccionado.
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label={`Promedio de ${child.firstName}`}
          value={formatScore(average)}
          hint={`${section?.name ?? ''} · escala 0–20`}
          icon={GraduationCap}
          tone="gold"
        />
        <StatCard
          label="Asistencia del bimestre"
          value={`${attendance.rate}%`}
          hint={`${attendance.tardanza} tardanza${attendance.tardanza === 1 ? '' : 's'} · ${absenceCount} falta${absenceCount === 1 ? '' : 's'}`}
          icon={TrendingUp}
          tone="green"
        />
        <StatCard
          label="Saldo pendiente"
          value={formatMoney(balance.pending)}
          hint={
            balance.overdue > 0
              ? `${formatMoney(balance.overdue)} vencido`
              : nextInvoice
                ? `Próximo vencimiento: ${formatDate(nextInvoice.dueDate)}`
                : 'Sin cuotas pendientes'
          }
          icon={Wallet}
          tone={balance.overdue > 0 ? 'red' : 'amber'}
        />
        <StatCard
          label="Acciones pendientes"
          value={alerts.length}
          hint="Pagos, justificaciones, firmas y avisos"
          icon={AlertTriangle}
          tone={alerts.length > 0 ? 'amber' : 'green'}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="p-4 sm:p-5">
            <CardTitle
              action={
                <Badge tone={alerts.length > 0 ? 'amber' : 'green'}>
                  {alerts.length > 0 ? `${alerts.length} pendientes` : 'Todo en orden'}
                </Badge>
              }
            >
              Alertas de {child.firstName}
            </CardTitle>
            {alerts.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Sin alertas por ahora"
                description="Los pagos, justificaciones y comunicados están al día."
                className="py-7"
              />
            ) : (
              <div className="mt-2 divide-y divide-line">
                {alerts.map((alert) => (
                  <Link
                    key={alert.id}
                    to={alert.href}
                    className="group flex items-center gap-3 py-3 transition hover:bg-cream/50"
                  >
                    <span
                      className={cn(
                        'grid h-9 w-9 shrink-0 place-items-center rounded-xl',
                        alert.iconClass,
                      )}
                    >
                      <alert.icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-navy">{alert.title}</span>
                      <span className="mt-0.5 block text-[10.5px] leading-snug text-muted">
                        {alert.body}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-[10.5px] font-semibold text-blue">
                      {alert.cta}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="p-4 sm:p-5">
              <CardTitle action={<InlineLink to="/familia/notas">Ver notas</InlineLink>}>
                Últimas notas
              </CardTitle>
              <div className="mt-2 divide-y divide-line">
                {grades.map(({ grade, assessment, course }) => {
                  const tone = scoreTone(grade.score);
                  return (
                    <div key={grade.id} className="flex items-center gap-2.5 py-2.5">
                      <span
                        className={cn(
                          'grid h-9 w-9 shrink-0 place-items-center rounded-lg font-display text-[12px] font-bold',
                          tone === 'high' && 'bg-success-soft text-success',
                          tone === 'mid' && 'bg-blue-light text-blue',
                          tone === 'low' && 'bg-danger-soft text-danger',
                        )}
                      >
                        {formatScore(grade.score)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11.5px] font-semibold text-navy">{course.name}</p>
                        <p className="truncate text-[10px] text-muted">{assessment.title}</p>
                      </div>
                      <span className="shrink-0 text-[9.5px] text-muted">
                        {formatDate(assessment.date)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-4 sm:p-5">
              <CardTitle action={<InlineLink to="/familia/tareas">Ver tareas</InlineLink>}>
                Tareas pendientes
              </CardTitle>
              {tasks.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="Sin tareas pendientes"
                  description="Las entregas de tu hijo están al día."
                  className="py-6"
                />
              ) : (
                <div className="mt-2 divide-y divide-line">
                  {tasks.map(({ task, course }) => (
                    <div key={task.id} className="flex items-start gap-2.5 py-2.5">
                      <span
                        className="mt-1 h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: course.color }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[11.5px] font-semibold leading-snug text-navy">
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-[10px] text-muted">
                          {course.short} · vence {formatDate(task.dueDate)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>

        <div className="space-y-4">
          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/familia/pagos">Estado de cuenta</InlineLink>}>
              Finanzas
            </CardTitle>
            <div className="mt-3 flex items-end justify-between gap-3">
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
                  Saldo pendiente
                </p>
                <p className="mt-1 font-display text-2xl font-semibold leading-none text-navy">
                  {formatMoney(balance.pending)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9.5px] font-bold uppercase tracking-wider text-muted">Vencido</p>
                <p
                  className={cn(
                    'mt-1 text-sm font-bold',
                    balance.overdue > 0 ? 'text-danger' : 'text-success',
                  )}
                >
                  {formatMoney(balance.overdue)}
                </p>
              </div>
            </div>
            <ProgressBar
              className="mt-4"
              label="Pagado del año escolar"
              value={balance.billed === 0 ? 100 : (balance.paid / balance.billed) * 100}
              tone="green"
            />
            {nextInvoice && (
              <div className="mt-3 rounded-xl bg-warn-soft/70 px-3 py-2 text-[10.5px] leading-relaxed text-warn">
                Próxima cuota: {nextInvoice.period} · {formatMoney(nextInvoice.amount)} ·{' '}
                {formatDate(nextInvoice.dueDate)}
              </div>
            )}
            <Link to="/familia/pagos" className={buttonStyles('secondary', 'md', 'mt-3 w-full')}>
              Ver estado de cuenta
            </Link>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/familia/citas">Citas</InlineLink>}>
              Próxima reunión
            </CardTitle>
            {nextMeeting && meetingTeacher ? (
              <div className="mt-3">
                <div className="flex items-center gap-3 rounded-xl bg-cream/70 p-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-white">
                    <CalendarClock className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-navy">
                      {formatDate(nextMeeting.date)} · {nextMeeting.time}
                    </p>
                    <p className="truncate text-[10.5px] text-muted">
                      {meetingTeacher.name} · {nextMeeting.mode}
                    </p>
                  </div>
                  <Badge tone={nextMeeting.status === 'confirmada' ? 'green' : 'amber'}>
                    {nextMeeting.status}
                  </Badge>
                </div>
                <p className="mt-2 line-clamp-2 text-[10.5px] leading-relaxed text-muted">
                  {nextMeeting.reason}
                </p>
              </div>
            ) : (
              <EmptyState
                icon={CalendarClock}
                title="Sin reuniones agendadas"
                description="Puedes solicitar una entrevista con la tutoría."
                className="py-6"
              />
            )}
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/familia/comunicados">Ver todos</InlineLink>}>
              Comunicados
            </CardTitle>
            <ul className="mt-2 divide-y divide-line">
              {announcements.map((announcement) => (
                <li key={announcement.id} className="flex gap-2.5 py-2.5">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gold-50 text-gold-deep">
                    <Megaphone className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[11px] font-semibold leading-snug text-navy">
                      {announcement.title}
                    </p>
                    <p className="mt-0.5 text-[9.5px] text-muted">{formatDate(announcement.date)}</p>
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