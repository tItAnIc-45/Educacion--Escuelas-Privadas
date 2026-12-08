import { Link, useNavigate } from 'react-router-dom';
import { BellOff, CheckCheck, X } from 'lucide-react';
import { Overlay } from '@/components/ui/Overlay';
import { NotificationRow } from '@/components/domain/NotificationRow';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getUserNotifications } from '@/data/selectors';

export function NotificationsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const user = useCurrentUser();
  const data = useDataStore();
  const markNotificationRead = useDataStore((state) => state.markNotificationRead);
  const markAllNotificationsRead = useDataStore((state) => state.markAllNotificationsRead);
  const navigate = useNavigate();

  if (!user) return null;

  const list = getUserNotifications(data, user.id);
  const unread = list.filter((notification) => !notification.read).length;

  return (
    <Overlay
      open={open}
      onClose={onClose}
      labelledBy="notifications-title"
      className="ml-auto flex h-full w-full max-w-md animate-slide-in flex-col bg-white shadow-2xl"
    >
      <header className="flex items-start justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2
              id="notifications-title"
              className="font-display text-lg font-semibold text-navy"
            >
              Notificaciones
            </h2>
            {unread > 0 && (
              <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-navy-dark">
                {unread} sin leer
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-muted">
            Actividad relevante para {user.name.split(' ')[0]}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar notificaciones"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-navy-50 hover:text-navy"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      {unread > 0 && (
        <div className="border-b border-line px-3 py-1.5">
          <button
            type="button"
            onClick={() => markAllNotificationsRead(user.id)}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-blue transition hover:bg-blue-light"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Marcar todas como leídas
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-2">
        {list.length === 0 ? (
          <EmptyState
            icon={BellOff}
            title="No tienes notificaciones"
            description="Aquí aparecerán las novedades de notas, asistencia, tareas y pagos."
          />
        ) : (
          list.map((notification) => (
            <NotificationRow
              key={notification.id}
              notification={notification}
              onOpen={(item) => {
                markNotificationRead(item.id);
                onClose();
                navigate(item.href);
              }}
            />
          ))
        )}
      </div>

      <footer className="border-t border-line p-3">
        <Link
          to="/notificaciones"
          onClick={onClose}
          className="block rounded-xl bg-navy-50 px-3 py-2.5 text-center text-xs font-semibold text-navy transition hover:bg-navy/10"
        >
          Ver el centro de notificaciones
        </Link>
      </footer>
    </Overlay>
  );
}