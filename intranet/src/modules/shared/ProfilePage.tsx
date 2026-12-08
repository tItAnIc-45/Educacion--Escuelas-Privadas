import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Check,
  GraduationCap,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  NotebookPen,
  Phone,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { ROLE_META } from '@/components/layout/nav';
import { useAuthStore, useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { DEMO_PASSWORD, DEMO_USERS } from '@/data/demoUsers';
import {
  getGuardian,
  getGuardianChildren,
  getSection,
  getStudent,
  getStudentAverage,
} from '@/data/selectors';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { Course } from '@/types';

export function ProfilePage() {
  const user = useCurrentUser();
  const data = useDataStore();
  const resetDemoData = useDataStore((state) => state.resetDemoData);
  const loginAs = useAuthStore((state) => state.loginAs);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const [resetDone, setResetDone] = useState(false);

  if (!user) return null;

  const roleMeta = ROLE_META[user.role];
  const teacher = data.teachers.find((item) => item.id === user.profileId) ?? null;
  const student = user.role === 'alumno' ? getStudent(data, user.profileId) : null;
  const guardian = user.role === 'familia' ? getGuardian(data, user.profileId) : null;
  const children = guardian ? getGuardianChildren(data, guardian.id) : [];
  const studentSection = student ? getSection(data, student.sectionId) : null;
  const studentAverage = student ? getStudentAverage(data, student.id) : null;
  const taughtCourses = data.teachings
    .filter((teaching) => teaching.teacherId === user.profileId)
    .map((teaching) => data.courses.find((course) => course.id === teaching.courseId))
    .filter((course): course is Course => Boolean(course))
    .filter((course, index, list) => list.findIndex((item) => item.id === course.id) === index);
  const tutorSection = data.sections.find((section) => section.tutorId === user.profileId) ?? null;

  const handleSwitch = (userId: string) => {
    loginAs(userId);
    const target = DEMO_USERS.find((item) => item.id === userId);
    if (target) navigate(ROLE_META[target.role].home);
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      'Se restablecerán los datos de demostración: asistencia, notas, pagos y mensajes volverán al estado inicial. ¿Continuar?',
    );
    if (!confirmed) return;
    resetDemoData();
    setResetDone(true);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Cuenta de demostración"
        title="Mi perfil"
        description="Datos de la cuenta activa, información vinculada al perfil y accesos de prueba."
        actions={
          <Button variant="secondary" size="md" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="relative bg-gradient-to-br from-navy to-navy-light px-5 pb-5 pt-6 text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full bg-gold/15 blur-2xl"
              />
              <div className="relative flex flex-col items-center text-center">
                <Avatar name={user.name} color={user.color} size="xl" className="ring-4 ring-white/15" />
                <h2 className="mt-3 font-display text-lg font-semibold leading-tight text-white">{user.name}</h2>
                <p className="mt-0.5 text-[11px] text-white/65">{user.title}</p>
                <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10.5px] font-semibold text-gold ring-1 ring-inset ring-white/15">
                  <roleMeta.icon className="h-3 w-3" />
                  {roleMeta.label}
                </span>
              </div>
            </div>
            <div className="space-y-2.5 p-4 text-xs">
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-muted" />
                <span className="truncate text-ink">{user.email}</span>
              </div>
              {guardian && (
                <>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-muted" />
                    <span className="text-ink">{guardian.phone}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                    <span className="leading-relaxed text-ink">{guardian.address}</span>
                  </div>
                </>
              )}
              {student && (
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="h-4 w-4 shrink-0 text-muted" />
                  <span className="text-ink">
                    {studentSection?.name} · {student.code}
                  </span>
                </div>
              )}
              {teacher && (
                <div className="flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4 shrink-0 text-muted" />
                  <span className="text-ink">{teacher.specialty}</span>
                </div>
              )}
              {user.role === 'admin' && (
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-muted" />
                  <span className="text-ink">Acceso administrativo completo</span>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle>Sesión de demostración</CardTitle>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              Las cuentas comparten la clave <strong className="text-navy">{DEMO_PASSWORD}</strong>.
              Los datos viven en este navegador (localStorage), no en un servidor.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              <Button variant="secondary" size="md" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" />
                Restablecer datos demo
              </Button>
              <Button variant="ghost" size="md" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Salir de la intranet
              </Button>
            </div>
            {resetDone && (
              <p className="mt-3 rounded-lg bg-success-soft px-3 py-2 text-[11px] font-medium text-success">
                Datos restablecidos. La próxima visita mostrará la información inicial.
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <Card className="p-4 sm:p-5">
            <CardTitle>Información de la cuenta</CardTitle>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line/80 bg-cream/40 px-3 py-2.5">
                <dt className="text-[9.5px] font-bold uppercase tracking-wider text-muted">Nombre</dt>
                <dd className="mt-0.5 text-xs font-semibold text-navy">{user.name}</dd>
              </div>
              <div className="rounded-xl border border-line/80 bg-cream/40 px-3 py-2.5">
                <dt className="text-[9.5px] font-bold uppercase tracking-wider text-muted">Correo</dt>
                <dd className="mt-0.5 truncate text-xs font-semibold text-navy">{user.email}</dd>
              </div>
              <div className="rounded-xl border border-line/80 bg-cream/40 px-3 py-2.5">
                <dt className="text-[9.5px] font-bold uppercase tracking-wider text-muted">Rol</dt>
                <dd className="mt-0.5 text-xs font-semibold text-navy">{roleMeta.label}</dd>
              </div>
              <div className="rounded-xl border border-line/80 bg-cream/40 px-3 py-2.5">
                <dt className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
                  Identificador
                </dt>
                <dd className="mt-0.5 font-mono text-[11px] font-semibold text-navy">
                  {user.profileId}
                </dd>
              </div>
            </dl>
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-blue-light/60 px-3 py-2.5 text-[11px] leading-relaxed text-blue">
              <KeyRound className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Cuando se conecte el backend, esta pantalla permitirá cambiar la contraseña y activar
              la verificación en dos pasos.
            </p>
          </Card>

          {teacher && (
            <Card className="p-4 sm:p-5">
              <CardTitle>Información docente</CardTitle>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-line/80 px-3 py-2.5">
                  <p className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
                    Especialidad
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-navy">{teacher.specialty}</p>
                </div>
                <div className="rounded-xl border border-line/80 px-3 py-2.5">
                  <p className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
                    Tutoría
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-navy">
                    {tutorSection?.name ?? 'Sin tutoría asignada'}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-muted">
                Cursos a cargo
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {taughtCourses.map((course) => (
                  <span
                    key={course.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-ink"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: course.color }} />
                    {course.name}
                  </span>
                ))}
              </div>
            </Card>
          )}

          {student && (
            <Card className="p-4 sm:p-5">
              <CardTitle>Información del alumno</CardTitle>
              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line/80 bg-cream/40 px-3 py-2.5">
                  <dt className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
                    Sección
                  </dt>
                  <dd className="mt-0.5 text-xs font-semibold text-navy">{studentSection?.name}</dd>
                </div>
                <div className="rounded-xl border border-line/80 bg-cream/40 px-3 py-2.5">
                  <dt className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
                    Código de alumno
                  </dt>
                  <dd className="mt-0.5 font-mono text-[11px] font-semibold text-navy">
                    {student.code}
                  </dd>
                </div>
                <div className="rounded-xl border border-line/80 bg-cream/40 px-3 py-2.5">
                  <dt className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
                    Fecha de nacimiento
                  </dt>
                  <dd className="mt-0.5 text-xs font-semibold text-navy">
                    {formatDate(student.birthDate)}
                  </dd>
                </div>
                <div className="rounded-xl border border-line/80 bg-cream/40 px-3 py-2.5">
                  <dt className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
                    Promedio actual
                  </dt>
                  <dd className="mt-0.5 text-xs font-semibold text-navy">
                    {studentAverage ?? '—'} / 20
                  </dd>
                </div>
              </dl>
            </Card>
          )}

          {guardian && (
            <Card className="p-4 sm:p-5">
              <CardTitle action={<Badge tone="blue">{children.length} hijos</Badge>}>
                Datos del apoderado
              </CardTitle>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line/80 px-3 py-2.5">
                  <p className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
                    Ocupación
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-navy">{guardian.occupation}</p>
                </div>
                <div className="rounded-xl border border-line/80 px-3 py-2.5">
                  <p className="text-[9.5px] font-bold uppercase tracking-wider text-muted">
                    Contacto de emergencia
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-navy">
                    {guardian.emergencyName} · {guardian.emergencyPhone}
                  </p>
                </div>
              </div>
              <ul className="mt-3 space-y-2">
                {children.map((child) => (
                  <li
                    key={child.id}
                    className="flex items-center gap-3 rounded-xl border border-line/80 px-3 py-2.5"
                  >
                    <Avatar name={child.fullName} color={child.color} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-navy">{child.fullName}</p>
                      <p className="text-[10px] text-muted">
                        {getSection(data, child.sectionId)?.name} · {child.code}
                      </p>
                    </div>
                    <Link
                      to="/familia"
                      className={buttonStyles('ghost', 'sm', 'shrink-0 px-2')}
                    >
                      Ver panel
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {user.role === 'admin' && (
            <Card className="p-4 sm:p-5">
              <CardTitle>Alcance del perfil</CardTitle>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
                {[
                  'Configurar el año escolar y cerrar bimestres.',
                  'Gestionar matrícula, secciones, cursos y docentes.',
                  'Administrar conceptos de pago, pensiones y cobranza.',
                  'Publicar comunicados globales y de sección.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="p-4 sm:p-5">
            <CardTitle>Perfiles de demostración</CardTitle>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              Cambia de rol sin escribir credenciales para revisar la intranet completa.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {DEMO_USERS.map((demo) => {
                const active = demo.id === user.id;
                return (
                  <button
                    key={demo.id}
                    type="button"
                    onClick={() => handleSwitch(demo.id)}
                    aria-pressed={active}
                    title={demo.email}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border p-3 text-left transition',
                      active
                        ? 'border-blue/25 bg-blue-light'
                        : 'border-line bg-white hover:border-navy/20 hover:bg-cream/60',
                    )}
                  >
                    <Avatar name={demo.name} color={demo.color} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-navy">
                        {demo.name}
                      </span>
                      <span className="block truncate text-[10px] text-muted">
                        {ROLE_META[demo.role].label}
                      </span>
                    </span>
                    {active ? (
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    ) : (
                      <span className="shrink-0 text-[10px] font-semibold text-blue">Entrar</span>
                    )}
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="border-navy/10 bg-navy-50/40 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-navy">
                <NotebookPen className="h-4 w-4" />
              </span>
              <p className="text-[11px] leading-relaxed text-muted">
                <strong className="text-navy">Sobre estos datos:</strong> todo el contenido es de
                demostración y se genera de forma determinista para el año escolar 2026. Para
                limpiar cambios locales usa «Restablecer datos demo». La conexión a un backend real
                se definirá en una etapa posterior.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}