import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Mail,
  Phone,
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { AdmissionRequest, AdmissionStatus } from '@/types';
import { useDataStore } from '@/store/dataStore';
import { formatDate, TODAY_ISO } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Tabs } from '@/components/ui/Tabs';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Field, inputStyles, selectStyles } from '@/components/ui/Field';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/lib/cn';

const STATUS_META: Record<AdmissionStatus, { label: string; tone: BadgeTone }> = {
  nuevo: { label: 'Nueva', tone: 'blue' },
  documentos: { label: 'Documentos', tone: 'gold' },
  entrevista: { label: 'Entrevista', tone: 'amber' },
  admitido: { label: 'Admitida', tone: 'green' },
  matriculado: { label: 'Matriculada', tone: 'navy' },
  rechazado: { label: 'Rechazada', tone: 'red' },
};

const PIPELINE: Record<AdmissionStatus, AdmissionStatus | null> = {
  nuevo: 'documentos',
  documentos: 'entrevista',
  entrevista: 'admitido',
  admitido: 'matriculado',
  matriculado: null,
  rechazado: null,
};

const SECTION_CAPACITY = 30;

const EMPTY_FORM = {
  studentName: '',
  birthDate: '',
  level: 'Secundaria' as AdmissionRequest['level'],
  grade: '1.º de secundaria',
  guardianName: '',
  guardianEmail: '',
  guardianPhone: '',
};

