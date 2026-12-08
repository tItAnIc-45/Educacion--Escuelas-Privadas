import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import type { Term } from '@/types';
import { useDataStore } from '@/store/dataStore';
import { getTermGradeCoverage } from '@/data/selectors';
import { formatDate, formatPercent, termProgress } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/cn';

export function SchoolYearPage() {
  const db = useDataStore();
  const closeTerm = useDataStore((state) => state.closeTerm);
  const reopenTerm = useDataStore((state) => state.reopenTerm);
  const setCurrentTerm = useDataStore((state) => state.setCurrentTerm);

  const currentTerm =
    db.schoolYear.terms.find((term) => term.id === db.schoolYear.currentTermId) ?? null;
  const [selectedId, setSelectedId] = useState(currentTerm?.id ?? db.schoolYear.terms[0]?.id ?? '');
  const [closeTarget, setCloseTarget] = useState<Term | null>(null);
  const [ack, setAck] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const selected =
    db.schoolYear.terms.find((term) => term.id === selectedId) ??
    db.schoolYear.terms[0] ??
    null;
  const coverage = selected ? getTermGradeCoverage(db, selected.id) : null;
  const closedCount = db.schoolYear.terms.filter((term) => term.closed).length;
  const gradedStudents = new Set(
    selected
      ? db.assessments
          .filter((assessment) => assessment.termId === selected.id)
          .flatMap((assessment) =>
            db.grades
              .filter((grade) => grade.assessmentId === assessment.id)
              .map((grade) => grade.studentId),
          )
      : [],
  ).size;

  const startClose = (term: Term) => {
    setCloseTarget(term);
    setAck(false);
  };

  const confirmClose = () => {
    if (!closeTarget) return;
    closeTerm(closeTarget.id);
    setBanner(
      `${closeTarget.name} cerrado. Las libretas quedaron publicadas y se notificó a docentes, estudiantes y familias.`,
    );
    setCloseTarget(null);
    setAck(false);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Dirección · Año escolar"
        title="Año escolar y bimestres"
        description="Revisa la cobertura de notas, cierra el bimestre y publica las libretas de toda la comunidad."
      />

      {banner && (
        <Card className="mb-4 flex items-start gap-3 border-success/25 bg-success-soft/60 p-3.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-success">Operación registrada</p>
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
          label="Bimestres cerrados"
          value={`${closedCount}/${db.schoolYear.terms.length}`}
          hint="Con libretas publicadas"
          icon={Award}
          tone="green"
        />
        <StatCard
          label="Cobertura de notas"
          value={coverage ? formatPercent(coverage.coverage) : '—'}
          hint={
            coverage
              ? `${coverage.registered} de ${coverage.expected} notas registradas`
              : 'Sin evaluaciones'
          }
          icon={ClipboardCheck}
          tone={coverage && coverage.coverage < 80 ? 'amber' : 'blue'}
          footer={coverage ? <ProgressBar value={coverage.coverage} tone="blue" /> : undefined}
        />
        <StatCard
          label="Comunidad activa"
          value={db.students.length}
          hint={`${db.teachers.length} docentes · ${db.sections.length} secciones`}
          icon={Users}
          tone="navy"
        />
        <StatCard
          label="Bimestre en curso"
          value={currentTerm?.name ?? '—'}
          hint={
            currentTerm
              ? currentTerm.closed
                ? `Cerrado el ${formatDate(currentTerm.closedAt ?? currentTerm.end)}`
                : `${formatDate(currentTerm.start)} – ${formatDate(currentTerm.end)}`
              : 'Sin bimestre activo'
          }
          icon={CalendarDays}
          tone={currentTerm?.closed ? 'green' : 'gold'}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="p-4 sm:p-5">
          <CardTitle>Calendario académico {db.schoolYear.year}</CardTitle>
          <div className="mt-3 space-y-2.5">
            {db.schoolYear.terms.map((term) => {
              const progress = termProgress(term.start, term.end);
              const isCurrent = term.id === db.schoolYear.currentTermId;
              const isSelected = term.id === selected?.id;
              return (
                <button
                  key={term.id}
                  type="button"
                  onClick={() => setSelectedId(term.id)}
                  className={cn(
                    'w-full rounded-xl border p-3 text-left transition',
                    isSelected
                      ? 'border-blue/40 bg-blue-light/40 shadow-sm'
                      : 'border-line bg-white hover:border-navy/20 hover:bg-cream/50',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold text-navy">{term.name}</p>
                      <Badge tone={isCurrent ? (term.closed ? 'green' : 'blue') : term.closed ? 'neutral' : 'amber'}>
                        {isCurrent ? (term.closed ? 'Cerrado · actual' : 'En curso') : term.closed ? 'Cerrado' : 'Programado'}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-muted">
                      {formatDate(term.start)} – {formatDate(term.end)}
                    </p>
                  </div>
                  <ProgressBar
                    className="mt-2.5"
                    value={progress}
                    tone={term.closed ? 'green' : isCurrent ? 'navy' : 'amber'}
                  />
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[9.5px] text-muted">
                    <span>
                      {term.closed
                        ? `Publicado el ${formatDate(term.closedAt ?? term.end)}`
                        : `${progress}% del periodo`}
                    </span>
                    <span>{isSelected ? 'Detalle seleccionado' : 'Ver detalle'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-4 sm:p-5">
            <CardTitle
              action={
                selected ? (
                  <Badge tone={selected.closed ? 'green' : 'gold'}>
                    {selected.closed ? 'Publicado' : 'Abierto'}
                  </Badge>
                ) : undefined
              }
            >
              {selected ? `Validación · ${selected.name}` : 'Selecciona un bimestre'}
            </CardTitle>

            {selected && coverage ? (
              <>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-line bg-cream/40 p-2.5 text-center">
                    <p className="font-display text-lg font-semibold leading-none text-navy">
                      {coverage.assessments}
                    </p>
                    <p className="mt-1 text-[9px] font-medium text-muted">Evaluaciones</p>
                  </div>
                  <div className="rounded-xl border border-line bg-cream/40 p-2.5 text-center">
                    <p className="font-display text-lg font-semibold leading-none text-navy">
                      {gradedStudents}
                    </p>
                    <p className="mt-1 text-[9px] font-medium text-muted">Con notas</p>
                  </div>
                  <div className="rounded-xl border border-line bg-cream/40 p-2.5 text-center">
                    <p
                      className={cn(
                        'font-display text-lg font-semibold leading-none',
                        coverage.missing > 0 ? 'text-warn' : 'text-success',
                      )}
                    >
                      {coverage.missing}
                    </p>
                    <p className="mt-1 text-[9px] font-medium text-muted">Sin nota</p>
                  </div>
                </div>

                <ul className="mt-3 space-y-2 text-[11px]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                    <span>
                      {db.sections.length} secciones con tutoría y horario publicado.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    {coverage.coverage >= 80 ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warn" />
                    )}
                    <span>
                      Cobertura de notas del {formatPercent(coverage.coverage)} ·{' '}
                      {coverage.registered} registradas de {coverage.expected}.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                    <span>Las libretas se generan con el promedio ponderado vigesimal.</span>
                  </li>
                </ul>

                {selected.closed ? (
                  <div className="mt-4 rounded-xl bg-success-soft/70 px-3 py-2.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-success">
                      <Lock className="h-3.5 w-3.5" /> Bimestre cerrado
                    </p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-ink/80">
                      Libretas publicadas el {formatDate(selected.closedAt ?? selected.end)}. Puedes
                      reabrirlo para corregir notas, pero las familias ya recibieron el aviso.
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl bg-gold-50/70 px-3 py-2.5">
                    <p className="text-[11px] font-semibold text-gold-deep">
                      Listo para el cierre de {selected.name}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-ink/80">
                      Al publicar se habilitan las libretas de los estudiantes y se envía una
                      notificación a toda la comunidad.
                    </p>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {selected.closed ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        reopenTerm(selected.id);
                        setBanner(`${selected.name} reabierto para edición de notas.`);
                      }}
                    >
                      <Unlock className="h-4 w-4" /> Reabrir bimestre
                    </Button>
                  ) : (
                    <Button size="sm" onClick={() => startClose(selected)}>
                      <Lock className="h-4 w-4" /> Cerrar y publicar
                    </Button>
                  )}
                  {selected.id !== db.schoolYear.currentTermId && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setCurrentTerm(selected.id);
                        setBanner(`${selected.name} marcado como bimestre en curso.`);
                      }}
                    >
                      <CalendarDays className="h-4 w-4" /> Marcar como actual
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <p className="mt-3 text-xs text-muted">
                Selecciona un bimestre del calendario para revisar su cobertura.
              </p>
            )}
          </Card>
        </div>
      </div>

      <Modal
        open={closeTarget !== null}
        onClose={() => setCloseTarget(null)}
        title={closeTarget ? `Cerrar ${closeTarget.name}` : 'Cerrar bimestre'}
        description="Al confirmar se publican las libretas y se notifica a docentes, estudiantes y familias."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCloseTarget(null)}>
              Cancelar
            </Button>
            <Button onClick={confirmClose} disabled={!ack}>
              <Lock className="h-4 w-4" /> Cerrar y publicar
            </Button>
          </>
        }
      >
        {closeTarget && coverage && (
          <div className="space-y-4">
            <div className="rounded-xl bg-navy p-4 text-white">
              <p className="text-[10px] font-bold uppercase tracking-wide text-gold">
                Resumen de cierre
              </p>
              <p className="mt-1 font-display text-xl font-semibold">{closeTarget.name}</p>
              <p className="mt-1 text-[10.5px] text-white/60">
                {formatDate(closeTarget.start)} – {formatDate(closeTarget.end)} ·{' '}
                {db.students.length} estudiantes
              </p>
              <ProgressBar value={coverage.coverage} tone="gold" className="mt-3" />
              <p className="mt-1.5 text-[10px] text-white/70">
                {coverage.registered} de {coverage.expected} notas registradas (
                {formatPercent(coverage.coverage)})
              </p>
            </div>

            {coverage.missing > 0 ? (
              <p className="flex items-start gap-2 rounded-xl bg-warn-soft/70 px-3 py-2.5 text-[11px] leading-relaxed text-warn">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Hay {coverage.missing} notas sin registrar. Las libretas se publicarán con las
                notas disponibles y las evaluaciones pendientes quedarán en blanco.
              </p>
            ) : (
              <p className="flex items-start gap-2 rounded-xl bg-success-soft/70 px-3 py-2.5 text-[11px] leading-relaxed text-success">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Todas las evaluaciones del bimestre tienen notas registradas.
              </p>
            )}

            <label className="flex items-start gap-2.5 rounded-xl border border-line bg-cream/40 p-3">
              <input
                type="checkbox"
                checked={ack}
                onChange={(event) => setAck(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-line text-blue focus:ring-blue/30"
              />
              <span className="text-[11px] leading-relaxed text-ink">
                Confirmo el cierre del bimestre y la publicación de las libretas para las
                familias. Entiendo que luego puedo reabrirlo si necesito corregir una nota.
              </span>
            </label>
          </div>
        )}
      </Modal>
    </div>
  );
}
