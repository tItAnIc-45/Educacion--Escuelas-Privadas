import { NavLink } from 'react-router-dom';
import { MoreHorizontal } from 'lucide-react';
import { NAV_ITEMS } from '@/components/layout/nav';
import { useCurrentUser } from '@/store/authStore';
import { cn } from '@/lib/cn';

export function MobileNav({ onOpenMore }: { onOpenMore: () => void }) {
  const user = useCurrentUser();
  if (!user) return null;

  const items = NAV_ITEMS[user.role].slice(0, 4);

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-safe pt-1.5 shadow-nav backdrop-blur-xl lg:hidden print:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-semibold transition',
                isActive ? 'text-blue' : 'text-muted',
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    'grid h-8 w-12 place-items-center rounded-lg transition',
                    isActive && 'bg-blue-light',
                  )}
                >
                  <item.icon
                    className={cn('h-[19px] w-[19px]', isActive && 'stroke-[2.4]')}
                  />
                </span>
                <span className="max-w-full truncate">{item.shortLabel ?? item.label}</span>
              </>
            )}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={onOpenMore}
          aria-label="Más opciones"
          className="flex flex-col items-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-semibold text-muted"
        >
          <span className="grid h-8 w-12 place-items-center rounded-lg">
            <MoreHorizontal className="h-[19px] w-[19px]" />
          </span>
          Más
        </button>
      </div>
    </nav>
  );
}