import type { Notification } from '@/types';
import { formatRelative } from '@/lib/format';
import { cn } from '@/lib/cn';
import { NOTIFICATION_META } from './notificationMeta';

export function NotificationRow({
  notification,
  onOpen,
  dense = false,
}: {
  notification: Notification;
  onOpen: (notification: Notification) => void;
  dense?: boolean;
}) {
  const meta = NOTIFICATION_META[notification.type];
  const Icon = meta.icon;

  return (
    <button
      type="button"
      onClick={() => onOpen(notification)}
      className={cn(
        'flex w-full items-start gap-3 rounded-xl p-3 text-left transition hover:bg-cream/90',
        !notification.read && 'bg-blue-light/45 hover:bg-blue-light/70',
      )}
    >
      <span className={cn('mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl', meta.wrap)}>
        <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span
            className={cn(
              'text-[13px] leading-snug',
              notification.read ? 'font-medium text-ink' : 'font-semibold text-navy',
            )}
          >
            {notification.title}
          </span>
          <span className="shrink-0 whitespace-nowrap pt-0.5 text-[10px] font-medium text-muted">
            {formatRelative(notification.date)}
          </span>
        </span>
        {!dense && (
          <span className="mt-0.5 block line-clamp-2 text-xs leading-relaxed text-muted">
            {notification.body}
          </span>
        )}
      </span>
      {!notification.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold" />}
    </button>
  );
}