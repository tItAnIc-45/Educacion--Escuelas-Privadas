import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Check, Clock3 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { getRoleHome } from '@/components/layout/nav';
import { useCurrentUser } from '@/store/authStore';

export function ModulePlaceholder({
  title,
  description,
  phase,
  icon: Icon,
  features,
}: {
  title: string;
  description: string;
  phase: 'Fase 2' | 'Fase 3';
  icon: LucideIcon;
  features: string[];
}) {
  const user = useCurrentUser();

  return (
    <div>
      <PageHeader
        eyebrow={`Módulo planificado · ${phase}`}
        title={title}
        description={description}
        actions={
          <Badge tone="gold">
            <Clock3 className="h-3 w-3" />
            {phase}
          </Badge>
        }
      />

      <Card className="overflow-hidden">
        <div className="relative overflow-hidden bg-gradient-to-br from-navy to-navy-light p-5 text-white sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-gold/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1px, transparent 0)',
              backgroundSize: '22px 22px',
            }}
          />
          <div className="relative z-10 flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/10 text-gold">
              <Icon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                En construcción
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-white sm:text-xl">
                Esta sección llega en la {phase}
              </h2>
              <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-white/65 sm:text-sm">
                La navegación, el control de acceso y los datos de prueba ya están conectados.
                El flujo completo se implementará en la siguiente etapa del proyecto.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted">
            Flujos que incluirá
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2 rounded-xl border border-line/70 bg-cream/50 px-3 py-2 text-xs leading-relaxed text-ink"
              >
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                {feature}
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap gap-2">
            {user && (
              <Link to={getRoleHome(user.role)} className={buttonStyles('secondary', 'md')}>
                Volver al panel
              </Link>
            )}
            <Link to="/notificaciones" className={buttonStyles('ghost', 'md')}>
              Ver notificaciones
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}