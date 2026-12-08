import type { LucideIcon } from 'lucide-react';
import {
  Bell,
  CalendarClock,
  CalendarX,
  ClipboardList,
  FileSignature,
  GraduationCap,
  Megaphone,
  MessageSquare,
  Receipt,
  Star,
  UserPlus,
} from 'lucide-react';
import type { NotificationType } from '@/types';

export const NOTIFICATION_META: Record<
  NotificationType,
  { icon: LucideIcon; label: string; wrap: string }
> = {
  nota: { icon: GraduationCap, label: 'Calificación', wrap: 'bg-gold-50 text-gold-deep' },
  asistencia: { icon: CalendarX, label: 'Asistencia', wrap: 'bg-warn-soft text-warn' },
  tarea: { icon: ClipboardList, label: 'Tarea', wrap: 'bg-blue-light text-blue' },
  pago: { icon: Receipt, label: 'Pago', wrap: 'bg-danger-soft text-danger' },
  comunicado: { icon: Megaphone, label: 'Comunicado', wrap: 'bg-navy-50 text-navy' },
  mensaje: { icon: MessageSquare, label: 'Mensaje', wrap: 'bg-blue-light text-blue' },
  cita: { icon: CalendarClock, label: 'Cita', wrap: 'bg-success-soft text-success' },
  conducta: { icon: Star, label: 'Convivencia', wrap: 'bg-gold-50 text-gold-deep' },
  matricula: { icon: UserPlus, label: 'Matrícula', wrap: 'bg-success-soft text-success' },
  tramite: { icon: FileSignature, label: 'Trámite', wrap: 'bg-warn-soft text-warn' },
  sistema: { icon: Bell, label: 'Sistema', wrap: 'bg-navy-50 text-navy' },
};