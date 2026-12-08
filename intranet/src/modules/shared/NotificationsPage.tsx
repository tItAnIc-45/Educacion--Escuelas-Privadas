import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Inbox } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { NotificationRow } from '@/components/domain/NotificationRow';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import {
  getUnreadNotificationCount,
  getUserNotifications,
} from '@/data/selectors';
import { cn } from '@/lib/cn';
import type { Notification } from '@/types';

type Filter = 'todas' | 'no-leidas';

export function NotificationsPage() {
  const user = useCurrentUser();
  const data = useDataStore();
  const markNotificationRead = useDataStore((state) => state.markNotificationRead);
  const markAllNotificationsRead = useDataStore((state) => state.markAllNotificationsRead);
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('todas');

  if (!user) return null;

  const notifications = getUserNotifications(data, user.id);
  const unread = getUnreadNotificationCount(data, user.id);
  const visible =
    filter === 'no-leidas' ? notifications.filter((item) => !item.read) : notifications;

  const handleOpen = (notification: Notification) => {
    markNotificationRead(notification.id);
    if (notification.href && notification.href !== '/notificaciones') {
      navigate(notification.href);
    }
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Centro de notificaciones"
        title="Notificaciones"
        description="Novedades de notas, asistencia, pagos, comunicados y mensajes según tu rol."
        actions={
          <Button
            variant="secondary"
            size="md"
            disabled={unread === 0}
            onClick={() => markAllNotificationsRead(user.id)}
          >
            <CheckCheck className="h-4 w-4" />
            Marcar todas como leídas
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'todas', label: 'Todas' },
            { id: 'no-leidas', label: 'No leídas' },
          ] as const
        ).map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setFilter(option.id)}
            aria-pressed={filter === option.id}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition',
              filter === option.id
                ? 'bg-navy text-white shadow-sm'
                : 'border border-line bg-white text-muted hover:border-navy/20 hover:text-navy',
            )}
          >
            {option.label}
            {option.id === 'no-leidas' && unread > 0 && (
              <span
                className={cn(
                  'ml-1.5 inline-flex min-w-[18px] items-center justify-center rounded-full px-1 text-[10px]',
                  filter === option.id ? 'bg-gold text-navy-dark' : 'bg-danger-soft text-danger',
                )}
              >
                {unread}
              </span>
            )}
          </button>
        ))}
        <Badge tone={unread > 0 ? 'gold' : 'green'} className="ml-auto" dot>
          {unread > 0 ? `${unread} sin leer` : 'Todo leído'}
        </Badge>
      </div>

      <Card className="overflow-hidden">
        {visible.length === 0 ? (
          <EmptyState
            icon={filter === 'no-leidas' ? Bell : Inbox}
            title={filter === 'no-leidas' ? 'No hay notificaciones pendientes' : 'Sin notificaciones'}
            description={
              filter === 'no-leidas'
                ? 'Has leído todas las novedades. Cambia a «Todas» para revisar el historial.'
                : 'Cuando haya novedades aparecerán en este espacio.'
            }
            className="py-14"
          />
        ) : (
          <div className="divide-y divide-line/70 p-1.5 sm:p-2">
            {visible.map((notification) => (
              <NotificationRow
                key={notification.id}
                notification={notification}
                onOpen={handleOpen}
              />
            ))}
          </div>
        )}
      </Card>

      <p className="mt-3 text-center text-[10.5px] text-muted">
        Al abrir una notificación se marca como leída y te lleva a la sección relacionada.
      </p>
    </div>
  );
}