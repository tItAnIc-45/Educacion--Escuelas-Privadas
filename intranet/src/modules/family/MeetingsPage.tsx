import { useState } from 'react';
import {
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Plus,
  Video,
  X,
} from 'lucide-react';
import type { Meeting } from '@/types';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getGuardianChildren } from '@/data/selectors';
import { formatDate, TODAY_ISO } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Field, inputStyles, selectStyles, textareaStyles } from '@/components/ui/Field';
import { cn } from '@/lib/cn';

const STATUS_META: Record<Meeting['status'], { label: string; tone: 'green' | 'gold' | 'neutral' }> = {
  confirmada: { label: 'Confirmada', tone: 'green' },
  pendiente: { label: 'Pendiente', tone: 'gold' },
  realizada: { label: 'Realizada', tone: 'neutral' },
};

export function MeetingsPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const createMeeting = useDataStore((state) => state.createMeeting);

  const children = user ? getGuardianChildren(db, user.profileId) : [];
  const [open, setOpen] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [form, setForm] = useState(() => ({
    childId: children[0]?.id ?? '',
    teacherId: '',
    date: '',
    time: '16:30',
    mode: 'presencial' as Meeting['mode'],
    reason: '',
  }));

  if (!user) return null;
  if (children.length === 0) return null;
  const guardianId = user.profileId;

  const teachersFor = (childId: string) => {
    const child = children.find((item) => item.id === childId);
    if (!child) return [];
    const ids = new Set(
      db.teachings
        .filter((teaching) => teaching.sectionId === child.sectionId)
        .map((teaching) => teaching.teacherId),
    );
    return db.teachers.filter((teacher) => ids.has(teacher.id));
  };

  const childTeachers = teachersFor(form.childId);

  const meetings = db.meetings
    .filter((meeting) => meeting.guardianId === user.profileId)
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  const upcoming = meetings
    .filter((meeting) => meeting.date >= TODAY_ISO)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const past = meetings.filter((meeting) => meeting.date < TODAY_ISO);

  function openRequest() {
    const firstChild = children[0];
    const teachers = teachersFor(firstChild.id);
    setForm({
      childId: firstChild.id,
      teacherId: teachers[0]?.id ?? '',
      date: '',
      time: '16:30',
      mode: 'presencial',
      reason: '',
    });
    setOpen(true);
  }

  function handleChildChange(childId: string) {
    const teachers = teachersFor(childId);
    setForm({ ...form, childId, teacherId: teachers[0]?.id ?? '' });
  }

  function handleSubmit() {
    if (!form.childId || !form.teacherId || !form.date || !form.time || !form.reason.trim()) {
      return;
    }
    const teacher = db.teachers.find((item) => item.id === form.teacherId);
    const child = children.find((item) => item.id === form.childId);
    createMeeting({
      guardianId,
      teacherId: form.teacherId,
      studentId: form.childId,
      date: form.date,
      time: form.time,
      mode: form.mode,
      reason: form.reason.trim(),
    });
    setBanner(
      `Solicitud enviada a ${teacher?.name ?? 'tutoría'} para ${child?.firstName ?? 'tu hijo'}. Recibirás la confirmación por notificaciones.`,
    );
    setOpen(false);
    setForm({ ...form, date: '', reason: '' });
  }

  const canSubmit =
    form.childId !== '' &&
    form.teacherId !== '' &&
    form.date !== '' &&
    form.time !== '' &&
    form.reason.trim().length > 0;

  const renderMeeting = (meeting: Meeting) => {
    const teacher = db.teachers.find((item) => item.id === meeting.teacherId);
    const child = db.students.find((item) => item.id === meeting.studentId);
    const meta = STATUS_META[meeting.status];
    return (
      <Card key={meeting.id} className="p-4">
        <div className="flex items-start gap-3">
          <div className="grid w-12 shrink-0 place-items-center rounded-xl bg-navy px-1 py-2 text-white">
            <span className="text-[9px] font-bold uppercase tracking-wide text-gold">
              {formatDate(meeting.date).split(' ')[1]}
            </span>
            <span className="font-display text-lg font-bold leading-none">
              {formatDate(meeting.date).split(' ')[0]}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-navy">{meeting.reason}</p>
              <Badge tone={meta.tone}>{meta.label}</Badge>
              <Badge tone="blue">
                {meeting.mode === 'virtual' ? (
                  <Video className="h-3 w-3" />
                ) : (
                  <MapPin className="h-3 w-3" />
                )}
                {meeting.mode === 'virtual' ? 'Virtual' : 'Presencial'}
              </Badge>
            </div>
            <p className="mt-0.5 text-[10.5px] text-muted">
              {formatDate(meeting.date)} · {meeting.time}
              {child ? ` · ${child.fullName}` : ''}
            </p>
            {teacher && (
              <div className="mt-2 flex items-center gap-2">
                <Avatar name={teacher.name} color={teacher.color} size="xs" />
                <span className="text-[10.5px] text-muted">
                  {teacher.name} · {teacher.specialty}
                </span>
              </div>
            )}
            {meeting.status === 'pendiente' && (
              <p className="mt-2 rounded-lg bg-gold-50 px-2.5 py-1.5 text-[10px] leading-relaxed text-gold-deep">
                El docente revisará la solicitud y confirmará el horario.
              </p>
            )}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div>
      <PageHeader
        eyebrow="Familia · Tutoría"
        title="Citas y reuniones"
        description="Solicita una entrevista con los docentes de tus hijos y revisa las reuniones confirmadas."
        actions={
          <Button onClick={openRequest}>
            <Plus className="h-4 w-4" /> Solicitar reunión
          </Button>
        }
      />

      {banner && (
        <Card className="mb-4 flex items-start gap-3 border-success/25 bg-success-soft/60 p-3.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-success">Solicitud registrada</p>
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

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-navy">Próximas reuniones</h2>
              <Badge tone="blue">{upcoming.length}</Badge>
            </div>
            {upcoming.length === 0 ? (
              <Card>
                <EmptyState
                  icon={CalendarClock}
                  title="Sin reuniones agendadas"
                  description="Solicita una entrevista con tutoría o con el docente de un curso."
                  className="py-8"
                />
              </Card>
            ) : (
              <div className="space-y-3">{upcoming.map(renderMeeting)}</div>
            )}
          </section>

          {past.length > 0 && (
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-navy">Historial</h2>
                <Badge tone="neutral">{past.length}</Badge>
              </div>
              <div className="space-y-3 opacity-80">{past.map(renderMeeting)}</div>
            </section>
          )}
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <CardTitle className="mb-2">Cómo funciona</CardTitle>
            <ol className="space-y-2 text-[10.5px] leading-relaxed text-muted">
              <li className="flex gap-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-navy-50 text-[9px] font-bold text-navy">
                  1
                </span>
                Elige al hijo y al docente con quien deseas conversar.
              </li>
              <li className="flex gap-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-navy-50 text-[9px] font-bold text-navy">
                  2
                </span>
                Propón fecha, hora y modalidad. Indica el motivo de la reunión.
              </li>
              <li className="flex gap-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-navy-50 text-[9px] font-bold text-navy">
                  3
                </span>
                Recibirás la confirmación en el centro de notificaciones.
              </li>
            </ol>
          </Card>

          <Card className="p-4">
            <CardTitle className="mb-2">Próxima cita</CardTitle>
            {upcoming[0] ? (
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-navy">
                  <CalendarCheck className="h-3.5 w-3.5 text-gold-deep" />
                  {formatDate(upcoming[0].date)} · {upcoming[0].time}
                </p>
                <p className="mt-1 text-[10.5px] text-muted">
                  {db.teachers.find((item) => item.id === upcoming[0].teacherId)?.name} ·{' '}
                  {upcoming[0].mode}
                </p>
                <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-muted">
                  {upcoming[0].reason}
                </p>
              </div>
            ) : (
              <p className="text-[10.5px] text-muted">Aún no tienes reuniones programadas.</p>
            )}
          </Card>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Solicitar reunión"
        description="La reunión queda pendiente hasta que el docente la confirme."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={!canSubmit}>
              <CalendarClock className="h-4 w-4" /> Enviar solicitud
            </Button>
          </>
        }
      >
        <div className="space-y-3.5">
          <Field label="Hijo" htmlFor="meet-child">
            <select
              id="meet-child"
              value={form.childId}
              onChange={(event) => handleChildChange(event.target.value)}
              className={selectStyles}
            >
              {children.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.fullName}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Docente o tutoría" htmlFor="meet-teacher">
            <select
              id="meet-teacher"
              value={form.teacherId}
              onChange={(event) => setForm({ ...form, teacherId: event.target.value })}
              className={selectStyles}
            >
              {childTeachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name} · {teacher.specialty}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Fecha" htmlFor="meet-date">
              <input
                id="meet-date"
                type="date"
                min={TODAY_ISO}
                value={form.date}
                onChange={(event) => setForm({ ...form, date: event.target.value })}
                className={inputStyles}
              />
            </Field>
            <Field label="Hora" htmlFor="meet-time">
              <input
                id="meet-time"
                type="time"
                value={form.time}
                onChange={(event) => setForm({ ...form, time: event.target.value })}
                className={inputStyles}
              />
            </Field>
          </div>
          <Field label="Modalidad" htmlFor="meet-mode">
            <div className="grid grid-cols-2 gap-2">
              {(['presencial', 'virtual'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setForm({ ...form, mode })}
                  aria-pressed={form.mode === mode}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition',
                    form.mode === mode
                      ? 'border-blue/40 bg-blue-light text-blue'
                      : 'border-line bg-white text-muted hover:bg-cream',
                  )}
                >
                  {mode === 'virtual' ? <Video className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                  {mode === 'virtual' ? 'Virtual' : 'Presencial'}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Motivo de la reunión" htmlFor="meet-reason">
            <textarea
              id="meet-reason"
              rows={3}
              value={form.reason}
              onChange={(event) => setForm({ ...form, reason: event.target.value })}
              className={textareaStyles}
              placeholder="Quisiera conversar sobre…"
            />
          </Field>
          <p className="text-[10px] leading-relaxed text-muted">
            Si el horario propuesto no coincide con la disponibilidad del docente, tutoría
            propondrá una nueva fecha.
          </p>
        </div>
      </Modal>
    </div>
  );
}