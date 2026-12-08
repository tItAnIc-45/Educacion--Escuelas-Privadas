import type { DemoUser } from '@/types';

export const DEMO_PASSWORD = 'newton2027';

export const DEMO_USERS: DemoUser[] = [
  {
    id: 'u-doc-andrea',
    name: 'Andrea Paredes',
    email: 'docente@isaacnewton.edu.pe',
    role: 'docente',
    initials: 'AP',
    color: '#0d4c92',
    title: 'Matemática · Tutora de 5.º A',
    profileId: 't-andrea',
  },
  {
    id: 'u-alu-mateo',
    name: 'Mateo Rivas Salazar',
    email: 'alumno@isaacnewton.edu.pe',
    role: 'alumno',
    initials: 'MR',
    color: '#2f7d5b',
    title: '5.º A de secundaria',
    profileId: 's-mateo',
  },
  {
    id: 'u-fam-lucia',
    name: 'Lucía Salazar',
    email: 'familia@isaacnewton.edu.pe',
    role: 'familia',
    initials: 'LS',
    color: '#94600f',
    title: 'Apoderada de Mateo y Valentina',
    profileId: 'g-lucia',
  },
  {
    id: 'u-admin-carmen',
    name: 'Carmen Ortega',
    email: 'direccion@isaacnewton.edu.pe',
    role: 'admin',
    initials: 'CO',
    color: '#6b3410',
    title: 'Dirección Académica',
    profileId: 'a-carmen',
  },
];

export function getUserById(userId: string | null): DemoUser | null {
  if (!userId) return null;
  return DEMO_USERS.find((user) => user.id === userId) ?? null;
}