import { useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  CalendarPlus,
  CheckCircle2,
  Clock,
  GraduationCap,
  LayoutGrid,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { ScheduleSlot } from '@/types';
import { useDataStore } from '@/store/dataStore';
import {
  getAssessmentsForTeaching,
  getCourse,
  getScheduleConflicts,
  getSection,
  getTeacher,
} from '@/data/selectors';
import { WeekSchedule, type WeekSlot } from '@/components/domain/WeekSchedule';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Tabs } from '@/components/ui/Tabs';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Field, inputStyles, selectStyles } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/cn';

const DAY_LABELS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const PERIODS = [
  { start: '07:45', end: '08:45' },
  { start: '08:45', end: '09:45' },
  { start: '10:00', end: '11:00' },
  { start: '11:00', end: '12:00' },
  { start: '12:45', end: '13:35' },
  { start: '13:35', end: '14:25' },
];

export function CoursesSchedulePage() {
  const db = useDataStore();
  const addTeachingAssignment = useDataStore((state) => state.addTeachingAssignment);
  const addScheduleSlot = useDataStore((state) => state.addScheduleSlot);
  const removeScheduleSlot = useDataStore((state) => state.removeScheduleSlot);

  const [tab, setTab] = useState('asignaciones');
  const [sectionId, setSectionId] = useState(db.sections[0]?.id ?? '');
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [classOpen, setClassOpen] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [assignmentForm, setAssignmentForm] = useState({
    sectionId: db.sections[0]?.id ?? '',
    courseId: db.courses[0]?.id ?? '',
    teacherId: db.teachers[0]?.id ?? '',
  });
  const [classForm, setClassForm] = useState({
    day: 1,
    periodIndex: 0,
    courseId: '',
    room: '',
  });

  const section = getSection(db, sectionId) ?? db.sections[0] ?? null;
  const conflicts = getScheduleConflicts(db);
  const sectionTeachings = db.teachings.filter((teaching) => teaching.sectionId === sectionId);
  const sectionSlots = db.scheduleSlots.filter((slot) => slot.sectionId === sectionId);
  const weekSlots: WeekSlot[] = sectionSlots.map((slot) => {
    const course = getCourse(db, slot.courseId);
    const teacher = getTeacher(db, slot.teacherId);
    return {
      id: slot.id,
      day: slot.day,
      start: slot.start,
      end: slot.end,
      title: course?.name ?? 'Curso',
      subtitle: teacher?.name,
      room: slot.room,
      color: course?.color,
    };
  });

  const orderedSlots = [...sectionSlots].sort(
    (a, b) => a.day - b.day || a.start.localeCompare(b.start),
  );

  const openAssignment = () => {
    setAssignmentForm({
      sectionId,
      courseId: db.courses[0]?.id ?? '',
      teacherId: db.teachers[0]?.id ?? '',
    });
    setFormError(null);
    setAssignmentOpen(true);
  };

  const openClass = () => {
    const firstTeaching = sectionTeachings[0];
    setClassForm({
      day: 1,
      periodIndex: 0,
      courseId: firstTeaching?.courseId ?? '',
      room: section?.room ?? '',
    });
    setFormError(null);
    setClassOpen(true);
  };

  const submitAssignment = () => {
    const result = addTeachingAssignment(
      assignmentForm.teacherId,
      assignmentForm.courseId,
      assignmentForm.sectionId,
    );
    if (!result.ok) {
      setFormError(result.error ?? 'No se pudo registrar la asignación.');
      return;
    }
    const course = getCourse(db, assignmentForm.courseId);
    const assignedSection = getSection(db, assignmentForm.sectionId);
    setBanner(
      `${course?.name ?? 'Curso'} asignado a ${assignedSection?.name ?? 'la sección'}. Ya puedes programar sus clases.`,
    );
    setAssignmentOpen(false);
    setFormError(null);
    setSectionId(assignmentForm.sectionId);
  };

  const submitClass = () => {
    const teaching = sectionTeachings.find(
      (item) => item.courseId === classForm.courseId,
    );
    if (!teaching) {
      setFormError('Selecciona un curso con docente asignado en esta sección.');
      return;
    }
    const period = PERIODS[classForm.periodIndex];
    const slot: Omit<ScheduleSlot, 'id'> = {
      sectionId,
      courseId: classForm.courseId,
      teacherId: teaching.teacherId,
      day: classForm.day,
      start: period.start,
      end: period.end,
      room: classForm.room.trim() || section?.room || '',
    };
    const result = addScheduleSlot(slot);
    if (!result.ok) {
      setFormError(result.error ?? 'No se pudo programar la clase.');
      return;
    }
    const course = getCourse(db, classForm.courseId);
    setBanner(
      `${course?.name ?? 'Clase'} programada el ${DAY_LABELS[classForm.day - 1].toLowerCase()} a las ${period.start}.`,
    );
    setClassOpen(false);
    setFormError(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Dirección · Planificación"
        title="Cursos, docentes y horarios"
        description="Asigna cursos a los docentes de cada sección y construye el horario semanal con detección de cruces."
        actions={
          <>
            <Button variant="secondary" onClick={openAssignment}>
              <Plus className="h-4 w-4" /> Asignación
            </Button>
            <Button onClick={openClass} disabled={sectionTeachings.length === 0}>
              <CalendarPlus className="h-4 w-4" /> Nueva clase
            </Button>
          </>
        }
      />

      {banner && (
        <Card className="mb-4 flex items-start gap-3 border-success/25 bg-success-soft/60 p-3.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-success">Horario actualizado</p>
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
          label="Docentes"
          value={db.teachers.length}
          hint={`${db.courses.length} cursos en el plan de estudios`}
          icon={Users}
          tone="navy"
        />
        <StatCard
          label="Asignaciones"
          value={db.teachings.length}
          hint={`${db.sections.length} secciones activas`}
          icon={BookMarked}
          tone="blue"
        />
        <StatCard
          label="Bloques semanales"
          value={db.scheduleSlots.length}
          hint="Clases distribuidas de lunes a viernes"
          icon={Clock}
          tone="gold"
        />
        <StatCard
          label="Cruces detectados"
          value={conflicts.length}
          hint={conflicts.length === 0 ? 'Horario consistente' : 'Revisa docentes y aulas'}
          icon={conflicts.length === 0 ? CheckCircle2 : AlertTriangle}
          tone={conflicts.length === 0 ? 'green' : 'red'}
        />
      </div>

      <Tabs
        className="mt-4"
        items={[
          { value: 'asignaciones', label: 'Asignaciones' },
          { value: 'horario', label: 'Horario semanal' },
        ]}
        value={tab}
        onChange={setTab}
        ariaLabel="Asignaciones u horario"
      />

      {tab === 'asignaciones' && section && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
          <Card className="p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Cursos por sección</CardTitle>
              <select
                value={sectionId}
                onChange={(event) => setSectionId(event.target.value)}
                className={cn(selectStyles, 'h-9 w-auto text-xs')}
                aria-label="Seleccionar sección"
              >
                {db.sections.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.level}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-1 text-[11px] text-muted">
              Tutoría: {getTeacher(db, section.tutorId)?.name ?? 'Sin tutor'} · {section.grade}
            </p>

            {sectionTeachings.length === 0 ? (
              <EmptyState
                icon={BookMarked}
                title="Sin cursos asignados"
                description="Agrega una asignación para comenzar a construir el horario."
              />
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {sectionTeachings.map((teaching) => {
                  const course = getCourse(db, teaching.courseId);
                  const teacher = getTeacher(db, teaching.teacherId);
                  const assessments = getAssessmentsForTeaching(db, teaching.id).length;
                  const slotCount = db.scheduleSlots.filter(
                    (slot) => slot.sectionId === teaching.sectionId && slot.courseId === teaching.courseId,
                  ).length;
                  return (
                    <li key={teaching.id} className="flex items-center gap-3 py-3 first:pt-1 last:pb-0">
                      <span
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[10px] font-bold text-white"
                        style={{ backgroundColor: course?.color ?? '#0d4c92' }}
                      >
                        {(course?.short ?? '?').slice(0, 3)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-navy">
                          {course?.name ?? 'Curso'}
                        </p>
                        <p className="truncate text-[10.5px] text-muted">
                          {teacher?.name ?? 'Sin docente'} · {slotCount} bloque(s) semanales
                        </p>
                      </div>
                      <Badge tone={assessments > 0 ? 'blue' : 'neutral'}>
                        {assessments} evaluación(es)
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle>Estado del horario</CardTitle>
            {conflicts.length === 0 ? (
              <div className="mt-3 rounded-xl bg-success-soft/70 px-3 py-3 text-center">
                <CheckCircle2 className="mx-auto h-6 w-6 text-success" />
                <p className="mt-1.5 text-xs font-semibold text-success">Sin cruces</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink/75">
                  Ningún docente, sección o aula tiene dos clases en el mismo bloque.
                </p>
              </div>
            ) : (
              <div className="mt-3 rounded-xl bg-danger-soft/60 px-3 py-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-danger">
                  <AlertTriangle className="h-3.5 w-3.5" /> {conflicts.length} cruce(s)
                </p>
                <ul className="mt-2 space-y-1.5">
                  {conflicts.slice(0, 4).map((conflict, index) => (
                    <li key={`${conflict.kind}-${index}`} className="text-[10.5px] leading-relaxed text-ink/80">
                      {DAY_LABELS[conflict.day - 1]} {conflict.start} · {conflict.label}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="mt-3 text-[10px] leading-relaxed text-muted">
              Cada curso debe tener un docente asignado antes de programar sus clases. Los bloques
              especiales usan el aula del curso (laboratorio, taller o loza).
            </p>
          </Card>
        </div>
      )}

      {tab === 'horario' && section && (
        <div className="mt-4 space-y-4">
          <Card className="p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Horario de {section.name}</CardTitle>
              <div className="flex items-center gap-2">
                <select
                  value={sectionId}
                  onChange={(event) => setSectionId(event.target.value)}
                  className={cn(selectStyles, 'h-9 w-auto text-xs')}
                  aria-label="Seleccionar sección del horario"
                >
                  {db.sections.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <Button size="sm" onClick={openClass} disabled={sectionTeachings.length === 0}>
                  <Plus className="h-3.5 w-3.5" /> Clase
                </Button>
              </div>
            </div>
            <WeekSchedule className="mt-3" slots={weekSlots} />
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle action={<Badge tone="neutral">{orderedSlots.length} bloques</Badge>}>
              Bloques registrados
            </CardTitle>
            {orderedSlots.length === 0 ? (
              <EmptyState
                icon={LayoutGrid}
                title="Sin bloques en esta sección"
                description="Agrega la primera clase con el botón “Nueva clase”."
              />
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {orderedSlots.map((slot) => {
                  const course = getCourse(db, slot.courseId);
                  const teacher = getTeacher(db, slot.teacherId);
                  return (
                    <li key={slot.id} className="flex items-center gap-2.5 py-2.5 first:pt-1 last:pb-0">
                      <span className="w-16 shrink-0 text-[10px] font-semibold uppercase tracking-wide text-muted">
                        {DAY_LABELS[slot.day - 1]}
                      </span>
                      <span className="w-20 shrink-0 text-[11px] font-semibold text-navy">
                        {slot.start}–{slot.end}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-semibold text-navy">
                          {course?.name ?? 'Curso'}
                        </p>
                        <p className="truncate text-[9.5px] text-muted">
                          {teacher?.name ?? 'Docente'} · {slot.room}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          removeScheduleSlot(slot.id);
                          setBanner(
                            `Bloque de ${course?.name ?? 'clase'} del ${DAY_LABELS[slot.day - 1].toLowerCase()} eliminado.`,
                          );
                        }}
                        aria-label={`Quitar ${course?.name ?? 'clase'}`}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-danger-soft hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      )}

      <Modal
        open={assignmentOpen}
        onClose={() => {
          setAssignmentOpen(false);
          setFormError(null);
        }}
        title="Nueva asignación de curso"
        description="Vincula un curso y un docente a una sección del año escolar."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setAssignmentOpen(false);
                setFormError(null);
              }}
            >
              Cancelar
            </Button>
            <Button onClick={submitAssignment}>
              <GraduationCap className="h-4 w-4" /> Asignar curso
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Sección" htmlFor="assign-section">
            <select
              id="assign-section"
              value={assignmentForm.sectionId}
              onChange={(event) =>
                setAssignmentForm({ ...assignmentForm, sectionId: event.target.value })
              }
              className={selectStyles}
            >
              {db.sections.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.level}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Curso" htmlFor="assign-course">
            <select
              id="assign-course"
              value={assignmentForm.courseId}
              onChange={(event) =>
                setAssignmentForm({ ...assignmentForm, courseId: event.target.value })
              }
              className={selectStyles}
            >
              {db.courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Docente" htmlFor="assign-teacher">
            <select
              id="assign-teacher"
              value={assignmentForm.teacherId}
              onChange={(event) =>
                setAssignmentForm({ ...assignmentForm, teacherId: event.target.value })
              }
              className={selectStyles}
            >
              {db.teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name} · {teacher.specialty}
                </option>
              ))}
            </select>
          </Field>
          {formError && (
            <p className="rounded-xl bg-danger-soft px-3 py-2 text-[11px] font-medium text-danger">
              {formError}
            </p>
          )}
          <p className="text-[10px] leading-relaxed text-muted">
            Cada curso puede tener un solo docente por sección. Las evaluaciones se crean al inicio
            del bimestre desde la libreta docente.
          </p>
        </div>
      </Modal>

      <Modal
        open={classOpen}
        onClose={() => {
          setClassOpen(false);
          setFormError(null);
        }}
        title={`Nueva clase · ${section?.name ?? ''}`}
        description="Selecciona el día, el bloque y el curso. Validamos choques de docente, sección y aula."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setClassOpen(false);
                setFormError(null);
              }}
            >
              Cancelar
            </Button>
            <Button onClick={submitClass} disabled={sectionTeachings.length === 0}>
              <CalendarPlus className="h-4 w-4" /> Programar clase
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {sectionTeachings.length === 0 ? (
            <p className="rounded-xl bg-warn-soft px-3 py-2.5 text-[11px] leading-relaxed text-warn">
              Esta sección aún no tiene cursos asignados. Primero crea una asignación.
            </p>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Día" htmlFor="class-day">
                  <select
                    id="class-day"
                    value={classForm.day}
                    onChange={(event) =>
                      setClassForm({ ...classForm, day: Number(event.target.value) })
                    }
                    className={selectStyles}
                  >
                    {DAY_LABELS.map((label, index) => (
                      <option key={label} value={index + 1}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Bloque horario" htmlFor="class-period">
                  <select
                    id="class-period"
                    value={classForm.periodIndex}
                    onChange={(event) =>
                      setClassForm({ ...classForm, periodIndex: Number(event.target.value) })
                    }
                    className={selectStyles}
                  >
                    {PERIODS.map((period, index) => (
                      <option key={period.start} value={index}>
                        {period.start} – {period.end}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Curso" htmlFor="class-course">
                <select
                  id="class-course"
                  value={classForm.courseId}
                  onChange={(event) =>
                    setClassForm({ ...classForm, courseId: event.target.value })
                  }
                  className={selectStyles}
                >
                  {sectionTeachings.map((teaching) => {
                    const course = getCourse(db, teaching.courseId);
                    return (
                      <option key={teaching.id} value={teaching.courseId}>
                        {course?.name ?? 'Curso'} · {getTeacher(db, teaching.teacherId)?.name}
                      </option>
                    );
                  })}
                </select>
              </Field>
              <Field
                label="Aula o espacio"
                htmlFor="class-room"
                hint="Los talleres y laboratorios usan espacios especializados."
              >
                <input
                  id="class-room"
                  value={classForm.room}
                  onChange={(event) => setClassForm({ ...classForm, room: event.target.value })}
                  placeholder={section?.room}
                  className={inputStyles}
                />
              </Field>
              {formError && (
                <p className="rounded-xl bg-danger-soft px-3 py-2 text-[11px] font-medium text-danger">
                  {formError}
                </p>
              )}
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
