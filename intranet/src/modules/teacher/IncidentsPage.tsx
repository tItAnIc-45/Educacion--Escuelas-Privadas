import { useState } from 'react';
import { AlertTriangle, Plus, Star } from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getTeacherIncidents, getTeacherOverview } from '@/data/selectors';
import { formatDate, TODAY_ISO } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Field, inputStyles, selectStyles, textareaStyles } from '@/components/ui/Field';
import { cn } from '@/lib/cn';

export function IncidentsPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const addIncident = useDataStore((state) => state.addIncident);

  const [kind, setKind] = useState('todos');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    studentId: '',
    kind: 'merito' as 'merito' | 'llamado',
    title: '',
    description: '',
    measure: '',
  });

  if (!user) return null;
  const teacherId = user.profileId;

  const overview = getTeacherOverview(db, teacherId);
  const rows = getTeacherIncidents(db, teacherId);
  const filtered = kind === 'todos' ? rows : rows.filter((row) => row.incident.kind === kind);
  const merits = rows.filter((row) => row.incident.kind === 'merito').length;
  const calls = rows.length - merits;

  function handleCreate() {
    if (!form.studentId || !form.title.trim()) return;
    addIncident({
      studentId: form.studentId,
      teacherId,
      date: TODAY_ISO,
      kind: form.kind,
      title: form.title.trim(),
      description: form.description.trim() || 'Registro sin detalle adicional.',
      measure: form.measure.trim() || undefined,
    });
    setForm({ studentId: '', kind: 'merito', title: '', description: '', measure: '' });
    setOpen(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Docente · Convivencia"
        title="Incidencias y conducta"
        description="Registra méritos y llamados de atención. La familia recibe el aviso y el historial queda en la ficha del estudiante."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Registrar incidencia
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={[
            { value: 'todos', label: 'Todas', count: rows.length },
            { value: 'merito', label: 'Méritos', count: merits },
            { value: 'llamado', label: 'Llamados', count: calls },
          ]}
          value={kind}
          onChange={setKind}
          ariaLabel="Tipo de incidencia"
        />
        <p className="text-[11px] text-muted">
          {overview.students.length} estudiantes en tus secciones · {overview.sections.map((section) => section.name).join(' y ')}
        </p>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={Star}
            title="Sin incidencias en este filtro"
            description="Los méritos y llamados que registres aparecerán aquí."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(({ incident, student, teacher }) => {
            const merit = incident.kind === 'merito';
            return (
              <Card key={incident.id} className="p-4">
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      'mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl',
                      merit ? 'bg-success-soft text-success' : 'bg-warn-soft text-warn',
                    )}
                  >
                    {merit ? <Star className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[13px] font-semibold text-navy">{incident.title}</p>
                      <Badge tone={merit ? 'green' : 'amber'}>{merit ? 'Mérito' : 'Llamado de atención'}</Badge>
                    </div>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted">
                      <span className="font-medium text-ink">{student.fullName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(incident.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{teacher?.name ?? 'Docente'}</span>
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-ink">{incident.description}</p>
                    {incident.measure && (
                      <p className="mt-1.5 rounded-lg bg-cream/70 px-2.5 py-1.5 text-[11px] text-muted">
                        <span className="font-semibold text-navy">Medida acordada:</span> {incident.measure}
                      </p>
                    )}
                  </div>
                  <Avatar name={student.fullName} color={student.color} size="sm" className="hidden sm:inline-flex" />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Registrar incidencia"
        description="Queda asociada a tu nombre y se comparte con la familia del estudiante."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreate} disabled={!form.studentId || !form.title.trim()}>
              <Plus className="h-4 w-4" /> Registrar
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Estudiante" htmlFor="incident-student">
            <select
              id="incident-student"
              value={form.studentId}
              onChange={(event) => setForm({ ...form, studentId: event.target.value })}
              className={selectStyles}
              required
            >
              <option value="">Selecciona un estudiante…</option>
              {overview.sections.map((section) => (
                <optgroup key={section.id} label={section.name}>
                  {db.students
                    .filter((student) => student.sectionId === section.id)
                    .sort((a, b) => a.fullName.localeCompare(b.fullName, 'es'))
                    .map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.fullName}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </Field>

          <Field label="Tipo" htmlFor="incident-kind">
            <select
              id="incident-kind"
              value={form.kind}
              onChange={(event) =>
                setForm({ ...form, kind: event.target.value as 'merito' | 'llamado' })
              }
              className={selectStyles}
            >
              <option value="merito">Mérito / reconocimiento</option>
              <option value="llamado">Llamado de atención</option>
            </select>
          </Field>

          <Field label="Título" htmlFor="incident-title">
            <input
              id="incident-title"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              className={inputStyles}
              placeholder="Participación destacada, conversación en clase…"
              maxLength={90}
            />
          </Field>

          <Field label="Descripción" htmlFor="incident-description">
            <textarea
              id="incident-description"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              rows={3}
              className={textareaStyles}
              placeholder="Qué ocurrió y cómo se abordó…"
            />
          </Field>

          <Field label="Medida o compromiso" htmlFor="incident-measure">
            <input
              id="incident-measure"
              value={form.measure}
              onChange={(event) => setForm({ ...form, measure: event.target.value })}
              className={inputStyles}
              placeholder="Entrevista con tutoría, mención en formación…"
            />
          </Field>
        </div>
      </Modal>
    </div>
  );
}