import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  AdmissionRequest,
  AdmissionStatus,
  Announcement,
  AttendanceState,
  CourseTask,
  DB,
  Guardian,
  Incident,
  Justification,
  Material,
  Meeting,
  Notification,
  NotificationType,
  PaymentMethod,
  ScheduleSlot,
  SubmissionStatus,
} from '@/types';
import { DEMO_USERS } from '@/data/demoUsers';
import { getMessagesHref } from '@/lib/people';
import { nowIso, TODAY_ISO } from '@/lib/format';
import { createSeedData } from '@/data/seed';

let sequence = 0;
function newId(prefix: string): string {
  sequence += 1;
  return `${prefix}-${Date.now().toString(36)}-${sequence.toString(36)}`;
}

function demoUserForProfile(profileId: string) {
  return DEMO_USERS.find((user) => user.profileId === profileId) ?? null;
}

function pushNotification(
  list: Notification[],
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
  href: string,
): Notification[] {
  return [
    { id: newId('ntf'), userId, type, title, body, date: nowIso(), read: false, href },
    ...list,
  ];
}

function clampScore(score: number): number {
  return Math.max(0, Math.min(20, Math.round(score * 10) / 10));
}

export interface AttendanceUpdate {
  studentId: string;
  date: string;
  state: AttendanceState;
  note?: string;
}

export interface AnnouncementInput {
  title: string;
  excerpt: string;
  body: string;
  scope: Announcement['scope'];
  sectionId?: string;
  requiresRead: boolean;
  date: string;
  author: string;
}

function announcementHref(role: string): string {
  if (role === 'docente') return '/docente';
  if (role === 'alumno') return '/alumno/anuncios';
  if (role === 'familia') return '/familia/comunicados';
  return '/admin/comunicados';
}

function termResultHref(role: string): string {
  if (role === 'docente') return '/docente/libreta';
  if (role === 'alumno') return '/alumno/notas';
  if (role === 'familia') return '/familia/notas';
  return '/admin/anio-escolar';
}

function demoUserIdsForSection(db: DB, sectionId: string): string[] {
  const ids = new Set<string>();
  const section = db.sections.find((item) => item.id === sectionId);
  if (!section) return [];

  const add = (profileId: string) => {
    const user = demoUserForProfile(profileId);
    if (user) ids.add(user.id);
  };

  add(section.tutorId);
  for (const student of db.students.filter((item) => item.sectionId === sectionId)) {
    add(student.id);
    student.guardianIds.forEach(add);
  }
  for (const teaching of db.teachings.filter((item) => item.sectionId === sectionId)) {
    add(teaching.teacherId);
  }
  return [...ids];
}

function overlaps(a: { start: string; end: string }, b: { start: string; end: string }) {
  return a.start < b.end && b.start < a.end;
}

interface DataActions {
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  resetDemoData: () => void;

  saveAttendance: (update: AttendanceUpdate) => void;
  saveAttendanceBulk: (updates: AttendanceUpdate[]) => void;
  setGrade: (assessmentId: string, studentId: string, score: number | null, feedback?: string) => void;
  reviewSubmission: (submissionId: string, score: number, feedback: string) => void;
  submitTask: (taskId: string, studentId: string, fileName: string) => void;
  createTask: (task: Omit<CourseTask, 'id' | 'publishedAt'>) => void;
  addMaterial: (material: Omit<Material, 'id' | 'publishedAt'>) => void;
  addIncident: (incident: Omit<Incident, 'id'>) => void;

  sendMessage: (threadId: string, authorId: string, authorName: string, body: string) => void;
  createThread: (
    subject: string,
    participantIds: string[],
    author: { id: string; name: string },
    body: string,
  ) => string;
  markThreadRead: (threadId: string, userId: string) => void;

  createMeeting: (meeting: Omit<Meeting, 'id' | 'status'>) => void;
  setMeetingStatus: (id: string, status: Meeting['status']) => void;

