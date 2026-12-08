import type { LucideIcon } from 'lucide-react';
import {
  BookMarked,
  BookOpen,
  CalendarClock,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  FileSignature,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  NotebookPen,
  ShieldCheck,
  Star,
  Users,
  Wallet,
} from 'lucide-react';
import type { Role } from '@/types';

export interface NavItem {
  label: string;
  shortLabel?: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export const ROLE_META: Record<
  Role,
  { label: string; short: string; home: string; icon: LucideIcon; description: string }
> = {
  docente: {
    label: 'Docente',
    short: 'Docente',
    home: '/docente',
    icon: BookOpen,
    description: 'Asistencia, libreta, tareas y comunicación con las familias.',
  },
  alumno: {
    label: 'Alumno',
    short: 'Alumno',
    home: '/alumno',
    icon: GraduationCap,
    description: 'Cursos, agenda de tareas, notas y vida escolar.',
  },
  familia: {
    label: 'Apoderado / Familia',
    short: 'Familia',
    home: '/familia',
    icon: Users,
    description: 'Seguimiento académico, pagos, comunicados y trámites.',
  },
  admin: {
    label: 'Administración / Dirección',
    short: 'Dirección',
    home: '/admin',
    icon: ShieldCheck,
    description: 'Año escolar, matrícula, finanzas y comunicados globales.',
  },
};

export const NAV_ITEMS: Record<Role, NavItem[]> = {
  docente: [
    { label: 'Panel', to: '/docente', icon: LayoutDashboard, end: true },
    { label: 'Asistencia', to: '/docente/asistencia', icon: ClipboardCheck },
    { label: 'Libreta', to: '/docente/libreta', icon: NotebookPen },
    { label: 'Tareas', to: '/docente/tareas', icon: ClipboardList },
    { label: 'Materiales', to: '/docente/materiales', icon: FolderOpen },
    { label: 'Incidencias', to: '/docente/incidencias', icon: Star },
    { label: 'Mensajes', to: '/docente/mensajes', icon: MessageSquare },
    { label: 'Horario', to: '/docente/horario', icon: CalendarDays },
  ],
  alumno: [
    { label: 'Panel', to: '/alumno', icon: LayoutDashboard, end: true },
    { label: 'Cursos', to: '/alumno/cursos', icon: FolderOpen },
    { label: 'Agenda', to: '/alumno/agenda', icon: ClipboardList },
    { label: 'Notas', to: '/alumno/notas', icon: NotebookPen },
    { label: 'Horario', to: '/alumno/horario', icon: CalendarDays },
    { label: 'Mensajes', to: '/alumno/mensajes', icon: MessageSquare },
    { label: 'Anuncios', to: '/alumno/anuncios', icon: Megaphone },
  ],
  familia: [
    { label: 'Panel', to: '/familia', icon: LayoutDashboard, end: true },
    { label: 'Notas', to: '/familia/notas', icon: NotebookPen },
    { label: 'Asistencia', to: '/familia/asistencia', icon: ClipboardCheck },
    { label: 'Pagos', to: '/familia/pagos', icon: Wallet },
    { label: 'Tareas', to: '/familia/tareas', icon: ClipboardList },
    { label: 'Comunicados', to: '/familia/comunicados', icon: Megaphone },
    { label: 'Mensajes', to: '/familia/mensajes', icon: MessageSquare },
    { label: 'Citas', to: '/familia/citas', icon: CalendarClock },
    { label: 'Trámites', to: '/familia/tramites', icon: FileSignature },
  ],
  admin: [
    { label: 'Panel', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Año escolar', to: '/admin/anio-escolar', icon: CalendarDays },
    { label: 'Matrícula', to: '/admin/matricula', icon: Users },
    { label: 'Cursos y horarios', shortLabel: 'Horarios', to: '/admin/cursos-horarios', icon: BookMarked },
    { label: 'Finanzas', to: '/admin/finanzas', icon: Wallet },
    { label: 'Comunicados', to: '/admin/comunicados', icon: Megaphone },
  ],
};

export function getRoleHome(role: Role): string {
  return ROLE_META[role].home;
}