import { useState } from 'react';
import {
  ExternalLink,
  FileText,
  FolderOpen,
  Link2,
  PlayCircle,
  Plus,
  Presentation,
} from 'lucide-react';
import type { Material, MaterialType } from '@/types';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { formatDate } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Field, inputStyles, selectStyles } from '@/components/ui/Field';
import { cn } from '@/lib/cn';

const TYPE_META: Record<MaterialType, { label: string; icon: typeof FileText; classes: string }> = {
  pdf: { label: 'PDF', icon: FileText, classes: 'bg-danger-soft text-danger' },
  ppt: { label: 'Presentación', icon: Presentation, classes: 'bg-warn-soft text-warn' },
  video: { label: 'Video', icon: PlayCircle, classes: 'bg-blue-light text-blue' },
  enlace: { label: 'Enlace', icon: Link2, classes: 'bg-success-soft text-success' },
};

export function MaterialsPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const addMaterial = useDataStore((state) => state.addMaterial);

  const teachings = db.teachings.filter((teaching) => teaching.teacherId === user?.profileId);
  const [filter, setFilter] = useState('todos');
  const [publishOpen, setPublishOpen] = useState(false);
  const [preview, setPreview] = useState<Material | null>(null);
  const [form, setForm] = useState({
    teachingId: teachings[0]?.id ?? '',
    title: '',
    type: 'pdf' as MaterialType,
    week: '12',
  });

  if (!user) return null;

  const rows = db.materials
    .filter((material) => teachings.some((teaching) => teaching.id === material.teachingId))
    .filter((material) => {
      if (filter === 'todos') return true;
      const teaching = db.teachings.find((item) => item.id === material.teachingId);
      return teaching?.courseId === filter;
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const courseOptions = [...new Set(teachings.map((teaching) => teaching.courseId))];

  function handlePublish() {
    if (!form.title.trim() || !form.teachingId) return;
    addMaterial({
      teachingId: form.teachingId,
      title: form.title.trim(),
      type: form.type,
      url: '#',
      week: Number(form.week) || 1,
    });
    setForm((current) => ({ ...current, title: '' }));
    setPublishOpen(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Docente · Biblioteca"
        title="Materiales de clase"
        description="Publica guías, diapositivas, videos y enlaces. Los estudiantes de la sección los ven al instante en sus cursos."
        actions={
          <Button onClick={() => setPublishOpen(true)}>
            <Plus className="h-4 w-4" /> Publicar material
          </Button>
        }
      />

      <Tabs
        className="mb-4"
        items={[
          { value: 'todos', label: 'Todos', count: rows.length },
          ...courseOptions.map((courseId) => {
            const course = db.courses.find((item) => item.id === courseId);
            return { value: courseId, label: course?.short ?? 'Curso', count: undefined };
          }),
        ]}
        value={filter}
        onChange={setFilter}
        ariaLabel="Filtrar por curso"
      />

      {rows.length === 0 ? (
        <Card>
          <EmptyState
            icon={FolderOpen}
            title="Sin materiales en este filtro"
            description="Publica el primer material con el botón Publicar material."
          />
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {rows.map((material) => {
            const teaching = db.teachings.find((item) => item.id === material.teachingId);
            const course = teaching ? db.courses.find((item) => item.id === teaching.courseId) : null;
            const section = teaching ? db.sections.find((item) => item.id === teaching.sectionId) : null;
            const meta = TYPE_META[material.type];
            const Icon = meta.icon;
            return (
              <Card key={material.id} className="flex flex-col p-4">
                <div className="flex items-start gap-3">
                  <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', meta.classes)}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold leading-snug text-navy">{material.title}</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {course?.name} · {section?.name}
                    </p>
                  </div>
                  <Badge tone="neutral">{meta.label}</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/70 pt-3 text-[10.5px] text-muted">
                  <span>
                    Semana {material.week} · {formatDate(material.publishedAt)}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-[11px]"
                    onClick={() => setPreview(material)}
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Abrir
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        title="Publicar material"
        description="Disponible para la sección elegida desde este momento."
        footer={
          <>
            <Button variant="secondary" onClick={() => setPublishOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handlePublish} disabled={!form.title.trim() || !form.teachingId}>
              <Plus className="h-4 w-4" /> Publicar
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Curso y sección" htmlFor="material-teaching">
            <select
              id="material-teaching"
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
          <Field label="Título" htmlFor="material-title">
            <input
              id="material-title"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              className={inputStyles}
              placeholder="Guía de ejercicios, video de refuerzo…"
              maxLength={80}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Formato" htmlFor="material-type">
              <select
                id="material-type"
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value as MaterialType })}
                className={selectStyles}
              >
                {Object.entries(TYPE_META).map(([value, meta]) => (
                  <option key={value} value={value}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Semana" htmlFor="material-week">
              <input
                id="material-week"
                type="number"
                min={1}
                max={40}
                value={form.week}
                onChange={(event) => setForm({ ...form, week: event.target.value })}
                className={inputStyles}
              />
            </Field>
          </div>
          <p className="rounded-xl bg-cream/70 px-3 py-2 text-[11px] leading-relaxed text-muted">
            En este prototipo el archivo se simula: se registra el material y queda visible para los estudiantes.
          </p>
        </div>
      </Modal>

      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.title ?? 'Material'}
        description="Vista previa simulada del recurso."
        footer={
          <Button variant="secondary" onClick={() => setPreview(null)}>
            Cerrar
          </Button>
        }
      >
        {preview && (
          <div className="space-y-3">
            <div className="grid h-44 place-items-center rounded-xl border border-dashed border-line bg-cream/60 text-center">
              <div>
                <FolderOpen className="mx-auto h-8 w-8 text-muted" />
                <p className="mt-2 text-xs font-semibold text-navy">
                  {preview.title}
                </p>
                <p className="text-[11px] text-muted">
                  {TYPE_META[preview.type].label} · Semana {preview.week}
                </p>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-muted">
              En la versión conectada, este botón descargaría el archivo desde el almacenamiento del colegio.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}