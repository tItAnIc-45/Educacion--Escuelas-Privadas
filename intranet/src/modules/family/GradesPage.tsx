import { useState } from 'react';
import { ChevronDown, GraduationCap, Printer } from 'lucide-react';
import type { AssessmentType } from '@/types';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { useFamilyStore } from '@/store/familyStore';
import {
  getCourseAverages,
  getGuardianChildren,
  getSection,
  getStudentAttendance,
  getStudentAverage,
  getTeacher,
} from '@/data/selectors';
import { scoreTone } from '@/lib/grades';
import { formatDate, formatScore } from '@/lib/format';
import { SCHOOL_SHIELD } from '@/lib/assets';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ChildTabs } from '@/components/domain/ChildTabs';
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
  const selectedId = useFamilyStore((state) => state.selectedStudentId);
  const [openCourse, setOpenCourse] = useState<string | null>(null);

  if (!user) return null;

  const children = getGuardianChildren(db, user.profileId);
  if (children.length === 0) return null;

  const child = children.find((item) => item.id === selectedId) ?? children[0];
  const section = getSection(db, child.sectionId);
  const tutor = section ? getTeacher(db, section.tutorId) : null;
  const averages = getCourseAverages(db, child.id);
  const general = getStudentAverage(db, child.id);
  const attendance = getStudentAttendance(db, child.id);
  const term = db.schoolYear.terms.find((item) => item.id === db.schoolYear.currentTermId);
  const expanded = openCourse ?? averages[0]?.course.id ?? null;

  return (
    <div>
      <PageHeader
        className="no-print"
        eyebrow="Familia · Rendimiento"
        title="Libreta y boletas"
        description={`Notas de ${child.firstName} por curso y evaluación, con boleta lista para imprimir o guardar como PDF.`}
        actions={
          <>
            {term?.closed && (
              <Badge tone="green" dot>
                Bimestre publicado
              </Badge>
            )}
            <Button onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Imprimir boleta
            </Button>
          </>
        }
      />

      <div className="no-print">
        <ChildTabs className="mb-4" />
      </div>

      <Card id="boleta" className="overflow-hidden print:border-0 print:shadow-none">
        <div className="border-b-4 border-gold bg-navy px-5 py-4 text-white print:bg-white print:text-navy">
          <div className="flex flex-wrap items-center gap-3">
            <img src={SCHOOL_SHIELD} alt="" className="h-11 w-11 rounded-lg bg-white object-contain p-1" />
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-gold print:text-gold-deep">
                Colegio Isaac Newton
              </p>
              <h2 className="font-display text-base font-semibold text-white sm:text-lg print:text-navy">
                Boleta de notas · {term?.name ?? 'IV bimestre'} 2026
              </h2>
              <p className="text-[10px] text-white/65 print:text-muted">
                Educación {section?.level === 'Primaria' ? 'Primaria' : 'Secundaria'} · Barranca, Lima
              </p>
            </div>
            <div className="text-right">
              <p className="text-[9px] uppercase tracking-wide text-white/55 print:text-muted">
                Promedio general
              </p>
              <p className="font-display text-2xl font-bold text-gold print:text-navy">
                {formatScore(general)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-x-6 gap-y-2 border-b border-line px-5 py-3.5 text-[11px] sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Estudiante</p>
            <p className="mt-0.5 font-semibold text-navy">{child.fullName}</p>
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Código</p>
            <p className="mt-0.5 font-semibold text-navy">{child.code}</p>
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Sección</p>
            <p className="mt-0.5 font-semibold text-navy">
              {section?.name} · {section?.grade}
            </p>
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Tutoría</p>
            <p className="mt-0.5 font-semibold text-navy">{tutor?.name ?? '—'}</p>
          </div>
        </div>

        <div className="px-5 py-4">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-left text-[11px]">
              <thead>
                <tr className="border-b border-line text-[9px] uppercase tracking-wide text-muted">
                  <th className="py-2 pr-3 font-bold">Curso</th>
                  <th className="py-2 pr-3 font-bold">Docente</th>
                  <th className="py-2 pr-3 text-center font-bold">Evaluaciones</th>
                  <th className="py-2 text-right font-bold">Promedio</th>
                </tr>
              </thead>
              <tbody>
                {averages.map(({ course, teacher, average, assessmentCount, gradedCount }) => {
                  const tone = scoreTone(average);
                  return (
                    <tr key={course.id} className="border-b border-line/60">
                      <td className="py-2 pr-3">
                        <span className="flex items-center gap-2 font-semibold text-navy">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: course.color }}
                          />
                          {course.name}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-muted">{teacher.name}</td>
                      <td className="py-2 pr-3 text-center text-muted">
                        {gradedCount}/{assessmentCount}
                      </td>
                      <td
                        className={cn(
                          'py-2 text-right font-display text-sm font-bold',
                          tone === 'high' && 'text-success',
                          tone === 'mid' && 'text-navy',
                          tone === 'low' && 'text-danger',
                        )}
                      >
                        {formatScore(average)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-cream/70 px-3 py-2.5">
              <p className="text-[9px] font-bold uppercase tracking-wide text-muted">
                Promedio general
              </p>
              <p className="mt-0.5 font-display text-xl font-bold text-navy">{formatScore(general)}</p>
            </div>
            <div className="rounded-xl bg-cream/70 px-3 py-2.5">
              <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Asistencia</p>
              <p className="mt-0.5 font-display text-xl font-bold text-navy">{attendance.rate}%</p>
              <p className="text-[9.5px] text-muted">
                {attendance.faltaInjustificada + attendance.faltaJustificada} falta(s) ·{' '}
                {attendance.tardanza} tardanza(s)
              </p>
            </div>
            <div className="rounded-xl bg-cream/70 px-3 py-2.5">
              <p className="text-[9px] font-bold uppercase tracking-wide text-muted">
                Escala de calificación
              </p>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink">
                Vigesimal 0–20 · aprueba con 11 o más
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-line px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-wide text-muted">
              Observaciones de tutoría
            </p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-ink">
              {general !== null && general >= 16
                ? `${child.firstName} mantiene un rendimiento destacado y participa con constancia. Se recomienda sostener los hábitos de estudio para el cierre del año.`
                : `Acompañamos el progreso de ${child.firstName}. Se sugiere reforzar las evaluaciones con menor calificación y mantener comunicación con tutoría.`}
            </p>
            <p className="mt-2 text-[9.5px] text-muted">
              {tutor?.name ?? 'Tutoría'} · {formatDate(term?.end ?? '2026-12-18')}
            </p>
          </div>

          <div className="mt-4 flex items-end justify-between text-[9px] text-muted">
            <p>Documento emitido por la intranet del Colegio Isaac Newton.</p>
            <p className="hidden sm:block">Firma y sello · Dirección Académica</p>
          </div>
        </div>
      </Card>

      <div className="no-print mt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-navy">Detalle de evaluaciones</h2>
          <Badge tone="blue">Peso ponderado del bimestre</Badge>
        </div>

        {averages.map(({ course, teacher }) => {
          const teaching = db.teachings.find(
            (item) => item.sectionId === child.sectionId && item.courseId === course.id,
          );
          const entries = teaching
            ? db.assessments
                .filter((assessment) => assessment.teachingId === teaching.id)
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((assessment) => ({
                  assessment,
                  grade:
                    db.grades.find(
                      (item) => item.assessmentId === assessment.id && item.studentId === child.id,
                    ) ?? null,
                }))
            : [];
          const open = expanded === course.id;

          return (
            <Card key={course.id} className="overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenCourse(open ? '' : course.id)}
                aria-expanded={open}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-cream/40"
              >
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[9px] font-bold text-white"
                  style={{ backgroundColor: course.color }}
                >
                  {course.short.slice(0, 3)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-navy">
                    {course.name}
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] text-muted">
                    <Avatar name={teacher.name} color={teacher.color} size="xs" className="h-4 w-4 text-[7px]" />
                    {teacher.name}
                  </span>
                </span>
                <ChevronDown
                  className={cn('h-4 w-4 shrink-0 text-muted transition', open && 'rotate-180')}
                />
              </button>
              {open && (
                <div className="border-t border-line/70 bg-cream/20 px-4 py-3">
                  <div className="space-y-2.5">
                    {entries.map(({ assessment, grade }) => (
                      <div key={assessment.id}>
                        <div className="flex items-start gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-[11.5px] font-semibold text-navy">
                              {assessment.title}
                            </p>
                            <p className="text-[10px] text-muted">
                              {TYPE_LABEL[assessment.type]} · peso {assessment.weight}% ·{' '}
                              {formatDate(assessment.date)}
                            </p>
                          </div>
                          <span className="grid h-8 min-w-[2.4rem] shrink-0 place-items-center rounded-lg bg-white px-1.5 font-display text-[13px] font-bold text-navy ring-1 ring-line">
                            {grade ? formatScore(grade.score) : '—'}
                          </span>
                        </div>
                        {grade?.feedback && (
                          <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                            {grade.feedback}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          );
        })}

        {averages.length === 0 && (
          <Card>
            <EmptyState
              icon={GraduationCap}
              title="Sin cursos registrados"
              description="Cuando se publique la carga académica verás el detalle aquí."
            />
          </Card>
        )}
      </div>
    </div>
  );
}