import { useState } from 'react';
import { ChevronDown, GraduationCap, NotebookPen, TrendingUp } from 'lucide-react';
import type { AssessmentType } from '@/types';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import {
  getCourseAverages,
  getRecentAbsences,
  getStudent,
  getStudentAttendance,
  getStudentAverage,
} from '@/data/selectors';
import { ATTENDANCE_META, scoreTone, weightedAverage } from '@/lib/grades';
import { formatDate, formatScore } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/cn';

const TYPE_LABEL: Record<AssessmentType, string> = {
  practica: 'Práctica',
  examen: 'Examen',
  proyecto: 'Proyecto',
  tarea: 'Tarea',
};

export function GradesPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const [openCourse, setOpenCourse] = useState<string | null>(null);

  if (!user) return null;

  const student = getStudent(db, user.profileId);
  if (!student) return null;

  const averages = getCourseAverages(db, student.id);
  const general = getStudentAverage(db, student.id);
  const attendance = getStudentAttendance(db, student.id);
  const absences = getRecentAbsences(db, student.id, 3);
  const approved = averages.filter(
    (row) => row.average !== null && row.average >= 11,
  ).length;

  const gradeEntries = db.grades.filter((grade) => grade.studentId === student.id);
  const expanded = openCourse ?? averages[0]?.course.id ?? null;
  const currentTerm =
    db.schoolYear.terms.find((term) => term.id === db.schoolYear.currentTermId) ?? null;

  return (
    <div>
      <PageHeader
        eyebrow="Alumno · Rendimiento"
        title="Mis notas"
        description="Evaluaciones ponderadas, promedio por curso y los comentarios de tus docentes."
        actions={
          currentTerm?.closed ? (
            <Badge tone="green" dot>
              {currentTerm.name} publicado
            </Badge>
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Promedio general"
          value={formatScore(general)}
          hint="Promedio de tus cursos en el IV bimestre"
          icon={GraduationCap}
          tone="gold"
        />
        <StatCard
          label="Cursos aprobados"
          value={`${approved}/${averages.length}`}
          hint="Escala 0–20 · aprueba desde 11"
          icon={TrendingUp}
          tone="green"
        />
        <StatCard
          label="Evaluaciones calificadas"
          value={gradeEntries.length}
          hint="Prácticas y exámenes del bimestre"
          icon={NotebookPen}
          tone="blue"
        />
        <StatCard
          label="Asistencia"
          value={`${attendance.rate}%`}
          hint={`${attendance.tardanza} tardanza(s) · ${attendance.faltaJustificada + attendance.faltaInjustificada} falta(s)`}
          icon={TrendingUp}
          tone={attendance.rate >= 90 ? 'green' : 'amber'}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-3">
          {averages.map(({ course, teacher, average }) => {
            const teaching = db.teachings.find(
              (item) => item.sectionId === student.sectionId && item.courseId === course.id,
            );
            const assessments = teaching
              ? db.assessments
                  .filter((assessment) => assessment.teachingId === teaching.id)
                  .sort((a, b) => a.date.localeCompare(b.date))
              : [];
            const entries = assessments.map((assessment) => ({
              assessment,
              grade:
                db.grades.find(
                  (item) =>
                    item.assessmentId === assessment.id && item.studentId === student.id,
                ) ?? null,
            }));
            const recomputed = weightedAverage(
              entries
                .filter((entry) => entry.grade)
                .map((entry) => ({
                  score: entry.grade?.score ?? 0,
                  weight: entry.assessment.weight,
                })),
            );
            const open = expanded === course.id;
            const tone = scoreTone(average);

            return (
              <Card key={course.id} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenCourse(open ? '' : course.id)}
                  aria-expanded={open}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-cream/40"
                >
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[10px] font-bold text-white"
                    style={{ backgroundColor: course.color }}
                  >
                    {course.short.slice(0, 3)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-sm font-semibold text-navy">
                      {course.name}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-muted">
                      <Avatar name={teacher.name} color={teacher.color} size="xs" className="h-5 w-5 text-[8px]" />
                      {teacher.name}
                    </span>
                  </span>
                  <span className="hidden text-right sm:block">
                    <span className="block text-[9px] font-bold uppercase tracking-wide text-muted">
                      Promedio
                    </span>
                    <span
                      className={cn(
                        'font-display text-lg font-bold',
                        tone === 'high' && 'text-success',
                        tone === 'mid' && 'text-navy',
                        tone === 'low' && 'text-danger',
                      )}
                    >
                      {formatScore(average)}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn('h-4 w-4 shrink-0 text-muted transition', open && 'rotate-180')}
                  />
                </button>

                {open && (
                  <div className="border-t border-line/70 bg-cream/20 px-4 pb-4 pt-3">
                    <div className="space-y-2.5">
                      {entries.map(({ assessment, grade }) => {
                        const entryTone = scoreTone(grade?.score);
                        return (
                          <div key={assessment.id}>
                            <div className="flex items-start gap-3">
                              <div className="min-w-0 flex-1">
                                <p className="text-[11.5px] font-semibold text-navy">
                                  {assessment.title}
                                </p>
                                <p className="mt-0.5 text-[10px] text-muted">
                                  {TYPE_LABEL[assessment.type]} · peso {assessment.weight}% ·{' '}
                                  {formatDate(assessment.date)}
                                </p>
                              </div>
                              <span
                                className={cn(
                                  'grid h-9 min-w-[2.6rem] shrink-0 place-items-center rounded-lg px-1.5 font-display text-sm font-bold',
                                  grade
                                    ? entryTone === 'high' && 'bg-success-soft text-success'
                                    : 'bg-navy-50 text-muted',
                                  grade &&
                                    entryTone === 'mid' &&
                                    'bg-blue-light text-blue',
                                  grade &&
                                    entryTone === 'low' &&
                                    'bg-danger-soft text-danger',
                                )}
                              >
                                {grade ? formatScore(grade.score) : '—'}
                              </span>
                            </div>
                            {grade?.feedback ? (
                              <p className="mt-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[10.5px] leading-relaxed text-muted ring-1 ring-line/70">
                                {grade.feedback}
                              </p>
                            ) : (
                              !grade && (
                                <p className="mt-1 text-[10px] italic text-muted">
                                  Aún sin calificar.
                                </p>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-line/70 pt-2.5">
                      <p className="text-[10.5px] text-muted">
                        {entries.filter((entry) => entry.grade).length} de {entries.length}{' '}
                        evaluaciones calificadas
                      </p>
                      <p className="text-[10.5px] font-semibold text-navy">
                        Promedio ponderado: {formatScore(recomputed)}
                      </p>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <CardTitle className="mb-2">Asistencia del bimestre</CardTitle>
            <p className="font-display text-2xl font-semibold text-navy">{attendance.rate}%</p>
            <p className="text-[10.5px] text-muted">
              {attendance.total} jornadas registradas desde octubre
            </p>
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {(['presente', 'tardanza', 'falta_justificada', 'falta_injustificada'] as const).map(
                (state) => {
                  const meta = ATTENDANCE_META[state];
                  const value =
                    state === 'presente'
                      ? attendance.presente
                      : state === 'tardanza'
                        ? attendance.tardanza
                        : state === 'falta_justificada'
                          ? attendance.faltaJustificada
                          : attendance.faltaInjustificada;
                  return (
                    <div key={state} className="rounded-lg bg-cream/70 px-2.5 py-1.5">
                      <p className="text-[9px] font-bold uppercase tracking-wide text-muted">
                        {meta.label}
                      </p>
                      <p className="text-sm font-semibold text-navy">{value}</p>
                    </div>
                  );
                },
              )}
            </div>
            {absences.length > 0 && (
              <div className="mt-3 space-y-1.5 border-t border-line/70 pt-2.5">
                <p className="text-[9.5px] font-bold uppercase tracking-wide text-muted">
                  Últimas ausencias
                </p>
                {absences.map((absence) => {
                  const meta = ATTENDANCE_META[absence.state];
                  return (
                    <div key={absence.id} className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] text-ink">{formatDate(absence.date)}</span>
                      <Badge tone={meta.tone}>{meta.short}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-4">
            <CardTitle className="mb-2">Escala de evaluación</CardTitle>
            <ul className="space-y-1.5 text-[10.5px] leading-relaxed text-muted">
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-success" /> 17–20 · Destacado
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue" /> 11–16.9 · Aprobado
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-danger" /> 0–10.9 · Requiere refuerzo
              </li>
            </ul>
            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              El promedio por curso se calcula con el peso porcentual de cada evaluación del
              bimestre.
            </p>
          </Card>
        </div>
      </div>

      {averages.length === 0 && (
        <Card className="mt-4">
          <EmptyState
            icon={NotebookPen}
            title="Sin cursos asignados"
            description="Cuando se publique tu carga académica verás tus notas aquí."
          />
        </Card>
      )}
    </div>
  );
}