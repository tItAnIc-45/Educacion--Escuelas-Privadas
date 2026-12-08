import type { AttendanceState } from '@/types';

export interface WeightedScore {
  score: number;
  weight: number;
}

/** Promedio ponderado de las evaluaciones que ya tienen nota. */
export function weightedAverage(entries: WeightedScore[]): number | null {
  const graded = entries.filter((entry) => Number.isFinite(entry.score) && entry.weight > 0);
  if (graded.length === 0) return null;
  const totalWeight = graded.reduce((total, entry) => total + entry.weight, 0);
  if (totalWeight === 0) return null;
  return Math.round((graded.reduce((total, entry) => total + entry.score * entry.weight, 0) / totalWeight) * 10) / 10;
}

export type ScoreTone = 'high' | 'mid' | 'low';

/** Escala peruana 0–20: destacado ≥ 17, aprobado ≥ 11. */
export function scoreTone(score: number | null | undefined): ScoreTone {
  if (score === null || score === undefined) return 'mid';
  if (score >= 17) return 'high';
  if (score >= 11) return 'mid';
  return 'low';
}

export const ATTENDANCE_META: Record<
  AttendanceState,
  { label: string; short: string; tone: 'green' | 'amber' | 'red' | 'blue' }
> = {
  presente: { label: 'Presente', short: 'P', tone: 'green' },
  tardanza: { label: 'Tardanza', short: 'T', tone: 'amber' },
  falta_justificada: { label: 'Falta justificada', short: 'FJ', tone: 'blue' },
  falta_injustificada: { label: 'Falta injustificada', short: 'FI', tone: 'red' },
};

export function isAbsence(state: AttendanceState): boolean {
  return state === 'falta_justificada' || state === 'falta_injustificada';
}