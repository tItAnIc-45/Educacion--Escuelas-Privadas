import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookMarked,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Megaphone,
  Receipt,
  TrendingUp,
  Users,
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
import {
  getAnnouncementAudience,
  getAnnouncementsForUser,
  getFinanceSummary,
  getOverdueSummary,
  getSection,
  getSectionStats,
} from '@/data/selectors';
import {
  formatDate,
  formatMoney,
  formatPercent,
  greeting,
  termProgress,
} from '@/lib/format';
import { cn } from '@/lib/cn';

export function AdminDashboard() {
  const user = useCurrentUser();
  const data = useDataStore();

  if (!user) return null;

  const finance = getFinanceSummary(data);
  const overdue = getOverdueSummary(data);
  const admission = data.schoolYear.nextAdmission;
  const admissionRequests = data.admissionRequests.length;
  const currentTerm =
    data.schoolYear.terms.find((term) => term.id === data.schoolYear.currentTermId) ?? null;
  const announcements = getAnnouncementsForUser(data, user).slice(0, 4);
  const sectionRows = data.sections.map((section) => ({
    section,
    stats: getSectionStats(data, section.id),
  }));
  const admissionProgress = Math.round((admissionRequests / admission.capacity) * 100);

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={`Panel de dirección · ${currentTerm?.name ?? ''}`}
        title={greeting(user.name)}
        description="Vista global de la comunidad, la cobranza del año y el avance del bimestre en curso."
        actions={
          <>
            <Link to="/admin/anio-escolar" className={buttonStyles('secondary', 'md')}>
              <CalendarDays className="h-4 w-4" />
              Año escolar
            </Link>
            <Link to="/admin/comunicados" className={buttonStyles('primary', 'md')}>
              <Megaphone className="h-4 w-4" />
              Nuevo comunicado
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Comunidad escolar"
          value={data.students.length}
          hint={`${data.teachers.length} docentes · ${data.sections.length} secciones`}
          icon={Users}
          tone="navy"
        />
        <StatCard
          label="Recaudación del año"
          value={formatMoney(finance.paid)}
          hint={`${formatPercent(finance.collectionRate)} del total emitido`}
          icon={Wallet}
          tone="green"
          footer={<ProgressBar value={finance.collectionRate} tone="green" />}
        />
        <StatCard
          label="Morosidad"
          value={formatMoney(finance.overdue)}
          hint={`${overdue.count} cuotas vencidas · ${overdue.rows.length} familias`}
          icon={Receipt}
          tone={finance.overdue > 0 ? 'red' : 'green'}
        />
        <StatCard
          label={`Matrícula ${admission.year}`}
          value={`${admissionRequests}/${admission.capacity}`}
          hint={admission.status}
          icon={GraduationCap}
          tone="gold"
          footer={<ProgressBar value={admissionProgress} tone="gold" />}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="p-4 sm:p-5">
            <CardTitle
              action={
                <Badge tone={overdue.rows.length > 0 ? 'red' : 'green'} dot>
                  {overdue.rows.length} familias
                </Badge>
              }
            >
              Morosidad por estudiante
            </CardTitle>
            {overdue.rows.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Cobranza al día"
                description="No hay cuotas vencidas registradas."
                className="py-7"
              />
            ) : (
              <div className="mt-2 divide-y divide-line">
                {overdue.rows.slice(0, 6).map(({ student, amount, count }) => {
                  const section = getSection(data, student.sectionId);
                  return (
                    <div key={student.id} className="flex items-center gap-3 py-2.5">
                      <Avatar name={student.fullName} color={student.color} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-navy">
                          {student.fullName}
                        </p>
                        <p className="truncate text-[10px] text-muted">
                          {section?.name} · {count} cuota{count === 1 ? '' : 's'} vencida
                          {count === 1 ? '' : 's'}
                        </p>
                      </div>
                      <p className="shrink-0 text-xs font-bold text-danger">{formatMoney(amount)}</p>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="mt-2 flex justify-end">
              <InlineLink to="/admin/finanzas">Ver finanzas</InlineLink>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/admin/anio-escolar">Gestionar</InlineLink>}>
              Avance del año escolar {data.schoolYear.year}
            </CardTitle>
            <div className="mt-3 space-y-4">
              {data.schoolYear.terms.map((term) => {
                const progress = termProgress(term.start, term.end);
                const isCurrent = term.id === data.schoolYear.currentTermId;
                return (
                  <div key={term.id}>
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold text-navy">{term.name}</p>
                        <Badge tone={isCurrent ? 'blue' : term.closed ? 'neutral' : 'amber'}>
                          {isCurrent ? 'En curso' : term.closed ? 'Cerrado' : 'Programado'}
                        </Badge>
                      </div>
                      <p className="text-[10px] text-muted">
                        {formatDate(term.start)} – {formatDate(term.end)}
                      </p>
                    </div>
                    <ProgressBar
                      value={progress}
                      tone={isCurrent ? 'navy' : term.closed ? 'green' : 'amber'}
                    />
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/admin/cursos-horarios">Ver secciones</InlineLink>}>
              Secciones y rendimiento
            </CardTitle>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {sectionRows.map(({ section, stats }) => {
                const tutor = data.teachers.find((teacher) => teacher.id === section.tutorId);
                return (
                  <div key={section.id} className="rounded-xl border border-line/80 bg-cream/40 p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-display text-sm font-semibold text-navy">{section.name}</p>
                      <Badge tone="neutral">{stats.studentCount} alumnos</Badge>
                    </div>
                    <p className="mt-0.5 truncate text-[10px] text-muted">
                      {tutor?.name ?? 'Sin tutor'} · {section.room}
                    </p>
                    <div className="mt-3 flex items-end justify-between gap-2">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                          Promedio
                        </p>
                        <p className="mt-0.5 font-display text-lg font-semibold leading-none text-navy">
                          {stats.average ?? '—'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                          Asistencia
                        </p>
                        <p
                          className={cn(
                            'mt-0.5 text-sm font-bold',
                            stats.attendanceRate >= 90 ? 'text-success' : 'text-warn',
                          )}
                        >
                          {stats.attendanceRate}%
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="relative bg-gradient-to-br from-navy to-navy-light p-4 text-white sm:p-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full bg-gold/15 blur-2xl"
              />
              <div className="relative">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-gold">
                  Admisión {admission.year}
                </p>
                <p className="mt-2 font-display text-2xl font-semibold leading-none">
                  {admissionRequests} solicitudes
                </p>
                <p className="mt-1 text-[11px] text-white/65">
                  de {admission.capacity} vacantes · {admission.status}
                </p>
                <ProgressBar value={admissionProgress} tone="gold" className="mt-4" />
                <Link
                  to="/admin/matricula"
                  className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-gold transition hover:text-white"
                >
                  Gestionar matrícula
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 divide-x divide-line">
              <div className="p-3 text-center">
                <p className="font-display text-lg font-semibold text-navy">{admission.capacity - admissionRequests}</p>
                <p className="text-[9.5px] font-medium text-muted">Vacantes libres</p>
              </div>
              <div className="p-3 text-center">
                <p className="font-display text-lg font-semibold text-navy">{admissionProgress}%</p>
                <p className="text-[9.5px] font-medium text-muted">Ocupación</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle action={<InlineLink to="/admin/comunicados">Ver todos</InlineLink>}>
              Comunicados recientes
            </CardTitle>
            <ul className="mt-2 divide-y divide-line">
              {announcements.map((announcement) => (
                <li key={announcement.id} className="py-2.5">
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gold-50 text-gold-deep">
                      <Megaphone className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[11px] font-semibold leading-snug text-navy">
                        {announcement.title}
                      </p>
                      <p className="mt-0.5 text-[9.5px] text-muted">
                        {formatDate(announcement.date)} ·{' '}
                        {getAnnouncementAudience(data, announcement)} destinatarios
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle>Accesos rápidos</CardTitle>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                { label: 'Año escolar', to: '/admin/anio-escolar', icon: CalendarDays },
                { label: 'Matrícula', to: '/admin/matricula', icon: Users },
                { label: 'Cursos y horarios', to: '/admin/cursos-horarios', icon: BookMarked },
                { label: 'Finanzas', to: '/admin/finanzas', icon: Wallet },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group flex flex-col gap-2 rounded-xl border border-line bg-white p-3 transition hover:border-navy/20 hover:bg-cream/60"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-navy-50 text-navy transition group-hover:bg-gold-50 group-hover:text-gold-deep">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <span className="text-[11px] font-semibold leading-tight text-navy">
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-success-soft text-success">
            <TrendingUp className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
              Pagado del año
            </p>
            <p className="mt-0.5 text-sm font-semibold text-navy">{formatMoney(finance.paid)}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-warn-soft text-warn">
            <Receipt className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
              Por cobrar
            </p>
            <p className="mt-0.5 text-sm font-semibold text-navy">{formatMoney(finance.pending)}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-light text-blue">
            <BookMarked className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
              Total emitido
            </p>
            <p className="mt-0.5 text-sm font-semibold text-navy">{formatMoney(finance.billed)}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}