export function EnrollmentPage() {
  const db = useDataStore();
  const addAdmissionRequest = useDataStore((state) => state.addAdmissionRequest);
  const updateAdmissionStatus = useDataStore((state) => state.updateAdmissionStatus);

  const [tab, setTab] = useState('todas');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const requests = db.admissionRequests;
  const inProcess = requests.filter((request) =>
    ['nuevo', 'documentos', 'entrevista'].includes(request.status),
  );
  const admitted = requests.filter((request) =>
    ['admitido', 'matriculado'].includes(request.status),
  );
  const enrolled = requests.filter((request) => request.status === 'matriculado');
  const capacity = db.schoolYear.nextAdmission;
  const capacityProgress = Math.round((requests.length / capacity.capacity) * 100);

  const filtered = requests
    .filter((request) => {
      if (tab === 'proceso') return ['nuevo', 'documentos', 'entrevista'].includes(request.status);
      if (tab === 'admitidas') return request.status === 'admitido';
      if (tab === 'matriculadas') return request.status === 'matriculado';
      return true;
    })
    .filter((request) => {
      const term = query.trim().toLowerCase();
      if (!term) return true;
      return (
        request.studentName.toLowerCase().includes(term) ||
        request.guardianName.toLowerCase().includes(term) ||
        request.guardianEmail.toLowerCase().includes(term) ||
        request.grade.toLowerCase().includes(term)
      );
    })
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));

  const submitRequest = () => {
    if (
      !form.studentName.trim() ||
      !form.birthDate ||
      !form.guardianName.trim() ||
      !form.guardianEmail.trim() ||
      !form.guardianPhone.trim()
    ) {
      setFormError('Completa los datos del estudiante y del apoderado.');
      return;
    }
    if (!form.guardianEmail.includes('@')) {
      setFormError('Ingresa un correo electrónico válido.');
      return;
    }
    addAdmissionRequest({
      studentName: form.studentName.trim(),
      birthDate: form.birthDate,
      level: form.level,
      grade: form.grade,
      guardianName: form.guardianName.trim(),
      guardianEmail: form.guardianEmail.trim(),
      guardianPhone: form.guardianPhone.trim(),
    });
    setBanner(`Solicitud registrada para ${form.studentName.trim()}. Queda en estado “Nueva”.`);
    setModalOpen(false);
    setForm(EMPTY_FORM);
    setFormError(null);
  };

  const advance = (request: AdmissionRequest) => {
    const next = PIPELINE[request.status];
    if (!next) return;
    updateAdmissionStatus(request.id, next);
    setBanner(
      `${request.studentName}: estado actualizado a ${STATUS_META[next].label.toLowerCase()}.`,
    );
  };

  return (
    <div>
      <PageHeader
        eyebrow="Dirección · Admisión"
        title="Matrícula y familias"
        description={`Proceso de admisión ${capacity.year}. Gestiona solicitudes, entrevistas y vacantes por nivel.`}
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" /> Registrar solicitud
          </Button>
        }
      />

      {banner && (
        <Card className="mb-4 flex items-start gap-3 border-success/25 bg-success-soft/60 p-3.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-success">Proceso actualizado</p>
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
          label={`Solicitudes ${capacity.year}`}
          value={requests.length}
          hint={`${capacity.status} · cierra el 15 ene. 2027`}
          icon={UserPlus}
          tone="navy"
        />
        <StatCard
          label="En proceso"
          value={inProcess.length}
          hint="Nuevas, documentos y entrevistas"
          icon={Users}
          tone="amber"
        />
        <StatCard
          label="Admitidas"
          value={admitted.length}
          hint={`${enrolled.length} ya confirmaron matrícula`}
          icon={GraduationCap}
          tone="green"
        />
        <StatCard
          label="Vacantes disponibles"
          value={capacity.capacity - requests.length}
          hint={`de ${capacity.capacity} vacantes · ${capacityProgress}% solicitado`}
          icon={CheckCircle2}
          tone="gold"
          footer={<ProgressBar value={capacityProgress} tone="gold" />}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card className="p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <CardTitle>Solicitudes recibidas</CardTitle>
            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar estudiante o familia"
                className={cn(inputStyles, 'h-9 pl-8 text-xs')}
                aria-label="Buscar solicitud"
              />
            </div>
          </div>

          <Tabs
            className="mt-3 flex-nowrap overflow-x-auto"
            items={[
              { value: 'todas', label: 'Todas', count: requests.length },
              { value: 'proceso', label: 'En proceso', count: inProcess.length },
              { value: 'admitidas', label: 'Admitidas', count: admitted.filter((r) => r.status === 'admitido').length },
              { value: 'matriculadas', label: 'Matriculadas', count: enrolled.length },
            ]}
            value={tab}
            onChange={setTab}
            ariaLabel="Filtrar solicitudes"
          />

          {filtered.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Sin solicitudes en esta vista"
              description="Prueba con otro filtro o registra una nueva solicitud."
            />
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {filtered.map((request) => {
                const meta = STATUS_META[request.status];
                const next = PIPELINE[request.status];
                return (
                  <li key={request.id} className="py-3.5 first:pt-2 last:pb-0">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                      <Avatar name={request.studentName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-xs font-semibold text-navy">{request.studentName}</p>
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                          <Badge tone="neutral">{request.level}</Badge>
                        </div>
                        <p className="mt-0.5 text-[10.5px] text-muted">
                          {request.grade} · nació el {formatDate(request.birthDate)} · solicitud del{' '}
                          {formatDate(request.requestedAt)}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-muted">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3 w-3" /> {request.guardianName}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3 w-3" /> {request.guardianEmail}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3" /> {request.guardianPhone}
                          </span>
                        </div>
                        {request.notes && (
                          <p className="mt-1.5 rounded-lg bg-cream/60 px-2.5 py-1.5 text-[10px] leading-relaxed text-muted">
                            {request.notes}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:flex-col sm:items-end">
                        <select
                          value={request.status}
                          onChange={(event) => {
                            updateAdmissionStatus(
                              request.id,
                              event.target.value as AdmissionStatus,
                            );
                            setBanner(
                              `${request.studentName}: estado actualizado a ${
                                STATUS_META[event.target.value as AdmissionStatus].label
                              }.`,
                            );
                          }}
                          aria-label={`Estado de ${request.studentName}`}
                          className={cn(selectStyles, 'h-8 w-auto min-w-[118px] text-[11px]')}
                        >
                          {(Object.keys(STATUS_META) as AdmissionStatus[]).map((status) => (
                            <option key={status} value={status}>
                              {STATUS_META[status].label}
                            </option>
                          ))}
                        </select>
                        {next && (
                          <Button size="sm" variant="secondary" onClick={() => advance(request)}>
                            <ArrowRight className="h-3.5 w-3.5" />
                            {next === 'matriculado' ? 'Matricular' : 'Avanzar'}
                          </Button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="p-4 sm:p-5">
            <CardTitle>Ocupación por sección</CardTitle>
            <p className="mt-1 text-[11px] text-muted">
              Aula del año {db.schoolYear.year}; capacidad de referencia: {SECTION_CAPACITY}{' '}
              estudiantes.
            </p>
            <div className="mt-3 space-y-3">
              {db.sections.map((section) => {
                const count = db.students.filter(
                  (student) => student.sectionId === section.id,
                ).length;
                const progress = Math.round((count / SECTION_CAPACITY) * 100);
                return (
                  <div key={section.id}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold text-navy">{section.name}</p>
                      <p className="text-[10px] text-muted">
                        {count}/{SECTION_CAPACITY}
                      </p>
                    </div>
                    <ProgressBar className="mt-1.5" value={progress} tone="blue" />
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardTitle>Resumen por nivel</CardTitle>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(['Primaria', 'Secundaria'] as const).map((level) => {
                const levelRequests = requests.filter((request) => request.level === level);
                return (
                  <div
                    key={level}
                    className="rounded-xl border border-line bg-cream/40 p-3 text-center"
                  >
                    <p className="font-display text-xl font-semibold leading-none text-navy">
                      {levelRequests.length}
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-muted">{level}</p>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-muted">
              Las vacantes se asignan por orden de solicitud y cumplimiento de requisitos. Al
              confirmar la matrícula, la familia recibe el expediente digital.
            </p>
          </Card>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setFormError(null);
        }}
        title={`Registrar solicitud ${capacity.year}`}
        description="Los datos quedarán en el pipeline de admisión para seguimiento."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setModalOpen(false);
                setFormError(null);
              }}
            >
              Cancelar
            </Button>
            <Button onClick={submitRequest}>
              <Plus className="h-4 w-4" /> Registrar solicitud
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Nombre del estudiante" htmlFor="adm-student" className="sm:col-span-2">
              <input
                id="adm-student"
                value={form.studentName}
                onChange={(event) => setForm({ ...form, studentName: event.target.value })}
                placeholder="Nombres y apellidos"
                className={inputStyles}
              />
            </Field>
            <Field label="Fecha de nacimiento" htmlFor="adm-birth">
              <input
                id="adm-birth"
                type="date"
                value={form.birthDate}
                onChange={(event) => setForm({ ...form, birthDate: event.target.value })}
                className={inputStyles}
              />
            </Field>
            <Field label="Nivel" htmlFor="adm-level">
              <select
                id="adm-level"
                value={form.level}
                onChange={(event) => {
                  const level = event.target.value as AdmissionRequest['level'];
                  setForm({
                    ...form,
                    level,
                    grade: level === 'Primaria' ? '1.º de primaria' : '1.º de secundaria',
                  });
                }}
                className={selectStyles}
              >
                <option value="Primaria">Primaria</option>
                <option value="Secundaria">Secundaria</option>
              </select>
            </Field>
            <Field label="Grado solicitado" htmlFor="adm-grade" className="sm:col-span-2">
              <select
                id="adm-grade"
                value={form.grade}
                onChange={(event) => setForm({ ...form, grade: event.target.value })}
                className={selectStyles}
              >
                {(form.level === 'Primaria'
                  ? ['1.º de primaria', '2.º de primaria', '3.º de primaria', '4.º de primaria', '5.º de primaria', '6.º de primaria']
                  : ['1.º de secundaria', '2.º de secundaria', '3.º de secundaria', '4.º de secundaria', '5.º de secundaria']
                ).map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Apoderado" htmlFor="adm-guardian" className="sm:col-span-2">
              <input
                id="adm-guardian"
                value={form.guardianName}
                onChange={(event) => setForm({ ...form, guardianName: event.target.value })}
                placeholder="Nombre del padre, madre o apoderado"
                className={inputStyles}
              />
            </Field>
            <Field label="Correo de contacto" htmlFor="adm-email">
              <input
                id="adm-email"
                type="email"
                value={form.guardianEmail}
                onChange={(event) => setForm({ ...form, guardianEmail: event.target.value })}
                placeholder="familia@correo.pe"
                className={inputStyles}
              />
            </Field>
            <Field label="Teléfono" htmlFor="adm-phone">
              <input
                id="adm-phone"
                value={form.guardianPhone}
                onChange={(event) => setForm({ ...form, guardianPhone: event.target.value })}
                placeholder="+51 999 999 999"
                className={inputStyles}
              />
            </Field>
          </div>

          {formError && (
            <p className="rounded-xl bg-danger-soft px-3 py-2 text-[11px] font-medium text-danger">
              {formError}
            </p>
          )}

          <p className="text-[10px] leading-relaxed text-muted">
            Fecha de registro: {formatDate(TODAY_ISO)}. La solicitud inicia en estado “Nueva” y
            avanza por documentos, entrevista y admisión.
          </p>
        </div>
      </Modal>
    </div>
  );
}
