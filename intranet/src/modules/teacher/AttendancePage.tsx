import { useEffect, useState } from 'react';
import { CalendarDays, Check, ClipboardCheck, Save } from 'lucide-react';
import type { AttendanceState } from '@/types';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getStudentAttendance, getStudentsBySection } from '@/data/selectors';
import { ATTENDANCE_META } from '@/lib/grades';
import {
  formatDate,
  formatPercent,
  formatWeekday,
  isWeekend,
  latestSchoolDay,
} from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { inputStyles } from '@/components/ui/Field';
import { cn } from '@/lib/cn';

const STATES: AttendanceState[] = ['presente', 'tardanza', 'falta_justificada', 'falta_injustificada'];

const ACTIVE: Record<AttendanceState, string> = {
  presente: 'border-success/50 bg-success-soft text-success',
  tardanza: 'border-warn/50 bg-warn-soft text-warn',
  falta_justificada: 'border-blue/40 bg-blue-light text-blue',
  falta_injustificada: 'border-danger/40 bg-danger-soft text-danger',
};

interface DraftEntry {
  state: AttendanceState;
  note: string;
}

export function AttendancePage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const saveAttendanceBulk = useDataStore((state) => state.saveAttendanceBulk);

  const sections = db.sections.filter((section) =>
    db.teachings.some(
      (teaching) => teaching.teacherId === user?.profileId && teaching.sectionId === section.id,
    ),
  );

  const [sectionId, setSectionId] = useState(sections[0]?.id ?? '');
  const [date, setDate] = useState(latestSchoolDay());
  const [draft, setDraft] = useState<Record<string, DraftEntry>>({});
  const [snapshot, setSnapshot] = useState('');
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const students = getStudentsBySection(db, sectionId);
  const term = db.schoolYear.terms.find((item) => item.id === db.schoolYear.currentTermId);

  useEffect(() => {
    const next: Record<string, DraftEntry> = {};
    for (const student of getStudentsBySection(db, sectionId)) {
      const record = db.attendance.find(
        (item) => item.studentId === student.id && item.date === date,
      );
      next[student.id] = { state: record?.state ?? 'presente', note: record?.note ?? '' };
    }
    setDraft(next);
    setSnapshot(JSON.stringify(next));
    setSavedAt(null);
    // Solo se recalcula al cambiar de sección o de fecha.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionId, date]);

  if (!user) return null;

  if (sections.length === 0) {
    return (
      <div>
        <PageHeader eyebrow="Docente" title="Asistencia diaria" />
        <Card className="p-6 text-sm text-muted">No tienes secciones asignadas.</Card>
      </div>
    );
  }

  const counts = STATES.reduce(
    (acc, state) => {
      acc[state] = Object.values(draft).filter((entry) => entry.state === state).length;
      return acc;
    },
    {} as Record<AttendanceState, number>,
  );

  const dirty = JSON.stringify(draft) !== snapshot;

  function setEntry(studentId: string, patch: Partial<DraftEntry>) {
    setDraft((current) => ({
      ...current,
      [studentId]: { ...current[studentId], ...patch },
    }));
    setSavedAt(null);
  }

  function markAllPresent() {
    setDraft((current) => {
      const next: Record<string, DraftEntry> = {};
      for (const [studentId, entry] of Object.entries(current)) {
        next[studentId] = { ...entry, state: 'presente' };
      }
      return next;
    });
    setSavedAt(null);
  }

  function handleSave() {
    saveAttendanceBulk(
      Object.entries(draft).map(([studentId, entry]) => ({
        studentId,
        date,
        state: entry.state,
        note: entry.note.trim() || undefined,
      })),
    );
    setSnapshot(JSON.stringify(draft));
    setSavedAt(new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }));
  }

  return (
    <div>
      <PageHeader
        eyebrow={`Docente · ${term?.name ?? ''}`}
        title="Asistencia diaria"
        description="Registra la asistencia de tu sección. Los cambios quedan guardados en la intranet y las familias ven el estado al instante."
        actions={
          <Button onClick={handleSave} disabled={!dirty}>
            <Save className="h-4 w-4" /> Guardar asistencia
          </Button>
        }
      />

      <Card className="mb-4 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">Sección</p>
              <Tabs
                items={sections.map((section) => ({ value: section.id, label: section.name }))}
                value={sectionId}
                onChange={setSectionId}
                ariaLabel="Sección"
              />
            </div>
            <div>
              <label htmlFor="attendance-date" className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-muted">
                Fecha
              </label>
              <input
                id="attendance-date"
                type="date"
                value={date}
                min={term?.start ?? '2026-10-05'}
                max={term?.end ?? '2026-12-18'}
                onChange={(event) => setDate(event.target.value)}
                className={cn(inputStyles, 'w-[170px]')}
              />
            </div>
            <div className="pb-2">
              <p className="text-xs font-semibold text-navy">{formatWeekday(date)}</p>
              <p className="text-[11px] text-muted">{formatDate(date)}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="green">{counts.presente} presentes</Badge>
            <Badge tone="amber">{counts.tardanza} tardanzas</Badge>
            <Badge tone="blue">{counts.falta_justificada} justificadas</Badge>
            <Badge tone="red">{counts.falta_injustificada} injustificadas</Badge>
          </div>
        </div>

        {isWeekend(date) && (
          <p className="mt-3 rounded-lg bg-warn-soft px-3 py-2 text-[11px] font-medium text-warn">
            La fecha elegida es fin de semana; no suele haber clases. Puedes cambiarla a un día de lunes a viernes.
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3">
          <Button variant="secondary" size="sm" onClick={markAllPresent}>
            <Check className="h-4 w-4" /> Marcar todos presentes
          </Button>
          <span className="text-[11px] text-muted">
            {Object.keys(draft).length} estudiantes · {formatPercent(counts.presente / Math.max(1, Object.keys(draft).length) * 100)} presentes hoy
          </span>
          {savedAt && !dirty && (
            <Badge tone="green" className="ml-auto">
              Guardado a las {savedAt}
            </Badge>
          )}
          {dirty && <Badge tone="gold" className="ml-auto">Cambios sin guardar</Badge>}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="hidden items-center justify-between border-b border-line bg-cream/50 px-4 py-2 sm:flex">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Estudiante</p>
          <p className="pr-2 text-[11px] font-bold uppercase tracking-wide text-muted">Estado del día</p>
        </div>
        <div className="divide-y divide-line/70">
          {students.map((student) => {
            const entry = draft[student.id] ?? { state: 'presente' as AttendanceState, note: '' };
            const summary = getStudentAttendance(db, student.id);
            const section = db.sections.find((item) => item.id === student.sectionId);
            return (
              <div key={student.id} className="px-3 py-3 sm:px-4">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <Avatar name={student.fullName} color={student.color} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-navy">{student.fullName}</p>
                      <p className="truncate text-[10.5px] text-muted">
                        {student.code} · {formatPercent(summary.rate)} asistencia en el bimestre
                        {summary.faltaInjustificada > 0 && ` · ${summary.faltaInjustificada} falta(s)`}
                      </p>
                    </div>
                    {entry.state !== 'presente' && (
                      <Badge tone={ATTENDANCE_META[entry.state].tone} className="ml-auto shrink-0 sm:hidden">
                        {ATTENDANCE_META[entry.state].short}
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-1 sm:w-[360px]">
                    {STATES.map((state) => {
                      const active = entry.state === state;
                      return (
                        <button
                          key={state}
                          type="button"
                          onClick={() => setEntry(student.id, { state })}
                          aria-label={`${student.fullName}: ${ATTENDANCE_META[state].label}`}
                          aria-pressed={active}
                          className={cn(
                            'rounded-lg border px-1 py-1.5 text-[10px] font-semibold transition',
                            active ? ACTIVE[state] : 'border-line bg-white text-muted hover:bg-navy-50',
                          )}
                        >
                          <span className="sm:hidden">{ATTENDANCE_META[state].short}</span>
                          <span className="hidden sm:inline">{ATTENDANCE_META[state].label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {entry.state !== 'presente' && (
                  <div className="mt-2 sm:pl-[46px]">
                    <input
                      value={entry.note}
                      onChange={(event) => setEntry(student.id, { note: event.target.value })}
                      placeholder={`Nota para ${section?.name ?? 'la sección'} (opcional): motivo, hora de llegada…`}
                      aria-label={`Nota de asistencia de ${student.fullName}`}
                      className={cn(inputStyles, 'h-9 text-xs')}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-muted">
        <ClipboardCheck className="h-4 w-4 text-blue" />
        Los estados se guardan por estudiante y fecha; puedes corregir cualquier día del bimestre.
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="h-3.5 w-3.5" /> Último día con clases: {formatDate(latestSchoolDay())}
        </span>
      </div>
    </div>
  );
}