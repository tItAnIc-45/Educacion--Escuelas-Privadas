import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, UsersRound } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { ROLE_META, NAV_ITEMS } from '@/components/layout/nav';
import { useAuthStore, useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { SCHOOL_SHIELD } from '@/lib/assets';
import { cn } from '@/lib/cn';

export function Sidebar({ onSwitchRole }: { onSwitchRole: () => void }) {
  const user = useCurrentUser();
  const logout = useAuthStore((state) => state.logout);
  const schoolYear = useDataStore((state) => state.schoolYear);
  const navigate = useNavigate();

  if (!user) return null;

  const items = NAV_ITEMS[user.role];
  const term = schoolYear.terms.find((item) => item.id === schoolYear.currentTermId);

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-navy text-white lg:flex print:hidden">
      <div className="flex items-center gap-3 px-5 pb-5 pt-6">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white p-1 shadow-md">
          <img
            src={SCHOOL_SHIELD}
            alt="Escudo del Colegio Isaac Newton"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-gold">Colegio</p>
          <p className="font-display text-[15px] font-semibold leading-tight">Isaac Newton</p>
          <p className="mt-0.5 truncate text-[10px] text-white/45">
            {schoolYear.label} · {term?.name}
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4 scrollbar-thin" aria-label="Menú principal">
        <p className="px-3 pb-2 pt-2 text-[9px] font-bold uppercase tracking-[0.18em] text-white/35">
          {ROLE_META[user.role].short}
        </p>
        <div className="space-y-0.5">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition',
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-white/65 hover:bg-white/5 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      'h-[18px] w-[18px] shrink-0 transition',
                      isActive ? 'text-gold' : 'text-white/55 group-hover:text-white',
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                  {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gold" />}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/5 p-2.5">
          <Avatar name={user.name} color={user.color} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-semibold">{user.name}</p>
            <p className="truncate text-[10px] text-white/50">{user.title}</p>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onSwitchRole}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-[10.5px] font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <UsersRound className="h-3.5 w-3.5" />
            Cambiar
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-[10.5px] font-semibold text-white/75 transition hover:bg-danger/20 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Salir
          </button>
        </div>
      </div>
    </aside>
  );
}