import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, MessageSquare, Plus, Send } from 'lucide-react';
import type { DemoUser } from '@/types';
import { useDataStore } from '@/store/dataStore';
import { getUserThreads } from '@/data/selectors';
import { getPerson } from '@/lib/people';
import { formatRelative } from '@/lib/format';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field, inputStyles, selectStyles, textareaStyles } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/cn';

export interface Contact {
  id: string;
  name: string;
  subtitle: string;
  color: string;
}

export function Messenger({ user, contacts }: { user: DemoUser; contacts: Contact[] }) {
  const db = useDataStore();
  const markThreadRead = useDataStore((state) => state.markThreadRead);
  const sendMessage = useDataStore((state) => state.sendMessage);
  const createThread = useDataStore((state) => state.createThread);

  const threads = getUserThreads(db, user.id);
  const [selectedId, setSelectedId] = useState<string | null>(threads[0]?.id ?? null);
  const [openThread, setOpenThread] = useState(false);
  const [body, setBody] = useState('');
  const [composeOpen, setComposeOpen] = useState(false);
  const [recipient, setRecipient] = useState(contacts[0]?.id ?? '');
  const [subject, setSubject] = useState('');
  const [firstMessage, setFirstMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const thread = threads.find((item) => item.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedId) return;
    markThreadRead(selectedId, user.id);
  }, [selectedId, user.id, markThreadRead]);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [selectedId, thread?.messages.length]);

  function submitMessage() {
    if (!selectedId || !body.trim()) return;
    sendMessage(selectedId, user.id, user.name, body);
    setBody('');
  }

  function handleSend(event: FormEvent) {
    event.preventDefault();
    submitMessage();
  }

  function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (!recipient || !subject.trim()) return;
    const id = createThread(subject.trim(), [recipient], { id: user.id, name: user.name }, firstMessage);
    setSubject('');
    setFirstMessage('');
    setComposeOpen(false);
    setSelectedId(id);
    setOpenThread(true);
  }

  const otherParticipants = (participantIds: string[]) =>
    participantIds.filter((id) => id !== user.id);

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card
          className={cn(
            'flex max-h-[68vh] flex-col overflow-hidden lg:max-h-[640px]',
            openThread ? 'hidden lg:flex' : 'flex',
          )}
        >
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <p className="font-display text-sm font-semibold text-navy">Conversaciones</p>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setComposeOpen(true)}
              className="h-8 px-2.5 text-[11px]"
            >
              <Plus className="h-3.5 w-3.5" /> Nuevo
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {threads.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="Sin conversaciones"
                description="Escribe al primer contacto con el botón Nuevo."
              />
            ) : (
              <ul className="divide-y divide-line/70">
                {threads.map((item) => {
                  const last = item.messages[item.messages.length - 1];
                  const unread = item.messages.some(
                    (message) => message.authorId !== user.id && !message.readBy.includes(user.id),
                  );
                  const others = otherParticipants(item.participantIds).map((id) => getPerson(db, id));
                  const person = others[0] ?? getPerson(db, user.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(item.id);
                          setOpenThread(true);
                        }}
                        className={cn(
                          'flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-navy-50/50',
                          item.id === selectedId && 'bg-blue-light/40',
                        )}
                      >
                        <Avatar name={person.name} color={person.color} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-xs font-semibold text-navy">
                              {others.length > 1 ? others.map((entry) => entry.name).join(', ') : person.name}
                            </span>
                            {unread && <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-gold" />}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] font-medium text-ink">
                            {item.subject}
                          </span>
                          <span className="mt-0.5 flex items-center gap-1 text-[10px] text-muted">
                            <span className="truncate">{last?.body ?? 'Sin mensajes'}</span>
                          </span>
                          {last && (
                            <span className="mt-0.5 block text-[9.5px] uppercase tracking-wide text-muted/80">
                              {formatRelative(last.date)}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Card>

        <Card
          className={cn(
            'flex max-h-[68vh] min-h-[420px] flex-col overflow-hidden lg:max-h-[640px]',
            openThread ? 'flex' : 'hidden lg:flex',
          )}
        >
          {thread ? (
            <>
              <div className="flex items-start gap-2 border-b border-line px-4 py-3">
                <button
                  type="button"
                  onClick={() => setOpenThread(false)}
                  aria-label="Volver a conversaciones"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-navy-50 hover:text-navy lg:hidden"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-semibold text-navy">{thread.subject}</p>
                  <p className="truncate text-[11px] text-muted">
                    {otherParticipants(thread.participantIds)
                      .map((id) => getPerson(db, id).name)
                      .join(' · ') || 'Conversación'}
                  </p>
                </div>
                <Badge tone="blue">{thread.messages.length} mensajes</Badge>
              </div>

              <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-cream/30 px-4 py-4">
                {thread.messages.map((message) => {
                  const mine = message.authorId === user.id;
                  const author = getPerson(db, message.authorId);
                  return (
                    <div key={message.id} className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
                      <div className={cn('max-w-[85%] sm:max-w-[75%]', mine ? 'text-right' : 'text-left')}>
                        {!mine && (
                          <p className="mb-1 text-[10px] font-semibold text-muted">{author.name}</p>
                        )}
                        <div
                          className={cn(
                            'rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm',
                            mine
                              ? 'rounded-br-md bg-navy text-white'
                              : 'rounded-bl-md border border-line bg-white text-ink',
                          )}
                        >
                          <p className="whitespace-pre-line">{message.body}</p>
                        </div>
                        <p className="mt-1 text-[9.5px] text-muted">{formatRelative(message.date)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSend} className="border-t border-line bg-white p-3">
                <div className="flex items-end gap-2">
                  <textarea
                    value={body}
                    onChange={(event) => setBody(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        submitMessage();
                      }
                    }}
                    rows={2}
                    placeholder="Escribe un mensaje…"
                    aria-label="Mensaje"
                    className={textareaStyles}
                  />
                  <Button type="submit" size="icon" disabled={!body.trim()} aria-label="Enviar mensaje">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                <p className="mt-1 text-[10px] text-muted">Enter envía · Shift + Enter agrega una línea.</p>
              </form>
            </>
          ) : (
            <EmptyState
              icon={MessageSquare}
              title="Elige una conversación"
              description="Selecciona un hilo de la lista o inicia uno nuevo."
              className="my-auto"
            />
          )}
        </Card>
      </div>

      <Modal
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        title="Nuevo mensaje"
        description="El mensaje queda registrado en la intranet y notifica al destinatario."
        footer={
          <>
            <Button variant="secondary" onClick={() => setComposeOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="compose-form" disabled={!recipient || !subject.trim()}>
              <Send className="h-4 w-4" /> Enviar
            </Button>
          </>
        }
      >
        <form id="compose-form" onSubmit={handleCreate} className="space-y-4">
          <Field label="Destinatario" htmlFor="compose-to">
            <select
              id="compose-to"
              value={recipient}
              onChange={(event) => setRecipient(event.target.value)}
              className={selectStyles}
              required
            >
              {contacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name} · {contact.subtitle}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Asunto" htmlFor="compose-subject">
            <input
              id="compose-subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className={inputStyles}
              placeholder="Consulta sobre…"
              required
              maxLength={80}
            />
          </Field>
          <Field label="Mensaje" htmlFor="compose-body" hint="Puedes dejarlo vacío y escribir después.">
            <textarea
              id="compose-body"
              value={firstMessage}
              onChange={(event) => setFirstMessage(event.target.value)}
              rows={4}
              className={textareaStyles}
              placeholder="Escribe tu mensaje…"
            />
          </Field>
        </form>
      </Modal>
    </>
  );
}