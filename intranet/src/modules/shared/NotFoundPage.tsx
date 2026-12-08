import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { buttonStyles } from '@/components/ui/Button';
import { getRoleHome } from '@/components/layout/nav';
import { useCurrentUser } from '@/store/authStore';

export function NotFoundPage() {
  const user = useCurrentUser();

  return (
    <div className="grid min-h-screen place-items-center px-4 py-12">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-navy text-gold shadow-lift">
          <Compass className="h-9 w-9" />
        </div>
        <p className="mt-6 font-display text-5xl font-semibold tracking-tight text-navy">404</p>
        <h1 className="mt-2 font-display text-xl font-semibold text-navy">
          No encontramos esta página
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          El enlace puede haber cambiado o la sección todavía no forma parte de la intranet.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          {user ? (
            <Link to={getRoleHome(user.role)} className={buttonStyles('primary', 'md')}>
              <ArrowLeft className="h-4 w-4" />
              Volver a mi panel
            </Link>
          ) : (
            <Link to="/login" className={buttonStyles('primary', 'md')}>
              <ArrowLeft className="h-4 w-4" />
              Ir al inicio de sesión
            </Link>
          )}
          <Link to="/notificaciones" className={buttonStyles('secondary', 'md')}>
            Ver notificaciones
          </Link>
        </div>
        <p className="mt-8 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted">
          Colegio Isaac Newton · Intranet
        </p>
      </div>
    </div>
  );
}