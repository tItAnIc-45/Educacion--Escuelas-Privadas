/**
 * Fechas de demostración: la intranet se presenta con el año escolar 2026
 * y el IV bimestre en curso (29 de noviembre de 2026).
 */
export const DEMO_NOW = new Date('2026-11-29T09:15:00-05:00');
export const TODAY_ISO = '2026-11-29';
export const SCHOOL_NAME = 'Colegio Isaac Newton';
export const SCHOOL_SHORT = 'Isaac Newton';

const TIME_ZONE = 'America/Lima';

const dateShort = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: TIME_ZONE,
});

const weekdayLong = new Intl.DateTimeFormat('es-PE', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: TIME_ZONE,
});

const longDate = new Intl.DateTimeFormat('es-PE', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TIME_ZONE,
});

const timeShort = new Intl.DateTimeFormat('es-PE', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
  timeZone: TIME_ZONE,
});

const money = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  maximumFractionDigits: 0,
});

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function parseDate(value: string): Date {
  if (value.length <= 10) return new Date(`${value}T12:00:00-05:00`);
  return new Date(value);
}

export function formatDate(value: string): string {
  return dateShort.format(parseDate(value));
}

export function formatLongDate(value: string | Date = DEMO_NOW): string {
  return capitalize(longDate.format(typeof value === 'string' ? parseDate(value) : value));
}

export function formatWeekday(value: string | Date): string {
  return capitalize(weekdayLong.format(typeof value === 'string' ? parseDate(value) : value));
}

export function formatTime(value: string): string {
  return timeShort.format(parseDate(value));
}

export function formatTimeRange(start: string, end: string): string {
  return `${start} – ${end}`;
}

export function formatMoney(amount: number): string {
  return money.format(amount);
}

export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined) return '—';
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function formatRelative(value: string): string {
  const target = parseDate(value).getTime();
  const diffMinutes = Math.round((target - DEMO_NOW.getTime()) / 60000);
  const abs = Math.abs(diffMinutes);
  const suffix = diffMinutes >= 0 ? 'En' : 'Hace';

  if (abs < 1) return 'Ahora';
  if (abs < 60) return `${suffix} ${abs} min`;
  if (abs < 60 * 24) return `${suffix} ${Math.round(abs / 60)} h`;
  if (abs < 60 * 24 * 2) return diffMinutes >= 0 ? 'Mañana' : 'Ayer';
  if (abs < 60 * 24 * 30) return `${suffix} ${Math.round(abs / (60 * 24))} días`;
  return formatDate(value);
}

/** Día de la semana (0 = domingo) calculado sin depender de la zona horaria local. */
export function weekdayOf(isoDate: string): number {
  return new Date(`${isoDate}T12:00:00Z`).getUTCDay();
}

export const TODAY_WEEKDAY = weekdayOf(TODAY_ISO);

export function daysUntil(isoDate: string): number {
  const target = new Date(`${isoDate}T12:00:00Z`).getTime();
  const base = new Date(`${TODAY_ISO}T12:00:00Z`).getTime();
  return Math.round((target - base) / 86400000);
}

export function dueLabel(isoDate: string): string {
  const days = daysUntil(isoDate);
  if (days < 0) return `Venció hace ${Math.abs(days)} día${Math.abs(days) === 1 ? '' : 's'}`;
  if (days === 0) return 'Vence hoy';
  if (days === 1) return 'Vence mañana';
  return days <= 10 ? `Vence en ${days} días` : `Vence el ${formatDate(isoDate)}`;
}

/**
 * Jornada que mostramos por defecto en los paneles: si hoy es día de clase,
 * el mismo día; si es fin de semana, el lunes siguiente.
 */
export function getScheduleTarget(): { day: number; label: string; isToday: boolean } {
  if (TODAY_WEEKDAY >= 1 && TODAY_WEEKDAY <= 5) {
    return { day: TODAY_WEEKDAY, label: 'Hoy', isToday: true };
  }
  const next = new Date(`${TODAY_ISO}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + (TODAY_WEEKDAY === 6 ? 2 : 1));
  const iso = next.toISOString().slice(0, 10);
  return { day: 1, label: formatWeekday(iso), isToday: false };
}

export function greeting(name: string): string {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hour12: false,
      timeZone: TIME_ZONE,
    }).format(DEMO_NOW),
  );
  const part = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches';
  return `${part}, ${name.split(' ')[0]}`;
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function termProgress(start: string, end: string): number {
  const from = new Date(`${start}T00:00:00-05:00`).getTime();
  const to = new Date(`${end}T23:59:00-05:00`).getTime();
  const now = DEMO_NOW.getTime();
  if (now <= from) return 0;
  if (now >= to) return 100;
  return Math.round(((now - from) / (to - from)) * 100);
}

/** Último día de clase (lunes a viernes) hasta la fecha indicada. */
export function latestSchoolDay(iso = TODAY_ISO): string {
  const cursor = new Date(`${iso}T12:00:00Z`);
  while (cursor.getUTCDay() === 0 || cursor.getUTCDay() === 6) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return cursor.toISOString().slice(0, 10);
}

export function isWeekend(iso: string): boolean {
  const day = weekdayOf(iso);
  return day === 0 || day === 6;
}

/** Hora actual de la demostración en formato ISO (America/Lima). */
export function nowIso(): string {
  return new Date().toISOString();
}