import { NavLink, useNavigate } from 'react-router-dom';
import { Bell, LogOut, UserRound, UsersRound, X } from 'lucide-react';
import { Overlay } from '@/components/ui/Overlay';
import { Avatar } from '@/components/ui/Avatar';
import { NAV_ITEMS, ROLE_META } from '@/components/layout/nav';
import { useAuthStore, useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { cn } from '@/lib/cn';

export function MoreSheet({
  open,
  onClose,
  onSwitchRole,
}: {
  open: boolean;
  onClose: () => void;
  onSwitchRole: () => void;
}) {
  const user = useCurrentUser();
  const logout = useAuthStore((state) => state.logout);
  const notifications = useDataStore((state) => state.notifications);
  const navigate = useNavigate();

  if (!user) return null;

  const unread = notifications.filter(
    (notification) => notification.userId === user.id && !notification.read,
  ).length;

  return (
    <Overlay
      open={open}
      onClose={onClose}
      labelledBy="more-title"
      className="mt-auto max-h-[88vh] w-full animate-sheet-up overflow-y-auto rounded-t-3xl bg-white px-4 pb-safe pt-2.5 shadow-2xl lg:max-w-lg lg:rounded-3xl lg:pb-4"
    >
      <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-line" />
      <div className="flex items-center justify-between gap-3 px-1 pb-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar name={user.name} color={user.color} size="sm" />
          <div className="min-w-0">
            <h2 id="more-title" className="truncate font-display text-sm font-semibold text-navy">
              {user.name}
            </h2>
            <p className="truncate text-[10.5px] text-muted">
              {ROLE_META[user.role].label} · {user.title}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar menú"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-navy-50 hover:text-navy"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="grid grid-cols-2 gap-1.5" aria-label="Todas las secciones">
        {NAV_ITEMS[user.role].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[12px] font-semibold transition',
                isActive
                  ? 'border-blue/20 bg-blue-light text-blue'
                  : 'border-line bg-white text-ink hover:bg-cream',
              )
            }
          >
            <item.icon className="h-[17px] w-[17px] shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
        <NavLink
          to="/perfil"
          onClick={onClose}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-navy-50 px-3 py-2.5 text-[11.5px] font-semibold text-navy transition hover:bg-navy/10"
        >
          <UserRound className="h-4 w-4" />
          Mi perfil
        </NavLink>
        <NavLink
          to="/notificaciones"
          onClick={onClose}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-navy-50 px-3 py-2.5 text-[11.5px] font-semibold text-navy transition hover:bg-navy/10"
        >
          <Bell className="h-4 w-4" />
          Notificaciones
          {unread > 0 && (
            <span className="rounded-full bg-gold px-1.5 text-[9px] font-bold text-navy-dark">
              {unread}
            </span>
          )}
        </NavLink>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            onClose();
            onSwitchRole();
          }}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2.5 text-[11.5px] font-semibold text-navy transition hover:bg-cream"
        >
          <UsersRound className="h-4 w-4" />
          Cambiar de perfil
        </button>
        <button
          type="button"
          onClick={() => {
            logout();
            onClose();
            navigate('/login', { replace: true });
          }}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-danger/15 bg-danger-soft px-3 py-2.5 text-[11.5px] font-semibold text-danger transition hover:bg-danger/10"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </button>
      </div>
    </Overlay>
  );
}