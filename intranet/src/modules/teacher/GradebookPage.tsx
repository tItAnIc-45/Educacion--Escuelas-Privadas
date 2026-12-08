import { useEffect, useState } from 'react';
import { MessageSquare, NotebookPen, Save, X } from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getAssessmentsForTeaching, getStudentsBySection } from '@/data/selectors';
import { scoreTone, weightedAverage } from '@/lib/grades';
import { formatDate, formatScore } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { Field, selectStyles, textareaStyles } from '@/components/ui/Field';
import { cn } from '@/lib/cn';

const TONE_CELL = {
  high: 'text-success',
  mid: 'text-navy',
  low: 'text-danger',
} as const;

export function GradebookPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const setGrade = useDataStore((state) => state.setGrade);

  const teachings = db.teachings.filter((teaching) => teaching.teacherId === user?.profileId);
  const sections = db.sections.filter((section) =>
    teachings.some((teaching) => teaching.sectionId === section.id),
  );

  const [sectionId, setSectionId] = useState(sections[0]?.id ?? '');
  const sectionTeachings = teachings.filter((teaching) => teaching.sectionId === sectionId);
  const [teachingId, setTeachingId] = useState(sectionTeachings[0]?.id ?? '');
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [snapshot, setSnapshot] = useState('');
  const [feedbackFor, setFeedbackFor] = useState<{ studentId: string; assessmentId: string } | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  useEffect(() => {
    const first = teachings.find((teaching) => teaching.sectionId === sectionId);
    setTeachingId(first?.id ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionId]);

  const teaching =
    teachings.find((item) => item.id === teachingId && item.sectionId === sectionId) ?? null;
  const course = teaching ? db.courses.find((item) => item.id === teaching.courseId) ?? null : null;
  const assessments = teaching ? getAssessmentsForTeaching(db, teaching.id) : [];
  const students = teaching ? getStudentsBySection(db, teaching.sectionId) : [];
  const closedTermIds = new Set(
    db.schoolYear.terms.filter((term) => term.closed).map((term) => term.id),
  );
  const isLocked = (assessmentId: string) => {
    const assessment = db.assessments.find((item) => item.id === assessmentId);
    return assessment ? closedTermIds.has(assessment.termId) : false;
  };
  const lockedCount = assessments.filter((assessment) => isLocked(assessment.id)).length;

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const assessment of assessments) {
      for (const student of students) {
        const grade = db.grades.find(
          (item) => item.assessmentId === assessment.id && item.studentId === student.id,
        );
        next[`${assessment.id}:${student.id}`] = grade ? String(grade.score) : '';
      }
    }
    setDraft(next);
    setSnapshot(JSON.stringify(next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teachingId]);

  if (!user) return null;

  if (teachings.length === 0) {
    return (
      <div>
        <PageHeader eyebrow="Docente" title="Libreta de notas" />
        <Card className="p-6 text-sm text-muted">No tienes cursos asignados.</Card>
      </div>
    );
  }

  const dirty = JSON.stringify(draft) !== snapshot;

  function studentAverage(studentId: string): number | null {
    return weightedAverage(
      assessments.map((assessment) => {
        const raw = draft[`${assessment.id}:${studentId}`];
        return { score: raw ? Number(raw) : Number.NaN, weight: assessment.weight };
      }),
    );
  }

  const gradedCount = Object.values(draft).filter((value) => value.trim() !== '').length;
  const averages = students
    .map((student) => studentAverage(student.id))
    .filter((value): value is number => value !== null);
  const classAverage =
    averages.length > 0
      ? Math.round((averages.reduce((total, value) => total + value, 0) / averages.length) * 10) / 10
      : null;
  const approved = averages.filter((value) => value >= 11).length;

  function handleSave() {
    for (const assessment of assessments) {
      if (isLocked(assessment.id)) continue;
      for (const student of students) {
        const key = `${assessment.id}:${student.id}`;
        const raw = draft[key] ?? '';
        const existing = db.grades.find(
          (item) => item.assessmentId === assessment.id && item.studentId === student.id,
        );
        if (raw.trim() === '') {
          if (existing) setGrade(assessment.id, student.id, null);
          continue;
        }
        const value = Number(raw);
        if (Number.isNaN(value)) continue;
        if (!existing || existing.score !== value) {
          setGrade(assessment.id, student.id, value);
        }
      }
    }
    setSnapshot(JSON.stringify(draft));
  }

  function openFeedback(studentId: string, assessmentId?: string) {
    if (assessmentId && isLocked(assessmentId)) return;
    const target =
      assessmentId ??
      assessments.find((assessment) => {
        if (isLocked(assessment.id)) return false;
        const grade = db.grades.find(
          (item) => item.assessmentId === assessment.id && item.studentId === studentId,
        );
        return Boolean(grade);
      })?.id ??
      assessments.find((assessment) => !isLocked(assessment.id))?.id;
    if (!target) return;
    const grade = db.grades.find(
      (item) => item.assessmentId === target && item.studentId === studentId,
    );
    setFeedbackFor({ studentId, assessmentId: target });
    setFeedbackText(grade?.feedback ?? '');
  }

  function saveFeedback() {
    if (!feedbackFor || isLocked(feedbackFor.assessmentId)) return;
    const raw = draft[`${feedbackFor.assessmentId}:${feedbackFor.studentId}`];
    const value = raw && raw.trim() !== '' ? Number(raw) : null;
    setGrade(feedbackFor.assessmentId, feedbackFor.studentId, value, feedbackText.trim());
    setFeedbackFor(null);
  }

  const feedbackStudent = feedbackFor
    ? students.find((student) => student.id === feedbackFor.studentId) ?? null
    : null;
  const feedbackAssessment = feedbackFor
    ? assessments.find((assessment) => assessment.id === feedbackFor.assessmentId) ?? null
    : null;

  return (
    <div>
      <PageHeader
        eyebrow={`Docente · ${course?.name ?? ''}`}
        title="Libreta de notas"
        description="Registra las notas por evaluación. El promedio se calcula con los pesos de la columna y se actualiza al instante."
        actions={
          <Button onClick={handleSave} disabled={!dirty}>
            <Save className="h-4 w-4" /> Guardar notas
          </Button>
        }
      />

      <Card className="mb-4 p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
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
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">Curso</p>
              <Tabs
                items={sectionTeachings.map((item) => ({
                  value: item.id,
                  label: db.courses.find((entry) => entry.id === item.courseId)?.short ?? 'Curso',
                }))}
                value={teachingId}
                onChange={setTeachingId}
                ariaLabel="Curso"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="navy">Promedio del aula: {formatScore(classAverage)}</Badge>
            <Badge tone="green">
              {approved}/{averages.length} aprobados
            </Badge>
            <Badge tone="neutral">
              {gradedCount}/{assessments.length * students.length} notas
            </Badge>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Pesos:</p>
          {assessments.map((assessment) => (
            <Badge key={assessment.id} tone="gold">
              {assessment.title} · {assessment.weight}%
            </Badge>
          ))}
          {dirty && <Badge tone="gold" className="ml-auto">Cambios sin guardar</Badge>}
        </div>
        {lockedCount > 0 && (
          <p className="mt-3 rounded-lg bg-navy-50/60 px-3 py-2 text-[10.5px] leading-relaxed text-muted">
            Las evaluaciones de bimestres cerrados aparecen bloqueadas. Si necesitas corregir una
            nota, solicita a Dirección que reabra el bimestre.
          </p>
        )}
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="bg-cream/60 text-[10.5px] uppercase tracking-wide text-muted">
                <th className="sticky left-0 z-10 bg-cream/90 px-4 py-2.5 font-bold">Estudiante</th>
                {assessments.map((assessment) => (
                  <th key={assessment.id} className="min-w-[120px] px-2 py-2.5 text-center font-bold">
                    {assessment.title}
                    <span className="block text-[9.5px] font-semibold normal-case text-muted/80">
                      {assessment.weight}% · {formatDate(assessment.date)}
                    </span>
                  </th>
                ))}
                <th className="px-3 py-2.5 text-center font-bold">Promedio</th>
                <th className="px-3 py-2.5 text-center font-bold">Retroalimentación</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const average = studentAverage(student.id);
                return (
                  <tr key={student.id} className="border-t border-line/70 hover:bg-navy-50/30">
                    <td className="sticky left-0 z-10 bg-white px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={student.fullName} color={student.color} size="xs" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-navy">{student.fullName}</p>
                          <p className="text-[10px] text-muted">{student.code}</p>
                        </div>
                      </div>
                    </td>
                    {assessments.map((assessment) => {
                      const key = `${assessment.id}:${student.id}`;
                      const value = draft[key] ?? '';
                      const numeric = value.trim() === '' ? null : Number(value);
                      const hasFeedback = db.grades.some(
                        (item) =>
                          item.assessmentId === assessment.id &&
                          item.studentId === student.id &&
                          Boolean(item.feedback),
                      );
                      return (
                        <td key={assessment.id} className="px-2 py-2 text-center">
                          <input
                            type="number"
                            min={0}
                            max={20}
                            step={0.5}
                            value={value}
                            disabled={isLocked(assessment.id)}
                            onChange={(event) =>
                              setDraft((current) => ({ ...current, [key]: event.target.value }))
                            }
                            aria-label={`${student.fullName} · ${assessment.title}`}
                            placeholder="—"
                            className={cn(
                              'h-9 w-16 rounded-lg border border-line bg-white text-center text-sm font-semibold transition focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/15 disabled:cursor-not-allowed disabled:bg-navy-50/70 disabled:text-muted',
                              numeric !== null && TONE_CELL[scoreTone(numeric)],
                              hasFeedback && 'ring-1 ring-gold/30',
                            )}
                          />
                        </td>
                      );
                    })}
                    <td className="px-3 py-2 text-center">
                      <span
                        className={cn(
                          'inline-flex min-w-[44px] justify-center rounded-lg px-2 py-1 text-sm font-bold',
                          average === null
                            ? 'bg-navy-50 text-muted'
                            : average >= 17
                              ? 'bg-success-soft text-success'
                              : average >= 11
                                ? 'bg-blue-light text-blue'
                                : 'bg-danger-soft text-danger',
                        )}
                      >
                        {formatScore(average)}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => openFeedback(student.id)}
                        aria-label={`Retroalimentación de ${student.fullName}`}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-white text-muted transition hover:border-blue/40 hover:text-blue"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
        <NotebookPen className="h-4 w-4 text-blue" /> Las celdas con borde dorado ya tienen retroalimentación escrita.
      </p>

      <Modal
        open={Boolean(feedbackFor)}
        onClose={() => setFeedbackFor(null)}
        title="Retroalimentación"
        description={
          feedbackStudent && feedbackAssessment
            ? `${feedbackStudent.fullName} · ${feedbackAssessment.title}`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setFeedbackFor(null)}>
              Cancelar
            </Button>
            <Button onClick={saveFeedback}>
              <Save className="h-4 w-4" /> Guardar comentario
            </Button>
          </>
        }
      >
        {feedbackFor && (
          <div className="space-y-4">
            <Field label="Evaluación" htmlFor="feedback-assessment">
              <select
                id="feedback-assessment"
                value={feedbackFor.assessmentId}
                onChange={(event) => {
                  const assessmentId = event.target.value;
                  const grade = db.grades.find(
                    (item) =>
                      item.assessmentId === assessmentId &&
                      item.studentId === feedbackFor.studentId,
                  );
                  setFeedbackFor({ ...feedbackFor, assessmentId });
                  setFeedbackText(grade?.feedback ?? '');
                }}
                className={selectStyles}
              >
                {assessments.map((assessment) => (
                  <option key={assessment.id} value={assessment.id}>
                    {assessment.title} · {assessment.weight}%
                  </option>
                ))}
              </select>
            </Field>

            <div className="flex items-center justify-between rounded-xl bg-cream/70 px-3 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Nota registrada</p>
              <p className="text-sm font-bold text-navy">
                {formatScore(
                  draft[`${feedbackFor.assessmentId}:${feedbackFor.studentId}`]
                    ? Number(draft[`${feedbackFor.assessmentId}:${feedbackFor.studentId}`])
                    : null,
                )}
                <span className="text-[11px] font-medium text-muted"> / 20</span>
              </p>
            </div>

            <Field label="Comentario para el estudiante y su familia" htmlFor="feedback-text">
              <textarea
                id="feedback-text"
                value={feedbackText}
                onChange={(event) => setFeedbackText(event.target.value)}
                rows={5}
                className={textareaStyles}
                placeholder="Describe logros, aspectos a mejorar y una recomendación concreta…"
              />
            </Field>

            <button
              type="button"
              onClick={() => setFeedbackFor(null)}
              className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-navy"
            >
              <X className="h-3 w-3" /> Cerrar sin guardar
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}