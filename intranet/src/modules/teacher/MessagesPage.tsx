import { useState } from 'react';
import { CalendarCheck, CalendarClock, Check, MessageSquare } from 'lucide-react';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { getTeacherMeetings, getTeacherOverview } from '@/data/selectors';
import { getPerson } from '@/lib/people';
import { formatDate } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Messenger, type Contact } from '@/components/domain/Messenger';

export function MessagesPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const setMeetingStatus = useDataStore((state) => state.setMeetingStatus);
  const [tab, setTab] = useState('conversaciones');

  if (!user) return null;

  const overview = getTeacherOverview(db, user.profileId);
  const meetings = getTeacherMeetings(db, user.profileId);
  const pendingMeetings = meetings.filter((meeting) => meeting.status === 'pendiente').length;

  const contactIds = new Set<string>();
  for (const student of overview.students) {
    contactIds.add(student.id);
    for (const guardianId of student.guardianIds) contactIds.add(guardianId);
  }
  const contacts: Contact[] = [...contactIds]
    .map((id) => ({ id, ...getPerson(db, id) }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));

  return (
    <div>
      <PageHeader
        eyebrow="Docente · Comunicación"
        title="Mensajes y reuniones"
        description="Conversa con estudiantes y familias de tus secciones, y confirma las reuniones solicitadas."
      />

      <Tabs
        className="mb-4"
        items={[
          { value: 'conversaciones', label: 'Conversaciones' },
          { value: 'reuniones', label: 'Reuniones', count: pendingMeetings },
        ]}
        value={tab}
        onChange={setTab}
        ariaLabel="Mensajes o reuniones"
      />

      {tab === 'conversaciones' && <Messenger user={user} contacts={contacts} />}

      {tab === 'reuniones' && (
        <div className="space-y-3">
          {meetings.length === 0 ? (
            <Card>
              <EmptyState
                icon={CalendarClock}
                title="Sin reuniones registradas"
                description="Las solicitudes de las familias aparecerán aquí."
              />
            </Card>
          ) : (
            meetings.map((meeting) => {
              const student = db.students.find((item) => item.id === meeting.studentId);
              const guardian = getPerson(db, meeting.guardianId);
              return (
                <Card key={meeting.id} className="p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold-deep">
                      <CalendarClock className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-navy">{meeting.reason}</p>
                        <Badge
                          tone={
                            meeting.status === 'confirmada'
                              ? 'green'
                              : meeting.status === 'pendiente'
                                ? 'gold'
                                : 'neutral'
                          }
                        >
                          {meeting.status === 'confirmada'
                            ? 'Confirmada'
                            : meeting.status === 'pendiente'
                              ? 'Pendiente'
                              : 'Realizada'}
                        </Badge>
                        <Badge tone="blue">{meeting.mode === 'virtual' ? 'Virtual' : 'Presencial'}</Badge>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {formatDate(meeting.date)} · {meeting.time} · {guardian.name}
                        {student ? ` · ${student.fullName}` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {meeting.status === 'pendiente' && (
                        <Button size="sm" onClick={() => setMeetingStatus(meeting.id, 'confirmada')}>
                          <Check className="h-4 w-4" /> Confirmar
                        </Button>
                      )}
                      {meeting.status === 'confirmada' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setMeetingStatus(meeting.id, 'realizada')}
                        >
                          <CalendarCheck className="h-4 w-4" /> Marcar realizada
                        </Button>
                      )}
                      {meeting.status === 'realizada' && (
                        <Badge tone="green">
                          <Check className="h-3 w-3" /> Atendida
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 border-t border-line/70 pt-2.5">
                    <Avatar name={guardian.name} color={guardian.color} size="xs" />
                    <p className="text-[10.5px] text-muted">
                      Solicitada por {guardian.name} · {guardian.subtitle}
                    </p>
                    <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-muted">
                      <MessageSquare className="h-3 w-3" /> Coordina por mensajería
                    </span>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}