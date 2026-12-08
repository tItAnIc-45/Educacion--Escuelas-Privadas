import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Tabs } from '@/components/ui/Tabs';
import { EmptyState } from '@/components/ui/EmptyState';
import { TODAY_WEEKDAY } from '@/lib/format';
import { cn } from '@/lib/cn';

export interface WeekSlot {
  id: string;
  day: number;
  start: string;
  end: string;
  title: string;
  subtitle?: string;
  room?: string;
  color?: string;
}

const DAYS = [
  { value: '1', label: 'Lunes' },
  { value: '2', label: 'Martes' },
  { value: '3', label: 'Miércoles' },
  { value: '4', label: 'Jueves' },
  { value: '5', label: 'Viernes' },
];

export function WeekSchedule({ slots, className }: { slots: WeekSlot[]; className?: string }) {
  const initialDay = TODAY_WEEKDAY >= 1 && TODAY_WEEKDAY <= 5 ? TODAY_WEEKDAY : 1;
  const [day, setDay] = useState(String(initialDay));

  if (slots.length === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Sin horario registrado"
        description="Aún no se ha publicado el horario para esta sección."
        className={className}
      />
    );
  }

  const times = [...new Set(slots.map((slot) => `${slot.start}|${slot.end}`))]
    .sort((a, b) => a.localeCompare(b))
    .map((value) => value.split('|'));

  const byCell = new Map<string, WeekSlot>();
  for (const slot of slots) {
    byCell.set(`${slot.day}|${slot.start}`, slot);
  }

  const daySlots = slots
    .filter((slot) => slot.day === Number(day))
    .sort((a, b) => a.start.localeCompare(b.start));

  return (
    <div className={className}>
      {/* Escritorio: rejilla semanal */}
      <div className="hidden overflow-hidden rounded-xl border border-line md:block">
        <div className="grid grid-cols-[64px_repeat(5,minmax(0,1fr))] bg-navy-50/60">
          <span className="px-2 py-2 text-[10px] font-bold uppercase tracking-wide text-muted">Hora</span>
          {DAYS.map((item) => (
            <span
              key={item.value}
              className={cn(
                'px-2 py-2 text-center text-[11px] font-bold uppercase tracking-wide',
                Number(item.value) === TODAY_WEEKDAY ? 'text-blue' : 'text-muted',
              )}
            >
              {item.label}
            </span>
          ))}
        </div>
        {times.map(([start, end]) => (
          <div
            key={start}
            className="grid grid-cols-[64px_repeat(5,minmax(0,1fr))] border-t border-line"
          >
            <div className="bg-cream/40 px-2 py-2 text-[10px] font-semibold leading-tight text-muted">
              {start}
              <span className="block text-[9px] font-normal">{end}</span>
            </div>
            {DAYS.map((item) => {
              const slot = byCell.get(`${item.value}|${start}`);
              return (
                <div key={item.value} className="min-h-[68px] border-l border-line/70 p-1.5">
                  {slot ? (
                    <div
                      className="h-full rounded-lg border-l-[3px] bg-white px-2 py-1.5 shadow-sm ring-1 ring-line/70"
                      style={{ borderLeftColor: slot.color ?? '#0d4c92' }}
                    >
                      <p className="truncate text-[11px] font-semibold leading-tight text-navy">{slot.title}</p>
                      {slot.subtitle && (
                        <p className="truncate text-[10px] text-muted">{slot.subtitle}</p>
                      )}
                      {slot.room && (
                        <p className="mt-0.5 truncate text-[9px] text-muted/80">{slot.room}</p>
                      )}
                    </div>
                  ) : (
                    <span className="block h-full rounded-lg bg-cream/30" aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Móvil: día seleccionado */}
      <div className="md:hidden">
        <Tabs
          items={DAYS.map((item) => ({ value: item.value, label: item.label.slice(0, 3) }))}
          value={day}
          onChange={setDay}
          ariaLabel="Día de la semana"
          className="mb-3 flex-nowrap overflow-x-auto"
        />
        {daySlots.length === 0 ? (
          <EmptyState icon={CalendarDays} title="Sin clases este día" />
        ) : (
          <ol className="space-y-2">
            {daySlots.map((slot) => (
              <li
                key={slot.id}
                className="flex items-start gap-3 rounded-xl border border-line bg-white p-3"
              >
                <div className="w-12 shrink-0 text-[11px] font-semibold text-navy">
                  {slot.start}
                  <span className="block text-[10px] font-normal text-muted">{slot.end}</span>
                </div>
                <div
                  className="min-w-0 flex-1 border-l-[3px] pl-3"
                  style={{ borderLeftColor: slot.color ?? '#0d4c92' }}
                >
                  <p className="text-sm font-semibold leading-tight text-navy">{slot.title}</p>
                  {slot.subtitle && <p className="text-[11px] text-muted">{slot.subtitle}</p>}
                  {slot.room && <p className="text-[10px] text-muted/80">{slot.room}</p>}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}