  addJustification: (justification: Omit<Justification, 'id' | 'status' | 'createdAt'>) => void;
  signPermissionSlip: (id: string, guardianName: string) => void;
  requestDocument: (guardianId: string, studentId: string, type: string) => void;

  payInvoice: (invoiceId: string, method?: PaymentMethod) => void;
  attachReceipt: (invoiceId: string, fileName: string) => void;
  confirmAnnouncement: (announcementId: string, userId: string) => void;
  updateGuardian: (guardianId: string, patch: Partial<Guardian>) => void;

  addAdmissionRequest: (
    request: Omit<AdmissionRequest, 'id' | 'status' | 'requestedAt'>,
  ) => void;
  updateAdmissionStatus: (id: string, status: AdmissionStatus) => void;
  setCurrentTerm: (termId: string) => void;
  closeTerm: (termId: string) => void;
  reopenTerm: (termId: string) => void;
  createAnnouncement: (input: AnnouncementInput) => string;
  sendPaymentReminders: () => number;
  addTeachingAssignment: (
    teacherId: string,
    courseId: string,
    sectionId: string,
  ) => { ok: boolean; error?: string };
  addScheduleSlot: (
    slot: Omit<ScheduleSlot, 'id'>,
  ) => { ok: boolean; error?: string };
  removeScheduleSlot: (id: string) => void;
}

export type DataStore = DB & DataActions;

function upsertAttendance(db: DB, updates: AttendanceUpdate[]): DB['attendance'] {
  const next = [...db.attendance];
  for (const update of updates) {
    const index = next.findIndex(
      (record) => record.studentId === update.studentId && record.date === update.date,
    );
    if (index >= 0) {
      next[index] = { ...next[index], state: update.state, note: update.note };
    } else {
      next.push({
        id: `att-${update.studentId}-${update.date}`,
        studentId: update.studentId,
        date: update.date,
        state: update.state,
        note: update.note,
      });
    }
  }
  return next;
}

