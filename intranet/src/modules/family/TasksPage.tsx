import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Star,
  TrendingUp,
} from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { useFamilyStore } from '@/store/familyStore';
import {
  getGuardianChildren,
  getStudentIncidents,
  getStudentTaskRows,
  type StudentTaskRow,
} from '@/data/selectors';
import { dueLabel, formatDate, formatScore, TODAY_ISO } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatCard } from '@/components/ui/StatCard';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ChildTabs } from '@/components/domain/ChildTabs';
import { cn } from '@/lib/cn';

type TaskState = 'pendiente' | 'vencida' | 'entregada' | 'calificada';

const STATE_META: Record<TaskState, { label: string; tone: BadgeTone }> = {
  pendiente: { label: 'Por entregar', tone: 'gold' },
  vencida: { label: 'No entregada', tone: 'red' },
  entregada: { label: 'En revisión', tone: 'blue' },
  calificada: { label: 'Calificada', tone: 'green' },
};

export function TasksPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const selectedId = useFamilyStore((state) => state.selectedStudentId);
  const [tab, setTab] = useState('tareas');

  if (!user) return null;

  const children = getGuardianChildren(db, user.profileId);
  if (children.length === 0) return null;

  const child = children.find((item) => item.id === selectedId) ?? children[0];
  const rows = getStudentTaskRows(db, child.id);
  const incidents = getStudentIncidents(db, child.id);

  const stateOf = (row: StudentTaskRow): TaskState => {
    if (row.submission?.status === 'calificado') return 'calificada';
    if (row.submission) return 'entregada';
    if (row.task.dueDate < TODAY_ISO) return 'vencida';
    return 'pendiente';
  };

  const pending = rows.filter((row) => !row.submission);
  const reviewed = rows.filter((row) => row.submission?.status === 'calificado');
  const merits = incidents.filter((incident) => incident.kind === 'merito');
  const calls = incidents.filter((incident) => incident.kind === 'llamado');

  return (
    <div>
      <PageHeader
        eyebrow="Familia · Seguimiento"
        title="Tareas y conducta"
        description={`Entregas del bimestre y registro de convivencia de ${child.firstName}.`}
      />

      <ChildTabs className="mb-4" />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Tareas por entregar"
          value={pending.length}
          hint="Incluye entregas vencidas sin subir"
          icon={ClipboardList}
          tone={pending.some((row) => row.task.dueDate < TODAY_ISO) ? 'red' : 'gold'}
        />
        <StatCard
          label="Tareas calificadas"
          value={reviewed.length}
          hint={`de ${rows.length} tareas del bimestre`}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Méritos"
          value={merits.length}
          hint="Reconocimientos de tus docentes"
          icon={Star}
          tone="gold"
        />
        <StatCard
          label="Llamados de atención"
          value={calls.length}
          hint="Con medida y compromiso registrado"
          icon={AlertTriangle}
          tone={calls.length > 0 ? 'amber' : 'green'}
        />
      </div>

      <Card className="mt-4 p-4 sm:p-5">
        <Tabs
          className="mb-4"
          items={[
            { value: 'tareas', label: 'Tareas', count: rows.length },
            { value: 'conducta', label: 'Conducta', count: incidents.length },
          ]}
          value={tab}
          onChange={setTab}
          ariaLabel="Tareas o conducta"
        />

        {tab === 'tareas' &&
          (rows.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="Sin tareas publicadas"
              description="Cuando los docentes asignen una tarea aparecerá aquí."
            />
          ) : (
            <ul className="divide-y divide-line">
              {[...rows]
                .sort((a, b) => {
                  const weight = (row: StudentTaskRow) =>
                    stateOf(row) === 'pendiente' || stateOf(row) === 'vencida' ? 0 : 1;
                  return weight(a) - weight(b) || a.task.dueDate.localeCompare(b.task.dueDate);
                })
                .map((row) => {
                  const state = stateOf(row);
                  const meta = STATE_META[state];
                  return (
                    <li key={row.task.id} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-3">
                        <span
                          className="mt-0.5 h-9 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: row.course.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-xs font-semibold text-navy">{row.task.title}</p>
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                          </div>
                          <p className="mt-0.5 text-[10.5px] text-muted">
                            {row.course.name} · {row.teacher?.name ?? 'Docente'}
                          </p>
                          <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-muted">
                            {row.task.description}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted">
                            <span className="inline-flex items-center gap-1">
                              <Clock3 className="h-3 w-3" /> {formatDate(row.task.dueDate)} ·{' '}
                              {dueLabel(row.task.dueDate)}
                            </span>
                            {row.submission?.fileName && (
                              <span className="truncate">Archivo: {row.submission.fileName}</span>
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
                      </div>
                    </li>
                  );
                })}
            </ul>
          ))}

        {tab === 'conducta' &&
          (incidents.length === 0 ? (
            <EmptyState
              icon={Star}
              title="Sin registros de conducta"
              description="Los méritos y llamados de atención del bimestre aparecerán aquí."
            />
          ) : (
            <ul className="space-y-3">
              {incidents.map((incident) => {
                const merit = incident.kind === 'merito';
                const teacher = db.teachers.find((item) => item.id === incident.teacherId);
                return (
                  <li
                    key={incident.id}
                    className={cn(
                      'rounded-xl border-l-4 bg-cream/40 px-3.5 py-3',
                      merit ? 'border-l-success' : 'border-l-warn',
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'grid h-7 w-7 place-items-center rounded-lg',
                          merit ? 'bg-success-soft text-success' : 'bg-warn-soft text-warn',
                        )}
                      >
                        {merit ? <Star className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                      </span>
                      <p className="text-[11.5px] font-semibold text-navy">{incident.title}</p>
                      <Badge tone={merit ? 'green' : 'amber'}>
                        {merit ? 'Mérito' : 'Llamado de atención'}
                      </Badge>
                      <span className="ml-auto text-[9.5px] text-muted">
                        {formatDate(incident.date)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink/80">
                      {incident.description}
                    </p>
                    {incident.measure && (
                      <p className="mt-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[10px] leading-relaxed text-muted ring-1 ring-line/70">
                        Medida acordada: {incident.measure}
                      </p>
                    )}
                    <p className="mt-1.5 text-[9.5px] text-muted">
                      Registrado por {teacher?.name ?? 'Docente'}
                    </p>
                  </li>
                );
              })}
            </ul>
          ))}
      </Card>

      <p className="mt-3 flex items-center gap-1.5 text-[10.5px] text-muted">
        <TrendingUp className="h-3.5 w-3.5" /> Si tienes dudas sobre una entrega o un registro de
        conducta, escribe al docente desde Mensajes.
      </p>
    </div>
  );
}