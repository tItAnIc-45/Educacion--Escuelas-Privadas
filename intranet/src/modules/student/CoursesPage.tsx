import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowUpRight,
  BookOpen,
  Download,
  FileText,
  Link2,
  PlayCircle,
  Presentation,
} from 'lucide-react';
import type { MaterialType } from '@/types';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import {
  getCourseAverages,
  getStudent,
  getStudentMaterials,
  getStudentTaskRows,
  type StudentMaterialRow,
} from '@/data/selectors';
import { formatDate, formatScore } from '@/lib/format';
import { scoreTone } from '@/lib/grades';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/cn';

const TYPE_META: Record<MaterialType, { label: string; icon: LucideIcon; tone: BadgeTone }> = {
  pdf: { label: 'PDF', icon: FileText, tone: 'red' },
  ppt: { label: 'Presentación', icon: Presentation, tone: 'blue' },
  video: { label: 'Video', icon: PlayCircle, tone: 'gold' },
  enlace: { label: 'Enlace', icon: Link2, tone: 'green' },
};

export function CoursesPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const [courseFilter, setCourseFilter] = useState('todos');
  const [preview, setPreview] = useState<StudentMaterialRow | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  if (!user) return null;

  const student = getStudent(db, user.profileId);
  if (!student) return null;

  const averages = getCourseAverages(db, student.id);
  const materials = getStudentMaterials(db, student.id);
  const taskRows = getStudentTaskRows(db, student.id);

  const materialsByCourse = new Map<string, number>();
  for (const row of materials) {
    materialsByCourse.set(row.course.id, (materialsByCourse.get(row.course.id) ?? 0) + 1);
  }
  const pendingTaskByCourse = new Map<string, number>();
  for (const row of taskRows) {
    if (row.submission) continue;
    pendingTaskByCourse.set(row.course.id, (pendingTaskByCourse.get(row.course.id) ?? 0) + 1);
  }

  const filtered =
    courseFilter === 'todos'
      ? materials
      : materials.filter((row) => row.course.id === courseFilter);

  return (
    <div>
      <PageHeader
        eyebrow="Alumno · Aula"
        title="Mis cursos"
        description="Cada curso con su docente, tu promedio ponderado y los materiales publicados durante el bimestre."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {averages.map(({ course, teacher, average }) => {
          const tone = scoreTone(average);
          return (
            <Card key={course.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <span
                  className="grid h-9 w-9 place-items-center rounded-xl text-[10px] font-bold text-white"
                  style={{ backgroundColor: course.color }}
                >
                  {course.short.slice(0, 3)}
                </span>
                <span
                  className={cn(
                    'grid h-9 min-w-[2.6rem] place-items-center rounded-lg px-1.5 font-display text-sm font-bold',
                    tone === 'high' && 'bg-success-soft text-success',
                    tone === 'mid' && 'bg-blue-light text-blue',
                    tone === 'low' && 'bg-danger-soft text-danger',
                  )}
                >
                  {formatScore(average)}
                </span>
              </div>
              <p className="mt-2.5 truncate font-display text-[13px] font-semibold text-navy">
                {course.name}
              </p>
              <p className="truncate text-[10.5px] text-muted">{teacher.name}</p>
              <div className="mt-2 flex items-center gap-2 text-[10px] text-muted">
                <span>{materialsByCourse.get(course.id) ?? 0} materiales</span>
                {(pendingTaskByCourse.get(course.id) ?? 0) > 0 && (
                  <Badge tone="gold">{pendingTaskByCourse.get(course.id)} tarea(s)</Badge>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="mt-4 p-4 sm:p-5">
        <CardTitle
          className="mb-3"
          action={<Badge tone="blue">{materials.length} materiales</Badge>}
        >
          Materiales de clase
        </CardTitle>

        <Tabs
          className="mb-3 flex-nowrap overflow-x-auto"
          items={[
            { value: 'todos', label: 'Todos', count: materials.length },
            ...averages.map(({ course }) => ({
              value: course.id,
              label: course.short,
              count: materialsByCourse.get(course.id) ?? 0,
            })),
          ]}
          value={courseFilter}
          onChange={setCourseFilter}
          ariaLabel="Filtrar materiales por curso"
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Sin materiales en este curso"
            description="Cuando el docente publique una guía aparecerá aquí."
          />
        ) : (
          <ul className="divide-y divide-line">
            {filtered.map((row) => {
              const meta = TYPE_META[row.material.type];
              return (
                <li key={row.material.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setPreview(row);
                      setDownloaded(false);
                    }}
                    className="flex w-full items-center gap-3 py-3 text-left transition hover:bg-cream/50"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy">
                      <meta.icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-navy">
                        {row.material.title}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10.5px] text-muted">
                        <span>{row.course.short}</span>
                        <span aria-hidden="true">·</span>
                        <span>Semana {row.material.week}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(row.material.publishedAt)}</span>
                      </span>
                    </span>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Modal
        open={preview !== null}
        onClose={() => setPreview(null)}
        title={preview?.material.title ?? 'Material'}
        description={
          preview
            ? `${preview.course.name} · ${preview.teacher?.name ?? 'Docente'} · Semana ${preview.material.week}`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setPreview(null)}>
              Cerrar
            </Button>
            <Button onClick={() => setDownloaded(true)} disabled={downloaded}>
              <Download className="h-4 w-4" />
              {downloaded ? 'Descarga simulada' : 'Descargar'}
            </Button>
          </>
        }
      >
        {preview && (
          <div className="space-y-3">
            <div className="grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-line bg-cream/60">
              <div className="text-center">
                {(() => {
                  const Icon = TYPE_META[preview.material.type].icon;
                  return <Icon className="mx-auto h-8 w-8 text-navy/70" />;
                })()}
                <p className="mt-2 text-xs font-semibold text-navy">Vista previa simulada</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  {TYPE_META[preview.material.type].label} · publicado el{' '}
                  {formatDate(preview.material.publishedAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-navy-50/60 px-3 py-2.5">
              <Avatar name={preview.teacher?.name ?? preview.course.name} color={preview.course.color} size="xs" />
              <p className="text-[11px] text-muted">
                Publicado por {preview.teacher?.name ?? 'tu docente'} para la sección.
              </p>
            </div>
            <p className="text-[10.5px] leading-relaxed text-muted">
              Demostración: los archivos son referencias locales. En producción, la descarga
              se sirve desde el repositorio de materiales del colegio.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}