export const useDataStore = create<DataStore>()(
  persist(
    (set, get) => ({
      ...createSeedData(),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.id === id ? { ...notification, read: true } : notification,
          ),
        })),
      markAllNotificationsRead: (userId) =>
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.userId === userId ? { ...notification, read: true } : notification,
          ),
        })),
      resetDemoData: () => set(createSeedData()),

      saveAttendance: (update) => get().saveAttendanceBulk([update]),
      saveAttendanceBulk: (updates) =>
        set((state) => ({ attendance: upsertAttendance(state, updates) })),

      setGrade: (assessmentId, studentId, score, feedback) =>
        set((state) => {
          const existing = state.grades.find(
            (entry) => entry.assessmentId === assessmentId && entry.studentId === studentId,
          );

          if (score === null) {
            return {
              grades: state.grades.filter(
                (entry) => !(entry.assessmentId === assessmentId && entry.studentId === studentId),
              ),
            };
          }

          const normalized = clampScore(score);
          const grades = existing
            ? state.grades.map((entry) =>
                entry === existing
                  ? { ...entry, score: normalized, ...(feedback !== undefined ? { feedback } : {}) }
                  : entry,
              )
            : [
                ...state.grades,
                {
                  id: `gr-${assessmentId}-${studentId}`,
                  assessmentId,
                  studentId,
                  score: normalized,
                  ...(feedback ? { feedback } : {}),
                },
              ];

          const assessment = state.assessments.find((item) => item.id === assessmentId);
          const teaching = assessment
            ? state.teachings.find((item) => item.id === assessment.teachingId)
            : null;
          const course = teaching
            ? state.courses.find((item) => item.id === teaching.courseId)
            : null;
          const student = state.students.find((item) => item.id === studentId);

          let notifications = state.notifications;
          if (assessment && course && student) {
            const studentUser = demoUserForProfile(student.id);
            if (studentUser) {
              notifications = pushNotification(
                notifications,
                studentUser.id,
                'nota',
                `Nueva nota en ${course.name}`,
                `Obtuviste ${normalized}/20 en ${assessment.title}.`,
                '/alumno/notas',
              );
            }
            for (const guardianId of student.guardianIds) {
              const guardianUser = demoUserForProfile(guardianId);
              if (guardianUser) {
                notifications = pushNotification(
                  notifications,
                  guardianUser.id,
                  'nota',
                  `Nueva nota de ${student.firstName} en ${course.name}`,
                  `${student.firstName} obtuvo ${normalized}/20 en ${assessment.title}.`,
                  '/familia/notas',
                );
              }
            }
          }

          return { grades, notifications };
        }),

      reviewSubmission: (submissionId, score, feedback) =>
        set((state) => {
          const submission = state.submissions.find((item) => item.id === submissionId);
          if (!submission) return state;

          const normalized = clampScore(score);
          const task = state.courseTasks.find((item) => item.id === submission.courseTaskId);
          const teaching = task
            ? state.teachings.find((item) => item.id === task.teachingId)
            : null;
          const course = teaching
            ? state.courses.find((item) => item.id === teaching.courseId)
            : null;
          const student = state.students.find((item) => item.id === submission.studentId);

          let notifications = state.notifications;
          if (task && course && student) {
            const studentUser = demoUserForProfile(student.id);
            if (studentUser) {
              notifications = pushNotification(
                notifications,
                studentUser.id,
                'tarea',
                `Entrega calificada · ${course.name}`,
                `${task.title}: ${normalized}/20. ${feedback}`.trim(),
                '/alumno/agenda',
              );
            }
            for (const guardianId of student.guardianIds) {
              const guardianUser = demoUserForProfile(guardianId);
              if (guardianUser) {
                notifications = pushNotification(
                  notifications,
                  guardianUser.id,
                  'tarea',
                  `Entrega calificada de ${student.firstName}`,
                  `${course.name} · ${task.title}: ${normalized}/20.`,
                  '/familia/tareas',
                );
              }
            }
          }

          return {
            submissions: state.submissions.map((item) =>
              item.id === submissionId
                ? { ...item, status: 'calificado' as SubmissionStatus, score: normalized, feedback }
                : item,
            ),
            notifications,
          };
        }),

      submitTask: (taskId, studentId, fileName) =>
        set((state) => {
          const task = state.courseTasks.find((item) => item.id === taskId);
          if (!task) return state;
          const teaching = state.teachings.find((item) => item.id === task.teachingId);
          const course = teaching
            ? state.courses.find((item) => item.id === teaching.courseId)
            : null;
          const student = state.students.find((item) => item.id === studentId);
          const late = task.dueDate < TODAY_ISO;
          const status: SubmissionStatus = late ? 'atrasado' : 'entregado';

          const existing = state.submissions.find(
            (item) => item.courseTaskId === taskId && item.studentId === studentId,
          );
          const submissions = existing
            ? state.submissions.map((item) =>
                item === existing
                  ? { ...item, fileName, status, submittedAt: nowIso(), score: undefined, feedback: undefined }
                  : item,
              )
            : [
                ...state.submissions,
                {
                  id: `sb-${taskId}-${studentId}`,
                  courseTaskId: taskId,
                  studentId,
                  fileName,
                  status,
                  submittedAt: nowIso(),
                },
              ];

          let notifications = state.notifications;
          if (teaching && course && student) {
            const teacherUser = demoUserForProfile(teaching.teacherId);
            if (teacherUser) {
              notifications = pushNotification(
                notifications,
                teacherUser.id,
                'tarea',
                `Nueva entrega de ${student.fullName}`,
                `${course.name} · ${task.title}${late ? ' (fuera de plazo)' : ''}.`,
                '/docente/tareas',
              );
            }
          }

          return { submissions, notifications };
        }),

      createTask: (task) =>
        set((state) => {
          const id = newId('ct');
          const courseTasks = [...state.courseTasks, { ...task, id, publishedAt: TODAY_ISO }];
          const teaching = state.teachings.find((item) => item.id === task.teachingId);
          let notifications = state.notifications;
          if (teaching) {
            for (const student of state.students) {
              if (student.sectionId !== teaching.sectionId) continue;
              const studentUser = demoUserForProfile(student.id);
              if (!studentUser) continue;
              const course = state.courses.find((item) => item.id === teaching.courseId);
              notifications = pushNotification(
                notifications,
                studentUser.id,
                'tarea',
                `Nueva tarea en ${course?.name ?? 'tu curso'}`,
                `${task.title} · vence el ${task.dueDate}.`,
                '/alumno/agenda',
              );
            }
          }
          return { courseTasks, notifications };
        }),

      addMaterial: (material) =>
        set((state) => {
          const id = newId('mat');
          const materials = [...state.materials, { ...material, id, publishedAt: TODAY_ISO }];
          const teaching = state.teachings.find((item) => item.id === material.teachingId);
          let notifications = state.notifications;
          if (teaching) {
            for (const student of state.students) {
              if (student.sectionId !== teaching.sectionId) continue;
              const studentUser = demoUserForProfile(student.id);
              if (!studentUser) continue;
              const course = state.courses.find((item) => item.id === teaching.courseId);
              notifications = pushNotification(
                notifications,
                studentUser.id,
                'tarea',
                `Nuevo material en ${course?.name ?? 'tu curso'}`,
                material.title,
                '/alumno/cursos',
              );
            }
          }
          return { materials, notifications };
        }),

      addIncident: (incident) =>
        set((state) => {
          const incidents = [...state.incidents, { ...incident, id: newId('inc') }];
          const student = state.students.find((item) => item.id === incident.studentId);
          let notifications = state.notifications;
          if (student) {
            for (const guardianId of student.guardianIds) {
              const guardianUser = demoUserForProfile(guardianId);
              if (!guardianUser) continue;
              notifications = pushNotification(
                notifications,
                guardianUser.id,
                'conducta',
                incident.kind === 'merito' ? 'Mérito registrado' : 'Llamado de atención registrado',
                `${student.firstName}: ${incident.title}`,
                '/familia/tareas',
              );
            }
          }
          return { incidents, notifications };
        }),

      sendMessage: (threadId, authorId, authorName, body) =>
        set((state) => {
          const thread = state.threads.find((item) => item.id === threadId);
          if (!thread || !body.trim()) return state;

          const message = {
            id: newId('msg'),
            authorId,
            authorName,
            body: body.trim(),
            date: nowIso(),
            readBy: [authorId],
          };
          const threads = state.threads.map((item) =>
            item.id === threadId ? { ...item, messages: [...item.messages, message] } : item,
          );

          let notifications = state.notifications;
          for (const participantId of thread.participantIds) {
            if (participantId === authorId) continue;
            const user = DEMO_USERS.find((item) => item.id === participantId);
            if (!user) continue;
            notifications = pushNotification(
              notifications,
              user.id,
              'mensaje',
              `Nuevo mensaje de ${authorName}`,
              `“${message.body.slice(0, 90)}${message.body.length > 90 ? '…' : ''}”`,
              getMessagesHref(user.role),
            );
          }

          return { threads, notifications };
        }),

      createThread: (subject, participantIds, author, body) => {
        const threadId = newId('th');
        set((state) => {
          const participants = [...new Set([author.id, ...participantIds])];
          const thread = {
            id: threadId,
            subject,
            participantIds: participants,
            messages: body.trim()
              ? [
                  {
                    id: newId('msg'),
                    authorId: author.id,
                    authorName: author.name,
                    body: body.trim(),
                    date: nowIso(),
                    readBy: [author.id],
                  },
                ]
              : [],
          };

          let notifications = state.notifications;
          for (const participantId of participants) {
            if (participantId === author.id) continue;
            const user = DEMO_USERS.find((item) => item.id === participantId);
            if (!user) continue;
            notifications = pushNotification(
              notifications,
              user.id,
              'mensaje',
              `Nuevo mensaje de ${author.name}`,
              subject,
              getMessagesHref(user.role),
            );
          }

          return { threads: [thread, ...state.threads], notifications };
        });
        return threadId;
      },

      markThreadRead: (threadId, userId) =>
        set((state) => ({
          threads: state.threads.map((thread) =>
            thread.id === threadId
              ? {
                  ...thread,
                  messages: thread.messages.map((message) =>
                    message.readBy.includes(userId)
                      ? message
                      : { ...message, readBy: [...message.readBy, userId] },
                  ),
                }
              : thread,
          ),
        })),

      createMeeting: (meeting) =>
        set((state) => {
          const meetings = [
            ...state.meetings,
            { ...meeting, id: newId('mee'), status: 'pendiente' as Meeting['status'] },
          ];
          let notifications = state.notifications;
          const teacherUser = demoUserForProfile(meeting.teacherId);
          const student = state.students.find((item) => item.id === meeting.studentId);
          if (teacherUser) {
            notifications = pushNotification(
              notifications,
              teacherUser.id,
              'cita',
              'Nueva solicitud de reunión',
              `${student?.fullName ?? 'Familia'} · ${meeting.reason}`,
              '/docente/mensajes',
            );
          }
          return { meetings, notifications };
        }),

      setMeetingStatus: (id, status) =>
        set((state) => {
          const meeting = state.meetings.find((item) => item.id === id);
          if (!meeting) return state;
          const meetings = state.meetings.map((item) =>
            item.id === id ? { ...item, status } : item,
          );
          let notifications = state.notifications;
          const guardianUser = demoUserForProfile(meeting.guardianId);
          if (guardianUser) {
            const teacher = state.teachers.find((item) => item.id === meeting.teacherId);
            notifications = pushNotification(
              notifications,
              guardianUser.id,
              'cita',
              status === 'confirmada' ? 'Reunión confirmada' : 'Reunión actualizada',
              `${teacher?.name ?? 'Tutoría'} · ${meeting.date} ${meeting.time}.`,
              '/familia/citas',
            );
          }
          return { meetings, notifications };
        }),

      addJustification: (justification) =>
        set((state) => {
          const justifications = [
            ...state.justifications,
            {
              ...justification,
              id: newId('ju'),
              status: 'enviada' as Justification['status'],
              createdAt: nowIso(),
            },
          ];
          let notifications = state.notifications;
          const student = state.students.find((item) => item.id === justification.studentId);
          const section = student
            ? state.sections.find((item) => item.id === student.sectionId)
            : null;
          const teacherUser = section ? demoUserForProfile(section.tutorId) : null;
          if (teacherUser && student) {
            notifications = pushNotification(
              notifications,
              teacherUser.id,
              'asistencia',
              'Nueva justificación enviada',
              `${student.fullName} · ${justification.from} al ${justification.to}.`,
              '/docente/asistencia',
            );
          }
          return { justifications, notifications };
        }),

      signPermissionSlip: (id, guardianName) =>
        set((state) => ({
          permissionSlips: state.permissionSlips.map((slip) =>
            slip.id === id
              ? { ...slip, status: 'firmado', signedBy: guardianName, signedAt: nowIso() }
              : slip,
          ),
        })),

      requestDocument: (guardianId, studentId, type) =>
        set((state) => ({
          documentRequests: [
            {
              id: newId('doc'),
              guardianId,
              studentId,
              type,
              status: 'en_proceso',
              requestedAt: TODAY_ISO,
            },
            ...state.documentRequests,
          ],
        })),

      payInvoice: (invoiceId, method) =>
        set((state) => ({
          invoices: state.invoices.map((invoice) =>
            invoice.id === invoiceId
              ? {
                  ...invoice,
                  status: 'pagado',
                  paidAt: TODAY_ISO,
                  paymentMethod: method ?? invoice.paymentMethod ?? 'efectivo',
                  receipt: invoice.receipt ?? `boleta-${invoice.number}.pdf`,
                }
              : invoice,
          ),
        })),

      attachReceipt: (invoiceId, fileName) =>
        set((state) => ({
          invoices: state.invoices.map((invoice) =>
            invoice.id === invoiceId ? { ...invoice, receipt: fileName } : invoice,
          ),
        })),

      confirmAnnouncement: (announcementId, userId) =>
        set((state) => ({
          announcements: state.announcements.map((announcement) =>
            announcement.id === announcementId && !announcement.readBy.includes(userId)
              ? { ...announcement, readBy: [...announcement.readBy, userId] }
              : announcement,
          ),
        })),

      updateGuardian: (guardianId, patch) =>
        set((state) => ({
          guardians: state.guardians.map((guardian) =>
            guardian.id === guardianId ? { ...guardian, ...patch } : guardian,
          ),
        })),

      addAdmissionRequest: (request) =>
        set((state) => ({
          admissionRequests: [
            {
              ...request,
              id: newId('adm'),
              status: 'nuevo' as AdmissionStatus,
              requestedAt: TODAY_ISO,
            },
            ...state.admissionRequests,
          ],
        })),

      updateAdmissionStatus: (id, status) =>
        set((state) => ({
          admissionRequests: state.admissionRequests.map((request) =>
            request.id === id ? { ...request, status } : request,
          ),
        })),

      setCurrentTerm: (termId) =>
        set((state) => ({
          schoolYear: { ...state.schoolYear, currentTermId: termId },
        })),

      closeTerm: (termId) =>
        set((state) => {
          const term = state.schoolYear.terms.find((item) => item.id === termId);
          if (!term || term.closed) return state;

          const schoolYear = {
            ...state.schoolYear,
            terms: state.schoolYear.terms.map((item) =>
              item.id === termId ? { ...item, closed: true, closedAt: TODAY_ISO } : item,
            ),
          };

          let notifications = state.notifications;
          for (const user of DEMO_USERS) {
            notifications = pushNotification(
              notifications,
              user.id,
              'sistema',
              `${term.name} cerrado y publicado`,
              `Las libretas del ${term.name} ya están disponibles en la intranet.`,
              termResultHref(user.role),
            );
          }

          return { schoolYear, notifications };
        }),

      reopenTerm: (termId) =>
        set((state) => ({
          schoolYear: {
            ...state.schoolYear,
            terms: state.schoolYear.terms.map((item) =>
              item.id === termId ? { ...item, closed: false, closedAt: undefined } : item,
            ),
          },
        })),

      createAnnouncement: (input) => {
        const id = newId('anu');
        set((state) => {
          const announcement: Announcement = {
            id,
            scope: input.scope,
            sectionId: input.scope === 'seccion' ? input.sectionId : undefined,
            title: input.title,
            excerpt: input.excerpt,
            body: input.body,
            author: input.author,
            date: input.date,
            requiresRead: input.requiresRead,
            readBy: [],
          };

          let notifications = state.notifications;
          if (input.date <= TODAY_ISO) {
            const recipientIds =
              input.scope === 'global'
                ? DEMO_USERS.filter((user) => user.role !== 'admin').map((user) => user.id)
                : demoUserIdsForSection(state, input.sectionId ?? '');
            for (const userId of recipientIds) {
              const user = DEMO_USERS.find((item) => item.id === userId);
              if (!user) continue;
              notifications = pushNotification(
                notifications,
                userId,
                'comunicado',
                input.title,
                input.excerpt,
                announcementHref(user.role),
              );
            }
          }

          return {
            announcements: [announcement, ...state.announcements],
            notifications,
          };
        });
        return id;
      },

      sendPaymentReminders: () => {
        const state = get();
        const families = state.guardians.filter((guardian) =>
          guardian.studentIds.some((studentId) =>
            state.invoices.some(
              (invoice) => invoice.studentId === studentId && invoice.status !== 'pagado',
            ),
          ),
        );
        if (families.length === 0) return 0;

        let notifications = state.notifications;
        for (const family of families) {
          const user = demoUserForProfile(family.id);
          if (!user) continue;
          const pending = state.invoices.filter(
            (invoice) =>
              family.studentIds.includes(invoice.studentId) && invoice.status !== 'pagado',
          );
          const amount = new Intl.NumberFormat('es-PE', {
            style: 'currency',
            currency: 'PEN',
            maximumFractionDigits: 0,
          }).format(pending.reduce((total, invoice) => total + invoice.amount, 0));
          notifications = pushNotification(
            notifications,
            user.id,
            'pago',
            'Recordatorio de pagos pendientes',
            `Tienes ${pending.length} cuota(s) por regularizar por un total de ${amount}.`,
            '/familia/pagos',
          );
        }
        set({ notifications });
        return families.length;
      },

      addTeachingAssignment: (teacherId, courseId, sectionId) => {
        const state = get();
        if (!state.sections.some((item) => item.id === sectionId)) {
          return { ok: false, error: 'Selecciona una sección válida.' };
        }
        if (
          state.teachings.some(
            (teaching) =>
              teaching.sectionId === sectionId && teaching.courseId === courseId,
          )
        ) {
          return { ok: false, error: 'Ese curso ya tiene un docente asignado en la sección.' };
        }
        set({
          teachings: [
            ...state.teachings,
            { id: newId('tg'), teacherId, courseId, sectionId },
          ],
        });
        return { ok: true };
      },

      addScheduleSlot: (slot) => {
        const state = get();
        const teaching = state.teachings.find(
          (item) =>
            item.sectionId === slot.sectionId &&
            item.courseId === slot.courseId &&
            item.teacherId === slot.teacherId,
        );
        if (!teaching) {
          return {
            ok: false,
            error: 'Asigna primero el curso y el docente a esta sección.',
          };
        }

        const sectionClash = state.scheduleSlots.find(
          (item) =>
            item.sectionId === slot.sectionId &&
            item.day === slot.day &&
            overlaps(item, slot),
        );
        if (sectionClash) {
          return {
            ok: false,
            error: 'La sección ya tiene una clase asignada en ese bloque.',
          };
        }

        const teacherClash = state.scheduleSlots.find(
          (item) =>
            item.teacherId === slot.teacherId &&
            item.day === slot.day &&
            overlaps(item, slot),
        );
        if (teacherClash) {
          return {
            ok: false,
            error: 'El docente ya tiene una clase asignada en ese bloque.',
          };
        }

        const roomClash = slot.room
          ? state.scheduleSlots.find(
              (item) =>
                item.room === slot.room && item.day === slot.day && overlaps(item, slot),
            )
          : null;
        if (roomClash) {
          return {
            ok: false,
            error: `El espacio “${slot.room}” ya está ocupado en ese bloque.`,
          };
        }

        set({
          scheduleSlots: [...state.scheduleSlots, { ...slot, id: newId('sl') }],
        });
        return { ok: true };
      },

      removeScheduleSlot: (id) =>
        set((state) => ({
          scheduleSlots: state.scheduleSlots.filter((slot) => slot.id !== id),
        })),
    }),
    {
      name: 'newton-intranet-data-v1',
      version: 5,
      storage: createJSONStorage(() => localStorage),
      // Los cambios de esquema de la demo regeneran los datos base. Las
      // acciones se vuelven a enlazar desde el estado inicial de la tienda.
      migrate: (persistedState, version) => {
        if (version < 4) return createSeedData();
        if (version < 5) {
          const state = persistedState as DataStore;
          const methods: PaymentMethod[] = [
            'transferencia',
            'yape',
            'efectivo',
            'deposito',
            'plin',
            'tarjeta',
          ];
          return {
            ...state,
            invoices: state.invoices.map((invoice, index) =>
              invoice.status === 'pagado' && !invoice.paymentMethod
                ? { ...invoice, paymentMethod: methods[index % methods.length] }
                : invoice,
            ),
          };
        }
        return persistedState as DataStore;
      },
    },
  ),
);