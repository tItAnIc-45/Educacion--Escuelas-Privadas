import { useState } from 'react';
import {
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  Megaphone,
  Plus,
  Search,
  Send,
  Users,
  X,
} from 'lucide-react';
import type { Announcement } from '@/types';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getAnnouncementAudience, getSection } from '@/data/selectors';
import { DEMO_USERS } from '@/data/demoUsers';
import { formatDate, TODAY_ISO } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Tabs } from '@/components/ui/Tabs';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Field, inputStyles, selectStyles, textareaStyles } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/EmptyState';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/lib/cn';

interface Composer {
  title: string;
  excerpt: string;
  body: string;
  scope: Announcement['scope'];
  sectionId: string;
  requiresRead: boolean;
  date: string;
}

function emptyComposer(sectionId: string): Composer {
  return {
    title: '',
    excerpt: '',
    body: '',
    scope: 'global',
    sectionId,
    requiresRead: true,
    date: TODAY_ISO,
  };
}

export function AnnouncementsPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const createAnnouncement = useDataStore((state) => state.createAnnouncement);

  const [tab, setTab] = useState('todos');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [composer, setComposer] = useState<Composer | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  if (!user) return null;

  const published = db.announcements.filter((announcement) => announcement.date <= TODAY_ISO);
  const scheduled = db.announcements.filter((announcement) => announcement.date > TODAY_ISO);
  const requiringRead = db.announcements.filter((announcement) => announcement.requiresRead);
  const totalReads = db.announcements.reduce(
    (total, announcement) => total + announcement.readBy.length,
    0,
  );

  const filtered = db.announcements
    .filter((announcement) => {
      if (tab === 'globales') return announcement.scope === 'global';
      if (tab === 'secciones') return announcement.scope === 'seccion';
      if (tab === 'programados') return announcement.date > TODAY_ISO;
      return true;
    })
    .filter((announcement) => {
      const term = query.trim().toLowerCase();
      if (!term) return true;
      return (
        announcement.title.toLowerCase().includes(term) ||
        announcement.excerpt.toLowerCase().includes(term) ||
        announcement.author.toLowerCase().includes(term)
      );
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const openComposer = () => {
    setComposer(emptyComposer(db.sections[0]?.id ?? ''));
    setFormError(null);
  };

  const closeComposer = () => {
    setComposer(null);
    setFormError(null);
  };

  const submit = () => {
    if (!composer) return;
    if (!composer.title.trim() || !composer.excerpt.trim() || !composer.body.trim()) {
      setFormError('Completa el título, el resumen y el contenido del comunicado.');
      return;
    }
    if (!composer.date) {
      setFormError('Indica la fecha de publicación.');
      return;
    }
    if (composer.scope === 'seccion' && !composer.sectionId) {
      setFormError('Selecciona la sección destinataria.');
      return;
    }

    const scheduledForLater = composer.date > TODAY_ISO;
    createAnnouncement({
      title: composer.title.trim(),
      excerpt: composer.excerpt.trim(),
      body: composer.body.trim(),
      scope: composer.scope,
      sectionId: composer.scope === 'seccion' ? composer.sectionId : undefined,
      requiresRead: composer.requiresRead,
      date: composer.date,
      author: `${user.name} · ${user.title}`,
    });

    const target =
      composer.scope === 'global'
        ? 'toda la comunidad educativa'
        : getSection(db, composer.sectionId)?.name ?? 'la sección';
    setBanner(
      scheduledForLater
        ? `Comunicado programado para ${formatDate(composer.date)} y dirigido a ${target}.`
        : `Comunicado publicado para ${target}. Se envió la notificación en la intranet.`,
    );
    setComposer(null);
    setFormError(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Dirección · Comunicación"
        title="Comunicados oficiales"
        description="Publica avisos para todo el colegio o por sección, programa fechas y haz seguimiento a las confirmaciones de lectura."
        actions={
          <Button onClick={openComposer}>
            <Plus className="h-4 w-4" /> Nuevo comunicado
          </Button>
        }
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
          label="Publicados"
          value={published.length}
          hint="Visibles para la comunidad"
          icon={Megaphone}
          tone="navy"
        />
        <StatCard
          label="Programados"
          value={scheduled.length}
          hint="Se mostrarán en la fecha indicada"
          icon={CalendarClock}
          tone="amber"
        />
        <StatCard
          label="Requieren lectura"
          value={requiringRead.length}
          hint="Con confirmación de recepción"
          icon={CheckCheck}
          tone="gold"
        />
        <StatCard
          label="Confirmaciones"
          value={totalReads}
          hint="Lecturas registradas en total"
          icon={Users}
          tone="green"
        />
      </div>

      <Card className="mt-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <CardTitle>Bandeja de comunicados</CardTitle>
          <div className="relative w-full lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por título o autor"
              className={cn(inputStyles, 'h-9 pl-8 text-xs')}
              aria-label="Buscar comunicado"
            />
          </div>
        </div>

        <Tabs
          className="mb-4 mt-3 flex-nowrap overflow-x-auto"
          items={[
            { value: 'todos', label: 'Todos', count: db.announcements.length },
            { value: 'globales', label: 'Globales', count: db.announcements.filter((item) => item.scope === 'global').length },
            { value: 'secciones', label: 'Por sección', count: db.announcements.filter((item) => item.scope === 'seccion').length },
            { value: 'programados', label: 'Programados', count: scheduled.length },
          ]}
          value={tab}
          onChange={setTab}
          ariaLabel="Filtrar comunicados"
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title="Sin comunicados en esta vista"
            description="Cambia el filtro o crea un nuevo comunicado para la comunidad."
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((announcement) => {
              const section = announcement.sectionId
                ? getSection(db, announcement.sectionId)
                : null;
              const audience = getAnnouncementAudience(db, announcement);
              const isScheduled = announcement.date > TODAY_ISO;
              const open = announcement.id === openId;
              const confirmingUsers = announcement.readBy
                .map((id) => DEMO_USERS.find((item) => item.id === id))
                .filter((item): item is (typeof DEMO_USERS)[number] => Boolean(item));

              return (
                <div
                  key={announcement.id}
                  className="rounded-xl border border-line bg-white p-3.5 sm:p-4"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        'mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl',
                        isScheduled ? 'bg-warn-soft text-warn' : 'bg-gold-50 text-gold-deep',
                      )}
                    >
                      {isScheduled ? (
                        <CalendarClock className="h-[18px] w-[18px]" />
                      ) : (
                        <Megaphone className="h-[18px] w-[18px]" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h3 className="text-sm font-semibold leading-snug text-navy">
                          {announcement.title}
                        </h3>
                        <Badge tone={announcement.scope === 'global' ? 'blue' : 'neutral'}>
                          {announcement.scope === 'global' ? 'Global' : section?.name ?? 'Sección'}
                        </Badge>
                        {isScheduled && <Badge tone="amber">Programado</Badge>}
                        {announcement.requiresRead && <Badge tone="gold">Requiere lectura</Badge>}
                      </div>
                      <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                        {formatDate(announcement.date)} · {announcement.author} · {audience}{' '}
                        {audience === 1 ? 'estudiante' : 'estudiantes'} destinatario(s)
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-ink">
                        {announcement.excerpt}
                      </p>
                      {open && (
                        <p className="mt-2 whitespace-pre-line border-t border-line/70 pt-2 text-xs leading-relaxed text-ink">
                          {announcement.body}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => setOpenId(open ? null : announcement.id)}
                        aria-expanded={open}
                        className="mt-2 text-[11px] font-semibold text-blue transition hover:text-navy"
                      >
                        {open ? 'Ver menos' : 'Leer completo'}
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream/60 px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <CheckCheck
                        className={cn(
                          'h-3.5 w-3.5 shrink-0',
                          announcement.readBy.length > 0 ? 'text-success' : 'text-muted',
                        )}
                      />
                      <span className="text-[10.5px] font-semibold text-navy">
                        {announcement.readBy.length}{' '}
                        {announcement.readBy.length === 1 ? 'confirmación' : 'confirmaciones'}
                      </span>
                      {confirmingUsers.length > 0 && (
                        <span className="flex items-center -space-x-1.5">
                          {confirmingUsers.slice(0, 5).map((confirmer) => (
                            <span key={confirmer.id} title={confirmer.name} className="inline-flex">
                              <Avatar name={confirmer.name} size="xs" color={confirmer.color} />
                            </span>
                          ))}
                          {confirmingUsers.length > 5 && (
                            <span className="grid h-7 w-7 place-items-center rounded-full bg-navy-50 text-[9px] font-bold text-navy ring-2 ring-white">
                              +{confirmingUsers.length - 5}
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                    {announcement.readBy.length === 0 && (
                      <span className="text-[10px] text-muted">
                        {isScheduled ? 'Se habilitará en la fecha de publicación' : 'Sin confirmaciones todavía'}
                      </span>
                    )}
                    {isScheduled && announcement.readBy.length > 0 && (
                      <span className="text-[10px] text-warn">Aún no visible para la comunidad</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <p className="mt-3 text-[10px] leading-relaxed text-muted">
        Los comunicados globales llegan a estudiantes, familias y docentes. Los de sección se
        limitan a la tutoría elegida. Las confirmaciones de lectura se registran desde la intranet
        de cada perfil.
      </p>

      <Modal
        open={composer !== null}
        onClose={closeComposer}
        title="Nuevo comunicado"
        description="Redacta el aviso, define el alcance y la fecha en que estará visible."
        width="max-w-2xl"
        footer={
          <>
            <Button variant="secondary" onClick={closeComposer}>
              Cancelar
            </Button>
            <Button onClick={submit}>
              <Send className="h-4 w-4" />
              {composer && composer.date > TODAY_ISO ? 'Programar' : 'Publicar'}
            </Button>
          </>
        }
      >
        {composer && (
          <div className="space-y-4">
            <Field label="Título" htmlFor="anuncio-titulo">
              <input
                id="anuncio-titulo"
                value={composer.title}
                onChange={(event) =>
                  setComposer({ ...composer, title: event.target.value })
                }
                placeholder="Ej. Ceremonia de clausura del año escolar"
                className={inputStyles}
              />
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Alcance" htmlFor="anuncio-alcance">
                <select
                  id="anuncio-alcance"
                  value={composer.scope}
                  onChange={(event) =>
                    setComposer({
                      ...composer,
                      scope: event.target.value as Announcement['scope'],
                    })
                  }
                  className={selectStyles}
                >
                  <option value="global">Todo el colegio</option>
                  <option value="seccion">Una sección</option>
                </select>
              </Field>

              {composer.scope === 'seccion' ? (
                <Field label="Sección destinataria" htmlFor="anuncio-seccion">
                  <select
                    id="anuncio-seccion"
                    value={composer.sectionId}
                    onChange={(event) =>
                      setComposer({ ...composer, sectionId: event.target.value })
                    }
                    className={selectStyles}
                  >
                    {db.sections.map((section) => (
                      <option key={section.id} value={section.id}>
                        {section.name} · {section.grade}
                      </option>
                    ))}
                  </select>
                </Field>
              ) : (
                <Field
                  label="Fecha de publicación"
                  htmlFor="anuncio-fecha"
                  hint="Si eliges una fecha futura, el aviso quedará programado."
                >
                  <input
                    id="anuncio-fecha"
                    type="date"
                    value={composer.date}
                    onChange={(event) =>
                      setComposer({ ...composer, date: event.target.value })
                    }
                    className={inputStyles}
                  />
                </Field>
              )}
            </div>

            {composer.scope === 'seccion' && (
              <Field
                label="Fecha de publicación"
                htmlFor="anuncio-fecha"
                hint="Si eliges una fecha futura, el aviso quedará programado."
              >
                <input
                  id="anuncio-fecha"
                  type="date"
                  value={composer.date}
                  onChange={(event) => setComposer({ ...composer, date: event.target.value })}
                  className={inputStyles}
                />
              </Field>
            )}

            <Field label="Resumen" htmlFor="anuncio-resumen" hint="Aparecerá en la notificación y en la vista previa.">
              <input
                id="anuncio-resumen"
                value={composer.excerpt}
                onChange={(event) =>
                  setComposer({ ...composer, excerpt: event.target.value })
                }
                placeholder="Una o dos líneas con lo esencial del aviso"
                className={inputStyles}
              />
            </Field>

            <Field label="Contenido" htmlFor="anuncio-cuerpo">
              <textarea
                id="anuncio-cuerpo"
                rows={6}
                value={composer.body}
                onChange={(event) => setComposer({ ...composer, body: event.target.value })}
                placeholder="Detalle del comunicado, fechas, indicaciones y responsables."
                className={textareaStyles}
              />
            </Field>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-cream/40 px-3 py-2.5">
              <input
                type="checkbox"
                checked={composer.requiresRead}
                onChange={(event) =>
                  setComposer({ ...composer, requiresRead: event.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-line text-navy focus:ring-blue/30"
              />
              <span>
                <span className="block text-xs font-semibold text-navy">
                  Solicitar confirmación de lectura
                </span>
                <span className="mt-0.5 block text-[10.5px] leading-relaxed text-muted">
                  Las familias y estudiantes verán el aviso marcado como “Por confirmar” hasta que
                  lo abran y confirmen.
                </span>
              </span>
            </label>

            {formError && (
              <p className="rounded-lg bg-danger-soft px-3 py-2 text-[11px] font-medium text-danger">
                {formError}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
