import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FamilyState {
  selectedStudentId: string | null;
  selectStudent: (studentId: string) => void;
}

export const useFamilyStore = create<FamilyState>()(
  persist(
    (set) => ({
      selectedStudentId: 's-mateo',
      selectStudent: (studentId) => set({ selectedStudentId: studentId }),
    }),
    {
      name: 'newton-intranet-family-v1',
      version: 1,
    },
  ),
);