import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  Megaphone,
  NotebookPen,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { DEMO_PASSWORD, DEMO_USERS } from '@/data/demoUsers';
import { SCHOOL_SHIELD } from '@/lib/assets';
import { SITE_HOME_URL } from '@/lib/site';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { getRoleHome, ROLE_META } from '@/components/layout/nav';
import { useAuthStore, useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';

const features = [
  {
    icon: NotebookPen,
    title: 'Aprendizaje y seguimiento',
    description: 'Notas, asistencia y tareas siempre actualizadas para cada estudiante.',
  },
  {
    icon: Wallet,
    title: 'Pagos y trámites en línea',
    description: 'Estado de cuenta, boletas, justificaciones y autorizaciones desde casa.',
  },
  {
    icon: Megaphone,
    title: 'Comunicación directa',
    description: 'Comunicados oficiales, mensajes y citas con la tutoría sin perder nada.',
  },
];

export function LoginPage() {
  const navigate = useNavigate();
  const loginAs = useAuthStore((state) => state.loginAs);
  const login = useAuthStore((state) => state.login);
  const currentUser = useCurrentUser();
  const notifications = useDataStore((state) => state.notifications);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const enterAs = (userId: string, role: Parameters<typeof getRoleHome>[0]) => {
    loginAs(userId);
    navigate(getRoleHome(role), { replace: true });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error ?? 'No se pudo iniciar sesión.');
      return;
    }
    const user = DEMO_USERS.find(
      (candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (user) navigate(getRoleHome(user.role), { replace: true });
  };

  return (
    <div className="min-h-screen bg-navy text-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      <section className="relative flex flex-col justify-between overflow-hidden px-6 pb-8 pt-9 sm:px-10 lg:min-h-screen lg:px-14 lg:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.55) 1px, transparent 0)',
            backgroundSize: '26px 26px',
          }}
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white p-1.5 shadow-lg">
              <img
                src={SCHOOL_SHIELD}
                alt="Escudo del Colegio Isaac Newton"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-gold">Colegio</p>
              <p className="font-display text-lg font-semibold leading-tight">Isaac Newton</p>
            </div>
          </div>

          <div className="mt-10 max-w-xl lg:mt-20">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/80 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Intranet escolar · Año 2026
            </span>
            <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.12] text-white sm:text-4xl lg:text-[2.85rem]">
              Toda la comunidad educativa,
              <span className="text-gold"> en un solo lugar.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/70">
              Un espacio seguro para que docentes, estudiantes y familias acompañen el aprendizaje
              con información clara, oportuna y accesible desde cualquier dispositivo.
            </p>

            <ul className="mt-8 hidden space-y-4 sm:block">
              {features.map((feature) => (
                <li key={feature.title} className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-gold">
                    <feature.icon className="h-[18px] w-[18px]" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{feature.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-white/55">
                      {feature.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative z-10 mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-white/45">
          <span>Admisión 2027 · Lima, Perú</span>
          <span className="hidden h-1 w-1 rounded-full bg-white/30 sm:block" />
          <span>© 2026 Colegio Isaac Newton</span>
        </div>
      </section>

      <section className="flex items-center justify-center bg-cream px-4 py-8 text-ink sm:px-8 lg:min-h-screen lg:px-10">
        <div className="w-full max-w-md">
          {currentUser && (
            <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-gold-50 px-4 py-3 text-xs text-gold-deep">
              <span className="flex items-center gap-2">
                <Bell className="h-4 w-4" />
                Sesión activa como <strong>{currentUser.name}</strong>
              </span>
              <Link
                to={getRoleHome(currentUser.role)}
                className="font-semibold underline underline-offset-2 hover:text-navy"
              >
                Continuar
              </Link>
            </div>
          )}

          <div className="rounded-3xl border border-line bg-white p-5 shadow-lift sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-deep">
                  Acceso a la intranet
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-navy sm:text-2xl">
                  Bienvenido de nuevo
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Elige un perfil de demostración para recorrer la intranet al instante.
                </p>
              </div>
              <a
                href={SITE_HOME_URL}
                title="Volver a la web del colegio"
                className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-cream/60 px-3 py-1.5 text-[11px] font-semibold text-navy transition hover:border-blue/40 hover:bg-blue-light/50 hover:text-blue focus-visible:border-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue/15"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Volver al sitio
              </a>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {DEMO_USERS.map((user) => {
                const unread = notifications.filter(
                  (notification) => notification.userId === user.id && !notification.read,
                ).length;
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => enterAs(user.id, user.role)}
                    className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-blue/30 hover:bg-blue-light/40 hover:shadow-card focus-visible:border-blue"
                  >
                    <Avatar name={user.name} color={user.color} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-bold uppercase tracking-wide text-gold-deep">
                        {ROLE_META[user.role].short}
                      </span>
                      <span className="block truncate text-[13px] font-semibold text-navy">
                        {user.name}
                      </span>
                      <span className="block truncate text-[11px] text-muted">{user.title}</span>
                    </span>
                    <span className="flex flex-col items-end gap-1">
                      {unread > 0 && (
                        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-navy-dark">
                          {unread}
                        </span>
                      )}
                      <ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-blue" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wide text-muted">
              <span className="h-px flex-1 bg-line" />
              o ingresa con tus credenciales
              <span className="h-px flex-1 bg-line" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-navy">Correo institucional</span>
                <span className="relative block">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError('');
                    }}
                    placeholder="familia@isaacnewton.edu.pe"
                    className="h-11 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-sm text-ink placeholder:text-muted/60 focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/15"
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-navy">Contraseña</span>
                <span className="relative block">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError('');
                    }}
                    placeholder="••••••••"
                    className="h-11 w-full rounded-xl border border-line bg-white pl-9 pr-11 text-sm text-ink placeholder:text-muted/60 focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-navy-50 hover:text-navy"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </span>
              </label>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-danger/20 bg-danger-soft px-3 py-2 text-xs font-medium text-danger"
                >
                  {error}
                </p>
              )}

              <Button type="submit" size="lg" className="w-full">
                <KeyRound className="h-4 w-4" />
                Ingresar a la intranet
              </Button>
            </form>

            <div className="mt-4 rounded-xl border border-line bg-cream/70 px-3 py-2.5 text-[11px] leading-relaxed text-muted">
              <p className="font-semibold text-navy">Cuentas de demostración</p>
              <p className="mt-0.5">
                docente@ · alumno@ · familia@ · direccion@isaacnewton.edu.pe
              </p>
              <p className="mt-0.5">
                Clave para todas: <span className="font-mono font-semibold text-navy">{DEMO_PASSWORD}</span>
              </p>
            </div>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted">
            <ShieldCheck className="h-3.5 w-3.5" />
            Prototipo con datos simulados de estudiantes y familias.
          </p>
        </div>
      </section>
    </div>
  );
}