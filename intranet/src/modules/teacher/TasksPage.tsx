import { useState } from 'react';
import { CheckCircle2, ClipboardList, FileText, Plus, Send } from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getPendingSubmissions } from '@/data/selectors';
import { dueLabel, formatDate, formatScore, TODAY_ISO } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Field, inputStyles, selectStyles, textareaStyles } from '@/components/ui/Field';
import { ProgressBar } from '@/components/ui/ProgressBar';

export function TasksPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const reviewSubmission = useDataStore((state) => state.reviewSubmission);
  const createTask = useDataStore((state) => state.createTask);

  const [tab, setTab] = useState('revisar');
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [savedName, setSavedName] = useState<string | null>(null);

  const teachings = db.teachings.filter((teaching) => teaching.teacherId === user?.profileId);
  const pending = getPendingSubmissions(db, user?.profileId ?? '');

  const tasks = db.courseTasks
    .filter((task) => teachings.some((teaching) => teaching.id === task.teachingId))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const [form, setForm] = useState({
    teachingId: teachings[0]?.id ?? '',
    title: '',
    description: '',
    dueDate: '2026-12-11',
    maxScore: '20',
  });

  if (!user) return null;

  const reviewRow = reviewId ? pending.find((row) => row.submission.id === reviewId) ?? null : null;

  function openReview(submissionId: string, currentScore?: number, currentFeedback?: string) {
    setReviewId(submissionId);
    setScore(currentScore !== undefined ? String(currentScore) : '');
    setFeedback(currentFeedback ?? '');
  }

  function handleReview() {
    if (!reviewRow) return;
    const value = Number(score);
    if (Number.isNaN(value) || value < 0 || value > 20) return;
    reviewSubmission(reviewRow.submission.id, value, feedback.trim());
    setSavedName(reviewRow.student.fullName);
    setReviewId(null);
  }

  function handleCreate() {
    if (!form.title.trim() || !form.teachingId) return;
    createTask({
      teachingId: form.teachingId,
      title: form.title.trim(),
      description: form.description.trim() || 'Revisa la indicación publicada en clase.',
      dueDate: form.dueDate,
      maxScore: Number(form.maxScore) || 20,
      termId: db.schoolYear.currentTermId,
    });
    setForm((current) => ({ ...current, title: '', description: '' }));
    setCreateOpen(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow={`Docente · ${pending.length} pendientes`}
        title="Tareas y entregas"
        description="Revisa lo que entregaron tus estudiantes, califica con retroalimentación y publica nuevas tareas."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Nueva tarea
          </Button>
        }
      />

      {savedName && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2 text-xs font-medium text-success">
          <CheckCircle2 className="h-4 w-4" /> Calificación guardada para {savedName}. Se notificó al estudiante y a su familia.
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={[
            { value: 'revisar', label: 'Por revisar', count: pending.length },
            { value: 'todas', label: 'Todas las tareas', count: tasks.length },
          ]}
          value={tab}
          onChange={setTab}
          ariaLabel="Vista de tareas"
        />
        <p className="text-[11px] text-muted">
          {pending.length === 0 ? 'Todo revisado por ahora.' : `${pending.length} entregas esperando calificación.`}
        </p>
      </div>

      {tab === 'revisar' &&
        (pending.length === 0 ? (
          <Card>
            <EmptyState
              icon={CheckCircle2}
              title="Sin entregas por revisar"
              description="Cuando un estudiante suba una tarea aparecerá aquí para calificarla."
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {pending.map((row) => (
              <Card key={row.submission.id} className="p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Avatar name={row.student.fullName} color={row.student.color} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-navy">{row.student.fullName}</p>
                    <p className="text-[11px] text-muted">
                      {row.course.name} · {row.task.title}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-muted">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" /> {row.submission.fileName ?? 'entrega.pdf'}
                      </span>
                      <span>
                        Entregado {formatDate(row.submission.submittedAt?.slice(0, 10) ?? TODAY_ISO)}
                      </span>
                      <Badge tone={row.submission.status === 'atrasado' ? 'red' : 'blue'}>
                        {row.submission.status === 'atrasado' ? 'Fuera de plazo' : 'A tiempo'}
                      </Badge>
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      openReview(row.submission.id, row.submission.score, row.submission.feedback)
                    }
                  >
                    Revisar y calificar
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ))}

      {tab === 'todas' && (
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <Card>
              <EmptyState icon={ClipboardList} title="Aún no has publicado tareas" />
            </Card>
          ) : (
            tasks.map((task) => {
              const teaching = db.teachings.find((item) => item.id === task.teachingId);
              const course = teaching ? db.courses.find((item) => item.id === teaching.courseId) : null;
              const section = teaching ? db.sections.find((item) => item.id === teaching.sectionId) : null;
              const total = teaching
                ? db.students.filter((student) => student.sectionId === teaching.sectionId).length
                : 0;
              const submissions = db.submissions.filter((item) => item.courseTaskId === task.id);
              const graded = submissions.filter((item) => item.status === 'calificado');
              const pendingReview = submissions.filter((item) => item.status === 'entregado').length;
              const average =
                graded.length > 0
                  ? Math.round(
                      (graded.reduce((sum, item) => sum + (item.score ?? 0), 0) / graded.length) * 10,
                    ) / 10
                  : null;

              return (
                <Card key={task.id} className="p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-navy">{task.title}</p>
                        <Badge tone={task.dueDate < TODAY_ISO ? 'neutral' : 'gold'}>
                          {dueLabel(task.dueDate)}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {course?.name} · {section?.name} · {formatDate(task.dueDate)} · hasta {task.maxScore} puntos
                      </p>
                      <p className="mt-2 line-clamp-2 text-xs text-muted">{task.description}</p>
                    </div>
                    <div className="flex shrink-0 gap-2 sm:flex-col sm:items-end">
                      <Badge tone={pendingReview > 0 ? 'amber' : 'green'}>
                        {pendingReview > 0 ? `${pendingReview} por revisar` : 'Al día'}
                      </Badge>
                      <Badge tone="blue">Promedio {formatScore(average)}</Badge>
                    </div>
                  </div>
                  <div className="mt-3">
                    <ProgressBar
                      value={total === 0 ? 0 : (submissions.length / total) * 100}
                      tone="navy"
                      label={`${submissions.length} de ${total} entregas`}
                    />
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      <Modal
        open={Boolean(reviewRow)}
        onClose={() => setReviewId(null)}
        title="Revisar entrega"
        description={reviewRow ? `${reviewRow.student.fullName} · ${reviewRow.task.title}` : undefined}
        width="max-w-xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setReviewId(null)}>
              Cancelar
            </Button>
            <Button onClick={handleReview} disabled={!score || Number(score) < 0 || Number(score) > 20}>
              <Send className="h-4 w-4" /> Guardar calificación
            </Button>
          </>
        }
      >
        {reviewRow && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-line bg-cream/50 p-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-white text-blue ring-1 ring-line">
                <FileText className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-navy">
                  {reviewRow.submission.fileName ?? 'entrega.pdf'}
                </p>
                <p className="text-[10.5px] text-muted">
                  {reviewRow.course.name} · entregado {formatDate(reviewRow.submission.submittedAt?.slice(0, 10) ?? TODAY_ISO)}
                </p>
              </div>
              <Badge tone="neutral">Vista simulada</Badge>
            </div>

            <Field label={`Nota (0 a ${reviewRow.task.maxScore})`} htmlFor="review-score">
              <input
                id="review-score"
                type="number"
                min={0}
                max={reviewRow.task.maxScore}
                step={0.5}
                value={score}
                onChange={(event) => setScore(event.target.value)}
                className={inputStyles}
              />
            </Field>

            <Field label="Retroalimentación" htmlFor="review-feedback" hint="Se envía al estudiante y a su familia.">
              <textarea
                id="review-feedback"
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
                rows={4}
                className={textareaStyles}
                placeholder="Logros, aspectos a mejorar y una recomendación concreta…"
              />
            </Field>
          </div>
        )}
      </Modal>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nueva tarea"
        description="Se publica de inmediato en la agenda de los estudiantes."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreate} disabled={!form.title.trim() || !form.teachingId}>
              <Plus className="h-4 w-4" /> Publicar tarea
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Curso y sección" htmlFor="task-teaching">
            <select
              id="task-teaching"
              value={form.teachingId}
              onChange={(event) => setForm({ ...form, teachingId: event.target.value })}
              className={selectStyles}
            >
              {teachings.map((teaching) => {
                const course = db.courses.find((item) => item.id === teaching.courseId);
                const section = db.sections.find((item) => item.id === teaching.sectionId);
                return (
                  <option key={teaching.id} value={teaching.id}>
                    {course?.name} · {section?.name}
                  </option>
                );
              })}
            </select>
          </Field>
          <Field label="Título" htmlFor="task-title">
            <input
              id="task-title"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              className={inputStyles}
              placeholder="Ficha de refuerzo, proyecto…"
              maxLength={80}
            />
          </Field>
          <Field label="Indicación" htmlFor="task-description">
            <textarea
              id="task-description"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              rows={3}
              className={textareaStyles}
              placeholder="Describe qué deben entregar y cómo…"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Fecha límite" htmlFor="task-due">
              <input
                id="task-due"
                type="date"
                value={form.dueDate}
                onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
                className={inputStyles}
              />
            </Field>
            <Field label="Puntaje máximo" htmlFor="task-score">
              <input
                id="task-score"
                type="number"
                min={5}
                max={20}
                value={form.maxScore}
                onChange={(event) => setForm({ ...form, maxScore: event.target.value })}
                className={inputStyles}
              />
            </Field>
          </div>
        </div>
      </Modal>
    </div>
  );
}