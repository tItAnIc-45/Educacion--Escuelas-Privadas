import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSignature,
  FileText,
  PenLine,
  Plus,
  Save,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import type { DocumentRequest, PermissionSlip } from '@/types';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import {
  getGuardian,
  getGuardianChildren,
  getGuardianDocumentRequests,
} from '@/data/selectors';
import { formatDate } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Field, inputStyles, selectStyles } from '@/components/ui/Field';
import { cn } from '@/lib/cn';

const DOC_TYPES = [
  'Constancia de estudios',
  'Constancia de notas',
  'Certificado de conducta',
  'Certificado de matrícula',
];

const DOC_STATUS: Record<DocumentRequest['status'], { label: string; tone: BadgeTone }> = {
  en_proceso: { label: 'En proceso', tone: 'gold' },
  listo: { label: 'Listo', tone: 'green' },
  entregado: { label: 'Entregado', tone: 'blue' },
};

export function PaperworkPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const signPermissionSlip = useDataStore((state) => state.signPermissionSlip);
  const requestDocument = useDataStore((state) => state.requestDocument);
  const updateGuardian = useDataStore((state) => state.updateGuardian);

  const guardian = user ? getGuardian(db, user.profileId) : null;
  const children = user ? getGuardianChildren(db, user.profileId) : [];

  const [tab, setTab] = useState('autorizaciones');
  const [signRow, setSignRow] = useState<PermissionSlip | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [docOpen, setDocOpen] = useState(false);
  const [docForm, setDocForm] = useState({ childId: children[0]?.id ?? '', type: DOC_TYPES[0] });
  const [banner, setBanner] = useState<string | null>(null);
  const [contact, setContact] = useState(() => ({
    email: guardian?.email ?? '',
    phone: guardian?.phone ?? '',
    address: guardian?.address ?? '',
    occupation: guardian?.occupation ?? '',
    emergencyName: guardian?.emergencyName ?? '',
    emergencyPhone: guardian?.emergencyPhone ?? '',
  }));

  if (!user || !guardian) return null;

  const guardianId = user.profileId;
  const guardianName = guardian.name;
  const childIds = new Set(children.map((child) => child.id));
  const slips = db.permissionSlips
    .filter((slip) => childIds.has(slip.studentId))
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'pendiente' ? -1 : 1;
      return b.date.localeCompare(a.date);
    });
  const pendingSlips = slips.filter((slip) => slip.status === 'pendiente');
  const documents = getGuardianDocumentRequests(db, guardianId);

  function confirmSign() {
    if (!signRow) return;
    signPermissionSlip(signRow.id, guardianName);
    setBanner(`Autorización firmada: ${signRow.title}.`);
    setSignRow(null);
    setAccepted(false);
  }

  function submitDocument() {
    if (!docForm.childId) return;
    requestDocument(guardianId, docForm.childId, docForm.type);
    const child = children.find((item) => item.id === docForm.childId);
    setBanner(
      `Solicitud de ${docForm.type.toLowerCase()} registrada para ${child?.firstName ?? 'tu hijo'}. Estará lista en 48 horas hábiles.`,
    );
    setDocOpen(false);
  }

  function saveContact() {
    updateGuardian(guardianId, {
      email: contact.email.trim(),
      phone: contact.phone.trim(),
      address: contact.address.trim(),
      occupation: contact.occupation.trim(),
      emergencyName: contact.emergencyName.trim(),
      emergencyPhone: contact.emergencyPhone.trim(),
    });
    setBanner('Datos de contacto actualizados. Las comunicaciones se enviarán a los nuevos datos.');
  }

  return (
    <div>
      <PageHeader
        eyebrow="Familia · Trámites"
        title="Trámites y autorizaciones"
        description="Firma autorizaciones digitales, solicita constancias y mantén actualizados tus datos de contacto."
      />

      {banner && (
        <Card className="mb-4 flex items-start gap-3 border-success/25 bg-success-soft/60 p-3.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-success">Trámite actualizado</p>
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

      <Tabs
        className="mb-4 flex-nowrap overflow-x-auto"
        items={[
          { value: 'autorizaciones', label: 'Autorizaciones', count: pendingSlips.length },
          { value: 'documentos', label: 'Documentos', count: documents.length },
          { value: 'datos', label: 'Mis datos' },
        ]}
        value={tab}
        onChange={setTab}
        ariaLabel="Secciones de trámites"
      />

      {tab === 'autorizaciones' && (
        <div className="space-y-3">
          {slips.length === 0 ? (
            <Card>
              <EmptyState
                icon={FileSignature}
                title="Sin autorizaciones"
                description="Las salidas pedagógicas y actividades que requieran tu firma aparecerán aquí."
              />
            </Card>
          ) : (
            slips.map((slip) => {
              const child = children.find((item) => item.id === slip.studentId);
              const pending = slip.status === 'pendiente';
              return (
                <Card key={slip.id} className="p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        'grid h-10 w-10 shrink-0 place-items-center rounded-xl',
                        pending ? 'bg-gold/15 text-gold-deep' : 'bg-success-soft text-success',
                      )}
                    >
                      <FileSignature className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-navy">{slip.title}</p>
                        <Badge tone={pending ? 'gold' : 'green'}>
                          {pending ? 'Pendiente de firma' : 'Firmada'}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-[10.5px] text-muted">
                        {child?.fullName} · {slip.destination}
                      </p>
                      <p className="mt-1 text-[10.5px] leading-relaxed text-ink/80">
                        {slip.description}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-muted">
                        <span>Fecha del evento: {formatDate(slip.date)}</span>
                        <span>Límite de firma: {formatDate(slip.deadline)}</span>
                        {slip.signedAt && (
                          <span className="text-success">
                            Firmada el {formatDate(slip.signedAt.slice(0, 10))} ·{' '}
                            {slip.signedBy}
                          </span>
                        )}
                      </div>
                    </div>
                    {pending && (
                      <Button
                        size="sm"
                        onClick={() => {
                          setSignRow(slip);
                          setAccepted(false);
                        }}
                        className="hidden shrink-0 sm:inline-flex"
                      >
                        <PenLine className="h-3.5 w-3.5" /> Firmar
                      </Button>
                    )}
                  </div>
                  {pending && (
                    <div className="mt-3 flex justify-end border-t border-line/70 pt-2.5 sm:hidden">
                      <Button
                        size="sm"
                        onClick={() => {
                          setSignRow(slip);
                          setAccepted(false);
                        }}
                      >
                        <PenLine className="h-3.5 w-3.5" /> Firmar autorización
                      </Button>
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === 'documentos' && (
        <div className="space-y-3">
          <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-light text-blue">
                <FileText className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-navy">Solicitar un documento</p>
                <p className="text-[10.5px] text-muted">
                  Constancias y certificados oficiales con validez del colegio.
                </p>
              </div>
            </div>
            <Button
              onClick={() => {
                setDocForm({ childId: children[0]?.id ?? '', type: DOC_TYPES[0] });
                setDocOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Nueva solicitud
            </Button>
          </Card>

          {documents.length === 0 ? (
            <Card>
              <EmptyState
                icon={FileText}
                title="Sin solicitudes"
                description="Pide constancias de estudios, notas o conducta desde aquí."
              />
            </Card>
          ) : (
            documents.map((request) => {
              const child = db.students.find((item) => item.id === request.studentId);
              const meta = DOC_STATUS[request.status];
              const ready = request.status !== 'en_proceso';
              return (
                <Card key={request.id} className="p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy-50 text-navy">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold text-navy">{request.type}</p>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      </div>
                      <p className="mt-0.5 text-[10.5px] text-muted">
                        {child?.fullName} · solicitado el {formatDate(request.requestedAt)}
                      </p>
                      {request.fileName && (
                        <p className="mt-0.5 truncate text-[10px] text-muted">
                          Archivo: {request.fileName}
                        </p>
                      )}
                    </div>
                    {ready && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setBanner(`${request.type} de ${child?.firstName ?? 'tu hijo'} descargada (simulación).`)
                        }
                      >
                        <Download className="h-3.5 w-3.5" /> Descargar
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === 'datos' && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="p-4 sm:p-5">
            <CardTitle className="mb-4">Datos del apoderado</CardTitle>
            <div className="space-y-3.5">
              <div className="rounded-xl bg-cream/70 px-3 py-2.5">
                <p className="text-[9px] font-bold uppercase tracking-wide text-muted">
                  Apoderado registrado
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-navy">
                  <UserRound className="h-3.5 w-3.5" /> {guardian.name}
                </p>
                <p className="text-[10px] capitalize text-muted">{guardian.relation}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Correo electrónico" htmlFor="contact-email">
                  <input
                    id="contact-email"
                    type="email"
                    value={contact.email}
                    onChange={(event) => setContact({ ...contact, email: event.target.value })}
                    className={inputStyles}
                  />
                </Field>
                <Field label="Teléfono" htmlFor="contact-phone">
                  <input
                    id="contact-phone"
                    value={contact.phone}
                    onChange={(event) => setContact({ ...contact, phone: event.target.value })}
                    className={inputStyles}
                  />
                </Field>
                <Field label="Dirección" htmlFor="contact-address" className="sm:col-span-2">
                  <input
                    id="contact-address"
                    value={contact.address}
                    onChange={(event) => setContact({ ...contact, address: event.target.value })}
                    className={inputStyles}
                  />
                </Field>
                <Field label="Ocupación" htmlFor="contact-occupation">
                  <input
                    id="contact-occupation"
                    value={contact.occupation}
                    onChange={(event) => setContact({ ...contact, occupation: event.target.value })}
                    className={inputStyles}
                  />
                </Field>
              </div>

              <div className="border-t border-line/70 pt-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">
                  <ShieldCheck className="h-3.5 w-3.5 text-success" /> Contacto de emergencia
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Nombre y apellido" htmlFor="emergency-name">
                    <input
                      id="emergency-name"
                      value={contact.emergencyName}
                      onChange={(event) =>
                        setContact({ ...contact, emergencyName: event.target.value })
                      }
                      className={inputStyles}
                    />
                  </Field>
                  <Field label="Teléfono de emergencia" htmlFor="emergency-phone">
                    <input
                      id="emergency-phone"
                      value={contact.emergencyPhone}
                      onChange={(event) =>
                        setContact({ ...contact, emergencyPhone: event.target.value })
                      }
                      className={inputStyles}
                    />
                  </Field>
                </div>
              </div>

              <div className="flex justify-end border-t border-line/70 pt-3">
                <Button onClick={saveContact}>
                  <Save className="h-4 w-4" /> Guardar cambios
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <CardTitle className="mb-2">Tus hijos</CardTitle>
            <ul className="space-y-2.5">
              {children.map((child) => {
                const section = db.sections.find((item) => item.id === child.sectionId);
                return (
                  <li key={child.id} className="rounded-xl bg-cream/60 px-3 py-2.5">
                    <p className="text-[11.5px] font-semibold text-navy">{child.fullName}</p>
                    <p className="text-[10px] text-muted">
                      {section?.name} · {child.code}
                    </p>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-[10px] leading-relaxed text-muted">
              Para cambios de apoderado o datos del estudiante, contacta a secretaría académica.
            </p>
          </Card>
        </div>
      )}

      <Modal
        open={signRow !== null}
        onClose={() => {
          setSignRow(null);
          setAccepted(false);
        }}
        title="Firma digital de autorización"
        description={signRow?.title}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setSignRow(null);
                setAccepted(false);
              }}
            >
              Cancelar
            </Button>
            <Button onClick={confirmSign} disabled={!accepted}>
              <PenLine className="h-4 w-4" /> Firmar autorización
            </Button>
          </>
        }
      >
        {signRow && (
          <div className="space-y-3.5">
            <div className="rounded-xl border border-line bg-cream/50 px-3 py-2.5 text-[11px] leading-relaxed text-ink">
              <p className="font-semibold text-navy">{signRow.title}</p>
              <p className="mt-1 text-muted">
                {signRow.destination} · {formatDate(signRow.date)}
              </p>
              <p className="mt-1">{signRow.description}</p>
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line px-3 py-2.5">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(event) => setAccepted(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-line text-blue focus:ring-blue/30"
              />
              <span className="text-[11px] leading-relaxed text-ink">
                Autorizo la participación de mi hijo/a en esta actividad y confirmo que los datos
                de contacto están actualizados.
              </span>
            </label>
            <div className="rounded-xl bg-navy-50/60 px-3 py-2 text-[10.5px] text-muted">
              Firma registrada a nombre de <strong className="text-navy">{guardian.name}</strong>.
              Se guardará la fecha y hora de la firma.
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={docOpen}
        onClose={() => setDocOpen(false)}
        title="Solicitar documento"
        description="La secretaría académica procesa las solicitudes en 48 horas hábiles."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDocOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={submitDocument} disabled={!docForm.childId}>
              <Plus className="h-4 w-4" /> Enviar solicitud
            </Button>
          </>
        }
      >
        <div className="space-y-3.5">
          <Field label="Hijo" htmlFor="doc-child">
            <select
              id="doc-child"
              value={docForm.childId}
              onChange={(event) => setDocForm({ ...docForm, childId: event.target.value })}
              className={selectStyles}
            >
              {children.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.fullName}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Tipo de documento" htmlFor="doc-type">
            <select
              id="doc-type"
              value={docForm.type}
              onChange={(event) => setDocForm({ ...docForm, type: event.target.value })}
              className={selectStyles}
            >
              {DOC_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Field>
          <p className="rounded-xl bg-cream/70 px-3 py-2.5 text-[10.5px] leading-relaxed text-muted">
            Recibirás una notificación cuando el documento esté listo para descargar. El costo de
            emisión se carga al estado de cuenta cuando corresponda.
          </p>
        </div>
      </Modal>
    </div>
  );
}