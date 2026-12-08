import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, LogIn, UsersRound, X } from 'lucide-react';
import { Overlay } from '@/components/ui/Overlay';
import { Avatar } from '@/components/ui/Avatar';
import { getRoleHome, ROLE_META } from '@/components/layout/nav';
import { DEMO_USERS } from '@/data/demoUsers';
import { useAuthStore, useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { cn } from '@/lib/cn';

export function RoleSwitcherDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const loginAs = useAuthStore((state) => state.loginAs);
  const logout = useAuthStore((state) => state.logout);
  const currentUser = useCurrentUser();
  const notifications = useDataStore((state) => state.notifications);
  const navigate = useNavigate();

  return (
    <Overlay
      open={open}
      onClose={onClose}
      labelledBy="role-switcher-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg animate-fade-up rounded-3xl bg-white p-5 shadow-2xl sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-50 text-gold-deep">
            <UsersRound className="h-5 w-5" />
          </span>
          <div>
            <h2 id="role-switcher-title" className="font-display text-lg font-semibold text-navy">
              Cambiar de perfil
            </h2>
            <p className="text-[11px] text-muted">Explora la intranet desde cada rol.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar selector de perfil"
          className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-navy-50 hover:text-navy"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 space-y-1.5">
        {DEMO_USERS.map((user) => {
          const unread = notifications.filter(
            (notification) => notification.userId === user.id && !notification.read,
          ).length;
          const active = currentUser?.id === user.id;
          return (
            <button
              key={user.id}
              type="button"
              onClick={() => {
                loginAs(user.id);
                onClose();
                navigate(getRoleHome(user.role), { replace: true });
              }}
              className={cn(
                'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition',
                active
                  ? 'border-blue/25 bg-blue-light/60'
                  : 'border-line bg-white hover:border-blue/20 hover:bg-cream/70',
              )}
            >
              <Avatar name={user.name} color={user.color} size="md" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gold-deep">
                    {ROLE_META[user.role].short}
                  </span>
                  {active && (
                    <span className="rounded-full bg-white px-1.5 text-[9px] font-bold text-blue ring-1 ring-blue/15">
                      Actual
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-sm font-semibold text-navy">
                  {user.name}
                </span>
                <span className="block truncate text-[11px] text-muted">{user.title}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                {unread > 0 && (
                  <span className="rounded-full bg-gold px-1.5 py-0.5 text-[9px] font-bold text-navy-dark">
                    {unread} nuevas
                  </span>
                )}
                {active ? (
                  <Check className="h-4 w-4 text-blue" />
                ) : (
                  <ArrowRight className="h-4 w-4 text-muted" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          logout();
          onClose();
          navigate('/login', { replace: true });
        }}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-line px-3 py-2.5 text-[11.5px] font-semibold text-muted transition hover:bg-cream hover:text-navy"
      >
        <LogIn className="h-4 w-4" />
        Volver al inicio de sesión con correo y contraseña
      </button>
    </Overlay>
  );
}