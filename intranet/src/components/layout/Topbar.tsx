import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { ChildSwitcher } from '@/components/layout/ChildSwitcher';
import { ROLE_META } from '@/components/layout/nav';
import { useAuthStore, useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { formatLongDate } from '@/lib/format';
import { SCHOOL_SHIELD } from '@/lib/assets';
import { cn } from '@/lib/cn';

export function Topbar({
  onOpenNotifications,
  onSwitchRole,
}: {
  onOpenNotifications: () => void;
  onSwitchRole: () => void;
}) {
  const user = useCurrentUser();
  const notifications = useDataStore((state) => state.notifications);
  const schoolYear = useDataStore((state) => state.schoolYear);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const unread = user
    ? notifications.filter((notification) => notification.userId === user.id && !notification.read)
        .length
    : 0;
  const term = schoolYear.terms.find((item) => item.id === schoolYear.currentTermId);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handlePointer = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  if (!user) return null;

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-cream/85 backdrop-blur-xl print:hidden">
      <div className="flex h-16 items-center gap-2 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5 lg:hidden">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white p-0.5 shadow-sm ring-1 ring-line">
            <img
              src={SCHOOL_SHIELD}
              alt="Escudo del Colegio Isaac Newton"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-[13px] font-semibold leading-tight text-navy">
              Isaac Newton
            </p>
            <p className="text-[9.5px] uppercase tracking-wider text-muted">Intranet escolar</p>
          </div>
        </div>

        <div className="hidden min-w-0 lg:block">
          <p className="truncate text-[13px] font-semibold text-navy">{formatLongDate()}</p>
          <p className="truncate text-[11px] text-muted">
            {schoolYear.label} · {term?.name} · {ROLE_META[user.role].short}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <ChildSwitcher className="hidden sm:block" />

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Notificaciones${unread > 0 ? `, ${unread} sin leer` : ''}`}
            className="relative grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-navy transition hover:border-navy/20 hover:bg-navy-50"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-cream bg-gold px-1 text-[9px] font-bold leading-none text-navy-dark">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`Menú de ${user.name}`}
              className="flex h-10 items-center gap-2 rounded-xl border border-line bg-white pl-1 pr-1.5 transition hover:border-navy/20 hover:bg-navy-50 sm:pr-2.5"
            >
              <Avatar name={user.name} color={user.color} size="sm" className="h-8 w-8" />
              <span className="hidden min-w-0 text-left md:block">
                <span className="block max-w-[8.5rem] truncate text-[12px] font-semibold leading-tight text-navy">
                  {user.name}
                </span>
                <span className="block text-[9.5px] uppercase tracking-wide text-muted">
                  {ROLE_META[user.role].short}
                </span>
              </span>
              <ChevronDown
                className={cn('hidden h-3.5 w-3.5 text-muted transition md:block', menuOpen && 'rotate-180')}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 z-50 mt-2 w-64 animate-fade-up overflow-hidden rounded-2xl border border-line bg-white shadow-lift"
              >
                <div className="border-b border-line bg-cream/60 px-4 py-3">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-gold-deep">
                    Sesión de demostración
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-navy">{user.name}</p>
                  <p className="truncate text-[11px] text-muted">{user.email}</p>
                </div>
                <div className="p-1.5">
                  <Link
                    to="/perfil"
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink transition hover:bg-navy-50"
                  >
                    <UserRound className="h-4 w-4 text-muted" />
                    Mi perfil
                  </Link>
                  <Link
                    to="/notificaciones"
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink transition hover:bg-navy-50"
                  >
                    <Bell className="h-4 w-4 text-muted" />
                    Notificaciones
                    {unread > 0 && (
                      <span className="ml-auto rounded-full bg-gold px-1.5 text-[10px] font-bold text-navy-dark">
                        {unread}
                      </span>
                    )}
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSwitchRole();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink transition hover:bg-navy-50"
                  >
                    <UsersRound className="h-4 w-4 text-muted" />
                    Cambiar de perfil
                  </button>
                  <div className="my-1 h-px bg-line" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      logout();
                      navigate('/login', { replace: true });
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-danger transition hover:bg-danger-soft"
                  >
                    <LogOut className="h-4 w-4" />
                    Cerrar sesión
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}