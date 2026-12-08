import { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  FileUp,
  Paperclip,
  Send,
  TrendingUp,
  X,
} from 'lucide-react';
import type { JustificationStatus } from '@/types';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { useFamilyStore } from '@/store/familyStore';
import {
  getGuardianChildren,
  getGuardianJustifications,
  getRecentAbsences,
  getStudentAttendance,
} from '@/data/selectors';
import { ATTENDANCE_META } from '@/lib/grades';
import { formatDate, latestSchoolDay } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field, inputStyles, textareaStyles } from '@/components/ui/Field';
import { ChildTabs } from '@/components/domain/ChildTabs';

const JUSTIFICATION_META: Record<
  JustificationStatus,
  { label: string; tone: 'gold' | 'green' | 'red' }
> = {
  enviada: { label: 'Enviada', tone: 'gold' },
  aprobada: { label: 'Aprobada', tone: 'green' },
  rechazada: { label: 'Rechazada', tone: 'red' },
};

export function AttendancePage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const addJustification = useDataStore((state) => state.addJustification);
  const selectedId = useFamilyStore((state) => state.selectedStudentId);

  const initialDate = latestSchoolDay();
  const [form, setForm] = useState({
    from: initialDate,
    to: initialDate,
    reason: '',
    fileName: '',
  });
  const [banner, setBanner] = useState<string | null>(null);

  if (!user) return null;

  const children = getGuardianChildren(db, user.profileId);
  if (children.length === 0) return null;
  const guardianId = user.profileId;

  const child = children.find((item) => item.id === selectedId) ?? children[0];
  const attendance = getStudentAttendance(db, child.id);
  const absences = getRecentAbsences(db, child.id, 6);
  const justifications = getGuardianJustifications(db, user.profileId).filter(
    (row) => row.justification.studentId === child.id,
  );
  const records = db.attendance
    .filter((record) => record.studentId === child.id)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 14);

  const canSubmit = form.reason.trim().length > 0 && form.from !== '' && form.to !== '' && form.from <= form.to;

  function handleSubmit() {
    if (!canSubmit) return;
    addJustification({
      studentId: child.id,
      guardianId,
      from: form.from,
      to: form.to,
      reason: form.reason.trim(),
      ...(form.fileName ? { fileName: form.fileName } : {}),
    });
    setBanner(`La justificación de ${child.firstName} quedó enviada a tutoría.`);
    setForm({ from: initialDate, to: initialDate, reason: '', fileName: '' });
  }

  function prefill(date: string) {
    setForm((current) => ({ ...current, from: date, to: date }));
    document
      .getElementById('justificacion')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return (
    <div>
      <PageHeader
        eyebrow="Familia · Asistencia"
        title="Asistencia y justificaciones"
        description={`Registro del bimestre de ${child.firstName}. Puedes justificar inasistencias con un documento de respaldo.`}
      />

      <ChildTabs className="mb-4" />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Asistencia del bimestre"
          value={`${attendance.rate}%`}
          hint={`${attendance.total} jornadas registradas`}
          icon={TrendingUp}
          tone={attendance.rate >= 90 ? 'green' : 'amber'}
        />
        <StatCard
          label="Tardanzas"
          value={attendance.tardanza}
          hint="Llegadas después de la hora de ingreso"
          icon={CalendarCheck}
          tone="amber"
        />
        <StatCard
          label="Faltas justificadas"
          value={attendance.faltaJustificada}
          hint="Con documento o comunicación previa"
          icon={ClipboardCheck}
          tone="blue"
        />
        <StatCard
          label="Faltas sin justificar"
          value={attendance.faltaInjustificada}
          hint="Requieren regularización"
          icon={ClipboardCheck}
          tone={attendance.faltaInjustificada > 0 ? 'red' : 'green'}
        />
      </div>

      {banner && (
        <Card className="mt-4 flex items-start gap-3 border-success/25 bg-success-soft/60 p-3.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-success">Justificación enviada</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink">{banner}</p>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Cerrar aviso"
            className="text-success/70 transition hover:text-success"
          >
            <X className="h-4 w-4" />
          </button>
        </Card>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <Card id="justificacion" className="p-4 sm:p-5">
            <CardTitle className="mb-3">Nueva justificación</CardTitle>
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Desde" htmlFor="just-from">
                  <input
                    id="just-from"
                    type="date"
                    value={form.from}
                    max={form.to || undefined}
                    onChange={(event) => setForm({ ...form, from: event.target.value })}
                    className={inputStyles}
                  />
                </Field>
                <Field label="Hasta" htmlFor="just-to">
                  <input
                    id="just-to"
                    type="date"
                    value={form.to}
                    min={form.from || undefined}
                    onChange={(event) => setForm({ ...form, to: event.target.value })}
                    className={inputStyles}
                  />
                </Field>
              </div>
              <Field label="Motivo" htmlFor="just-reason">
                <textarea
                  id="just-reason"
                  rows={3}
                  value={form.reason}
                  onChange={(event) => setForm({ ...form, reason: event.target.value })}
                  className={textareaStyles}
                  placeholder="Describe el motivo de la inasistencia o tardanza…"
                />
              </Field>
              <Field
                label="Documento de respaldo"
                htmlFor="just-file"
                hint="Opcional: constancia médica, cita o comunicación. Se simula la carga del archivo."
              >
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="just-file"
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-3 text-xs font-semibold text-navy transition hover:border-blue/30 hover:bg-blue-light/30"
                  >
                    <Paperclip className="h-4 w-4" /> Adjuntar archivo
                    <input
                      id="just-file"
                      type="file"
                      className="sr-only"
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) setForm({ ...form, fileName: file.name });
                      }}
                    />
                  </label>
                  {form.fileName && (
                    <span className="flex min-w-0 items-center gap-1.5 text-[10.5px] text-muted">
                      <FileUp className="h-3.5 w-3.5 shrink-0 text-blue" />
                      <span className="truncate">{form.fileName}</span>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, fileName: '' })}
                        className="shrink-0 font-semibold text-danger hover:underline"
                      >
                        Quitar
                      </button>
                    </span>
                  )}
                </div>
              </Field>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3">
                <p className="text-[10px] text-muted">
                  Tutoría de {child.firstName} recibe la solicitud al enviarla.
                </p>
                <Button onClick={handleSubmit} disabled={!canSubmit}>
                  <Send className="h-4 w-4" /> Enviar justificación
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle className="mb-3" action={<Badge tone="neutral">{justifications.length}</Badge>}>
              Justificaciones enviadas
            </CardTitle>
            {justifications.length === 0 ? (
              <EmptyState
                icon={ClipboardCheck}
                title="Sin justificaciones"
                description="Las solicitudes que envíes aparecerán aquí con su estado."
              />
            ) : (
              <ul className="divide-y divide-line">
                {justifications.map(({ justification }) => {
                  const meta = JUSTIFICATION_META[justification.status];
                  return (
                    <li key={justification.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11.5px] font-semibold text-navy">
                            {formatDate(justification.from)}
                            {justification.from !== justification.to
                              ? ` al ${formatDate(justification.to)}`
                              : ''}
                          </p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
                            {justification.reason}
                          </p>
                          {justification.fileName && (
                            <p className="mt-1 inline-flex items-center gap-1 text-[10px] text-blue">
                              <Paperclip className="h-3 w-3" /> {justification.fileName}
                            </p>
                          )}
                          <p className="mt-1 text-[9.5px] text-muted">
                            Enviada el {formatDate(justification.createdAt.slice(0, 10))}
                          </p>
                        </div>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <CardTitle className="mb-3">Ausencias recientes</CardTitle>
            {absences.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Sin ausencias"
                description="No se registran faltas en el bimestre."
                className="py-6"
              />
            ) : (
              <ul className="space-y-2.5">
                {absences.map((absence) => {
                  const meta = ATTENDANCE_META[absence.state];
                  return (
                    <li
                      key={absence.id}
                      className="rounded-xl border border-line bg-cream/40 px-3 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11.5px] font-semibold text-navy">
                          {formatDate(absence.date)}
                        </p>
                        <Badge tone={meta.tone}>{meta.short}</Badge>
                      </div>
                      <p className="mt-0.5 text-[10px] text-muted">{meta.label}</p>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        {absence.justification ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-success">
                            <CheckCircle2 className="h-3 w-3" /> Justificada
                          </span>
                        ) : (
                          <span className="text-[10px] text-muted">Sin justificación</span>
                        )}
                        <button
                          type="button"
                          onClick={() => prefill(absence.date)}
                          className="text-[10px] font-semibold text-blue hover:underline"
                        >
                          Justificar
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="p-4">
            <CardTitle className="mb-3">Últimos registros</CardTitle>
            <ul className="space-y-1.5">
              {records.map((record) => {
                const meta = ATTENDANCE_META[record.state];
                return (
                  <li key={record.id} className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] text-ink">{formatDate(record.date)}</span>
                    <span className="flex items-center gap-1.5">
                      <span className="text-[10px] text-muted">{meta.label}</span>
                      <Badge tone={meta.tone}>{meta.short}</Badge>
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}