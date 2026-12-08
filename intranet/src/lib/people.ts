import type { DB, Role } from '@/types';
import { DEMO_USERS } from '@/data/demoUsers';

const ROLE_LABEL: Record<Role, string> = {
  docente: 'Docente',
  alumno: 'Estudiante',
  familia: 'Apoderado/a',
  admin: 'Dirección',
};

export interface PersonInfo {
  name: string;
  subtitle: string;
  color: string;
}

/** Nombre y rol legible para cualquier participante (usuario demo, docente, apoderado o alumno). */
export function getPerson(db: DB, id: string): PersonInfo {
  const demo = DEMO_USERS.find((user) => user.id === id);
  if (demo) {
    return { name: demo.name, subtitle: ROLE_LABEL[demo.role], color: demo.color };
  }

  const teacher = db.teachers.find((item) => item.id === id);
  if (teacher) {
    return { name: teacher.name, subtitle: teacher.specialty, color: teacher.color };
  }

  const guardian = db.guardians.find((item) => item.id === id);
  if (guardian) {
    const relation = guardian.relation === 'madre' ? 'Madre' : guardian.relation === 'padre' ? 'Padre' : 'Apoderado';
    return { name: guardian.name, subtitle: relation, color: '#94600f' };
  }

  const student = db.students.find((item) => item.id === id);
  if (student) {
    const section = db.sections.find((item) => item.id === student.sectionId);
    return { name: student.fullName, subtitle: section?.name ?? 'Estudiante', color: student.color };
  }

  return { name: id, subtitle: '', color: '#64748b' };
}

export function getDemoUserIdForProfile(profileId: string): string | null {
  return DEMO_USERS.find((user) => user.profileId === profileId)?.id ?? null;
}

export function getMessagesHref(role: Role): string {
  if (role === 'docente') return '/docente/mensajes';
  if (role === 'alumno') return '/alumno/mensajes';
  if (role === 'familia') return '/familia/mensajes';
  return '/admin';
}

export function getRoleHome(role: Role): string {
  if (role === 'docente') return '/docente';
  if (role === 'alumno') return '/alumno';
  if (role === 'familia') return '/familia';
  return '/admin';
}