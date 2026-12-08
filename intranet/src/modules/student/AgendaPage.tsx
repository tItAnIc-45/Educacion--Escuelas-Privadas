import { useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileUp,
  NotebookPen,
  Upload,
  X,
} from 'lucide-react';
import type { AssessmentType } from '@/types';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import {
  getStudent,
  getStudentTaskRows,
  getUpcomingAssessments,
  type StudentTaskRow,
} from '@/data/selectors';
import { daysUntil, dueLabel, formatDate, formatScore, TODAY_ISO } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Field } from '@/components/ui/Field';
import { cn } from '@/lib/cn';

const ASSESSMENT_LABEL: Record<AssessmentType, string> = {
  practica: 'Práctica',
  examen: 'Examen',
  proyecto: 'Proyecto',
  tarea: 'Tarea',
};

type TaskState = 'pendiente' | 'vencida' | 'entregada' | 'calificada';

const STATE_META: Record<TaskState, { label: string; tone: BadgeTone }> = {
  pendiente: { label: 'Por entregar', tone: 'gold' },
  vencida: { label: 'No entregada', tone: 'red' },
  entregada: { label: 'En revisión', tone: 'blue' },
  calificada: { label: 'Calificada', tone: 'green' },
};

export function AgendaPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const submitTask = useDataStore((state) => state.submitTask);

  const [tab, setTab] = useState('por_entregar');
  const [uploadRow, setUploadRow] = useState<StudentTaskRow | null>(null);
  const [fileName, setFileName] = useState('');
  const [banner, setBanner] = useState<string | null>(null);

  if (!user) return null;

  const student = getStudent(db, user.profileId);
  if (!student) return null;
  const studentId = student.id;

  const rows = getStudentTaskRows(db, studentId);
  const stateOf = (row: StudentTaskRow): TaskState => {
    if (row.submission?.status === 'calificado') return 'calificada';
    if (row.submission) return 'entregada';
    if (row.task.dueDate < TODAY_ISO) return 'vencida';
    return 'pendiente';
  };

  const counts = { pendiente: 0, vencida: 0, entregada: 0, calificada: 0 };
  for (const row of rows) counts[stateOf(row)] += 1;

  const pendingRows = rows.filter((row) => !row.submission);
  const filtered =
    tab === 'todas'
      ? rows
      : tab === 'por_entregar'
        ? pendingRows
        : rows.filter((row) => stateOf(row) === tab);

  const upcoming = getUpcomingAssessments(db, student.sectionId).slice(0, 5);

  function handleUpload() {
    if (!uploadRow || !fileName.trim()) return;
    const late = uploadRow.task.dueDate < TODAY_ISO;
    submitTask(uploadRow.task.id, studentId, fileName.trim());
    setBanner(
      `${uploadRow.task.title} quedó registrada${late ? ' fuera de plazo (entrega atrasada)' : ''}.`,
    );
    setFileName('');
    setUploadRow(null);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Alumno · Entregas"
        title="Mi agenda"
        description="Tareas del bimestre con su fecha límite, estado de revisión y entrega de archivos."
      />

      {banner && (
        <Card className="mb-4 flex items-start gap-3 border-success/25 bg-success-soft/60 p-3.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-success">Entrega registrada</p>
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

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Por entregar"
          value={counts.pendiente + counts.vencida}
          hint="Incluye tareas con plazo vencido"
          icon={ClipboardList}
          tone={counts.vencida > 0 ? 'red' : 'gold'}
        />
        <StatCard
          label="En revisión"
          value={counts.entregada}
          hint="El docente aún no publica la nota"
          icon={Clock3}
          tone="blue"
        />
        <StatCard
          label="Calificadas"
          value={counts.calificada}
          hint="Entregas con nota y comentario"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Próximas evaluaciones"
          value={upcoming.length}
          hint="Programadas por tus docentes"
          icon={NotebookPen}
          tone="navy"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-4 sm:p-5">
          <Tabs
            className="mb-4 flex-nowrap overflow-x-auto"
            items={[
              { value: 'por_entregar', label: 'Por entregar', count: pendingRows.length },
              { value: 'entregada', label: 'En revisión', count: counts.entregada },
              { value: 'calificada', label: 'Calificadas', count: counts.calificada },
              { value: 'todas', label: 'Todas', count: rows.length },
            ]}
            value={tab}
            onChange={setTab}
            ariaLabel="Filtrar tareas"
          />

          {filtered.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="Nada pendiente en esta vista"
              description="Cuando tus docentes publiquen una nueva tarea aparecerá aquí."
            />
          ) : (
            <ul className="divide-y divide-line">
              {filtered.map((row) => {
                const state = stateOf(row);
                const meta = STATE_META[state];
                const submitted = row.submission !== null;
                return (
                  <li key={row.task.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-start gap-3">
                      <span
                        className="mt-0.5 h-9 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: row.course.color }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-xs font-semibold text-navy sm:text-[13px]">
                            {row.task.title}
                          </p>
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                        </div>
                        <p className="mt-0.5 text-[10.5px] text-muted">
                          {row.course.name} · {row.teacher?.name ?? 'Docente'}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink/80">
                          {row.task.description}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3 w-3" />
                            {formatDate(row.task.dueDate)} · {dueLabel(row.task.dueDate)}
                          </span>
                          {row.submission?.fileName && (
                            <span className="inline-flex max-w-full items-center gap-1 truncate">
                              <FileUp className="h-3 w-3 shrink-0" />
                              {row.submission.fileName}
                            </span>
                          )}
                          {row.submission?.submittedAt && (
                            <span>Subida: {formatDate(row.submission.submittedAt)}</span>
                          )}
                        </div>
                        {row.submission?.status === 'calificado' && (
                          <div className="mt-2 rounded-xl bg-cream/70 px-3 py-2">
                            <p className="text-[10.5px] font-semibold text-success">
                              Nota: {formatScore(row.submission.score)}/20
                            </p>
                            {row.submission.feedback && (
                              <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
                                {row.submission.feedback}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        {state !== 'calificada' && (
                          <Button
                            size="sm"
                            variant={submitted ? 'secondary' : 'primary'}
                            onClick={() => {
                              setUploadRow(row);
                              setFileName('');
                            }}
                          >
                            <Upload className="h-3.5 w-3.5" />
                            {submitted ? 'Reemplazar' : 'Subir'}
                          </Button>
                        )}
                        {submitted && daysUntil(row.task.dueDate) < 0 && state !== 'calificada' && (
                          <span className="text-[9.5px] font-semibold text-warn">
                            Entrega atrasada
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="p-4">
            <CardTitle className="mb-3">Próximas evaluaciones</CardTitle>
            {upcoming.length === 0 ? (
              <p className="text-xs text-muted">No hay evaluaciones programadas por ahora.</p>
            ) : (
              <ul className="space-y-2.5">
                {upcoming.map(({ assessment, course, teacher }) => (
                  <li key={assessment.id} className="flex items-start gap-2.5">
                    <span
                      className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[9px] font-bold text-white"
                      style={{ backgroundColor: course.color }}
                    >
                      {course.short.slice(0, 2)}
                    </span>
                    <div className="min-w-0" >
                      <p className="truncate text-[11.5px] font-semibold text-navy">
                        {assessment.title}
                      </p>
                      <p className="text-[10.5px] text-muted">
                        {course.short} · {ASSESSMENT_LABEL[assessment.type]} · peso {assessment.weight}%
                      </p>
                      <p className="text-[10px] text-muted">
                        {formatDate(assessment.date)} · {teacher?.name.split(' ')[0] ?? 'Docente'}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="bg-navy p-4 text-white">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-gold">
              <FileUp className="h-4 w-4" /> ¿Cómo entrego?
            </p>
            <ol className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-white/75">
              <li>1. Abre la tarea y revisa la rúbrica del curso.</li>
              <li>2. Sube un PDF o DOCX con tu nombre y apellido.</li>
              <li>3. Verifica el estado: en revisión o calificada.</li>
            </ol>
            <p className="mt-2 text-[10px] leading-relaxed text-white/50">
              Demostración: los archivos se registran en la intranet, sin subirlos a un servidor.
            </p>
          </Card>
        </div>
      </div>

      <Modal
        open={uploadRow !== null}
        onClose={() => setUploadRow(null)}
        title="Subir entrega"
        description={
          uploadRow
            ? `${uploadRow.task.title} · ${uploadRow.course.name} · vence el ${formatDate(uploadRow.task.dueDate)}`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setUploadRow(null)}>
              Cancelar
            </Button>
            <Button onClick={handleUpload} disabled={!fileName.trim()}>
              <Upload className="h-4 w-4" /> Registrar entrega
            </Button>
          </>
        }
      >
        {uploadRow && (
          <div className="space-y-4">
            <p className="rounded-xl bg-cream/70 px-3 py-2.5 text-[11px] leading-relaxed text-muted">
              {uploadRow.task.description}
            </p>
            <Field
              label="Archivo de la entrega"
              htmlFor="task-file"
              hint={
                uploadRow.task.dueDate < TODAY_ISO
                  ? 'El plazo ya venció: la entrega quedará marcada como atrasada.'
                  : 'Formatos admitidos: PDF, DOCX o ZIP hasta 20 MB (simulado).'
              }
            >
              <label
                htmlFor="task-file"
                className={cn(
                  'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line bg-cream/40 px-4 py-6 text-center transition hover:border-blue/40 hover:bg-blue-light/20',
                )}
              >
                <FileUp className="h-6 w-6 text-navy/70" />
                <span className="text-xs font-semibold text-navy">
                  {fileName || 'Selecciona o arrastra tu archivo'}
                </span>
                <span className="text-[10px] text-muted">Haz clic para elegir un archivo local</span>
                <input
                  id="task-file"
                  type="file"
                  accept=".pdf,.doc,.docx,.zip,.png,.jpg,.jpeg"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) setFileName(file.name);
                  }}
                />
              </label>
            </Field>
            {fileName && (
              <div className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2">
                <FileUp className="h-4 w-4 shrink-0 text-blue" />
                <p className="min-w-0 flex-1 truncate text-[11px] font-semibold text-navy">{fileName}</p>
                <button
                  type="button"
                  onClick={() => setFileName('')}
                  className="text-[10px] font-semibold text-danger hover:underline"
                >
                  Quitar
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}