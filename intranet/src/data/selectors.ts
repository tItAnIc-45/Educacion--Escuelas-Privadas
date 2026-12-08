import type {
  Announcement,
  AttendanceState,
  Course,
  DB,
  DemoUser,
  Invoice,
  Student,
  Teacher,
  Thread,
} from '@/types';
import { TODAY_ISO } from '@/lib/format';
import { weightedAverage } from '@/lib/grades';

/* ----------------------------- Entidades ----------------------------- */

export function getSection(db: DB, id: string) {
  return db.sections.find((section) => section.id === id) ?? null;
}

export function getCourse(db: DB, id: string) {
  return db.courses.find((course) => course.id === id) ?? null;
}

export function getTeacher(db: DB, id: string) {
  return db.teachers.find((teacher) => teacher.id === id) ?? null;
}

export function getStudent(db: DB, id: string) {
  return db.students.find((student) => student.id === id) ?? null;
}

export function getGuardian(db: DB, id: string) {
  return db.guardians.find((guardian) => guardian.id === id) ?? null;
}

export function getStudentsBySection(db: DB, sectionId: string): Student[] {
  return db.students
    .filter((student) => student.sectionId === sectionId)
    .sort((a, b) => a.fullName.localeCompare(b.fullName, 'es'));
}

export function getGuardianChildren(db: DB, guardianId: string): Student[] {
  const guardian = getGuardian(db, guardianId);
  if (!guardian) return [];
  return guardian.studentIds
    .map((studentId) => getStudent(db, studentId))
    .filter((student): student is Student => student !== null);
}

/* ---------------------------- Rendimiento ---------------------------- */

export interface CourseAverageRow {
  course: Course;
  teacher: Teacher;
  average: number | null;
  assessmentCount: number;
  gradedCount: number;
}

export function getCourseAverages(db: DB, studentId: string): CourseAverageRow[] {
  const student = getStudent(db, studentId);
  if (!student) return [];

  const rows: CourseAverageRow[] = [];
  for (const teaching of db.teachings.filter((item) => item.sectionId === student.sectionId)) {
    const course = getCourse(db, teaching.courseId);
    const teacher = getTeacher(db, teaching.teacherId);
    if (!course || !teacher) continue;

    const assessments = db.assessments.filter((assessment) => assessment.teachingId === teaching.id);
    const entries = assessments.flatMap((assessment) =>
      db.grades
        .filter((grade) => grade.assessmentId === assessment.id && grade.studentId === studentId)
        .map((grade) => ({ score: grade.score, weight: assessment.weight })),
    );

    rows.push({
      course,
      teacher,
      average: weightedAverage(entries),
      assessmentCount: assessments.length,
      gradedCount: entries.length,
    });
  }
  return rows;
}

export function getStudentAverage(db: DB, studentId: string): number | null {
  const values = getCourseAverages(db, studentId)
    .map((row) => row.average)
    .filter((value): value is number => value !== null);
  if (values.length === 0) return null;
  return Math.round((values.reduce((total, value) => total + value, 0) / values.length) * 10) / 10;
}

export interface GradeRow {
  grade: DB['grades'][number];
  course: Course;
  teacher: Teacher;
  assessment: DB['assessments'][number];
}

export function getRecentGrades(db: DB, studentId: string, limit = 4): GradeRow[] {
  const rows: GradeRow[] = [];
  for (const grade of db.grades.filter((entry) => entry.studentId === studentId)) {
    const assessment = db.assessments.find((item) => item.id === grade.assessmentId);
    if (!assessment) continue;
    const teaching = db.teachings.find((item) => item.id === assessment.teachingId);
    if (!teaching) continue;
    const course = getCourse(db, teaching.courseId);
    const teacher = getTeacher(db, teaching.teacherId);
    if (!course || !teacher) continue;
    rows.push({ grade, course, teacher, assessment });
  }
  return rows
    .sort((a, b) => b.assessment.date.localeCompare(a.assessment.date))
    .slice(0, limit);
}

/* ----------------------------- Asistencia ---------------------------- */

export interface AttendanceSummary {
  total: number;
  presente: number;
  tardanza: number;
  faltaJustificada: number;
  faltaInjustificada: number;
  rate: number;
}

function summarizeAttendance(records: DB['attendance']): AttendanceSummary {
  const summary: AttendanceSummary = {
    total: records.length,
    presente: 0,
    tardanza: 0,
    faltaJustificada: 0,
    faltaInjustificada: 0,
    rate: 100,
  };
  for (const record of records) {
    if (record.state === 'presente') summary.presente += 1;
    else if (record.state === 'tardanza') summary.tardanza += 1;
    else if (record.state === 'falta_justificada') summary.faltaJustificada += 1;
    else summary.faltaInjustificada += 1;
  }
  const attended = summary.presente + summary.tardanza;
  summary.rate = summary.total === 0 ? 100 : Math.round((attended / summary.total) * 100);
  return summary;
}

export function getStudentAttendance(
  db: DB,
  studentId: string,
  from = '2026-10-05',
  to = TODAY_ISO,
): AttendanceSummary {
  return summarizeAttendance(
    db.attendance.filter(
      (record) => record.studentId === studentId && record.date >= from && record.date <= to,
    ),
  );
}

export function getSectionAttendance(
  db: DB,
  sectionId: string,
  from = '2026-10-05',
  to = TODAY_ISO,
): AttendanceSummary {
  const studentIds = new Set(getStudentsBySection(db, sectionId).map((student) => student.id));
  return summarizeAttendance(
    db.attendance.filter(
      (record) => studentIds.has(record.studentId) && record.date >= from && record.date <= to,
    ),
  );
}

export function getRecentAbsences(db: DB, studentId: string, limit = 4) {
  return db.attendance
    .filter(
      (record) =>
        record.studentId === studentId &&
        (record.state === 'falta_injustificada' || record.state === 'falta_justificada'),
    )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
    .map((record) => ({
      ...record,
      state: record.state as AttendanceState,
      justification: db.justifications.find(
        (item) => item.studentId === studentId && record.date >= item.from && record.date <= item.to,
      ),
    }));
}

/* ------------------------------- Pagos ------------------------------- */

export function getStudentInvoices(db: DB, studentId: string): Invoice[] {
  return db.invoices
    .filter((invoice) => invoice.studentId === studentId)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function getStudentBalance(db: DB, studentId: string) {
  const invoices = getStudentInvoices(db, studentId);
  const pendingInvoices = invoices.filter((invoice) => invoice.status !== 'pagado');
  return {
    billed: invoices.reduce((total, invoice) => total + invoice.amount, 0),
    paid: invoices
      .filter((invoice) => invoice.status === 'pagado')
      .reduce((total, invoice) => total + invoice.amount, 0),
    pending: pendingInvoices.reduce((total, invoice) => total + invoice.amount, 0),
    overdue: invoices
      .filter((invoice) => invoice.status === 'vencido')
      .reduce((total, invoice) => total + invoice.amount, 0),
    pendingInvoices,
    invoices,
  };
}

export function getGuardianBalance(db: DB, guardianId: string) {
  const children = getGuardianChildren(db, guardianId);
  return children.reduce(
    (summary, child) => {
      const balance = getStudentBalance(db, child.id);
      return {
        pending: summary.pending + balance.pending,
        overdue: summary.overdue + balance.overdue,
      };
    },
    { pending: 0, overdue: 0 },
  );
}

export function getFinanceSummary(db: DB) {
  const billed = db.invoices.reduce((total, invoice) => total + invoice.amount, 0);
  const paid = db.invoices
    .filter((invoice) => invoice.status === 'pagado')
    .reduce((total, invoice) => total + invoice.amount, 0);
  const overdue = db.invoices
    .filter((invoice) => invoice.status === 'vencido')
    .reduce((total, invoice) => total + invoice.amount, 0);
  return {
    billed,
    paid,
    pending: billed - paid,
    overdue,
    collectionRate: billed === 0 ? 0 : Math.round((paid / billed) * 100),
  };
}

export function getOverdueSummary(db: DB) {
  const byStudent = new Map<string, { student: Student; amount: number; count: number }>();
  for (const invoice of db.invoices.filter((item) => item.status === 'vencido')) {
    const student = getStudent(db, invoice.studentId);
    if (!student) continue;
    const current = byStudent.get(student.id) ?? { student, amount: 0, count: 0 };
    current.amount += invoice.amount;
    current.count += 1;
    byStudent.set(student.id, current);
  }
  const rows = [...byStudent.values()].sort((a, b) => b.amount - a.amount);
  return {
    count: db.invoices.filter((item) => item.status === 'vencido').length,
    amount: rows.reduce((total, row) => total + row.amount, 0),
    rows,
  };
}

/* ------------------------------- Tareas ------------------------------ */

export function getUpcomingTasks(db: DB, studentId: string, limit = 4) {
  const student = getStudent(db, studentId);
  if (!student) return [];

  const submitted = new Set(
    db.submissions
      .filter((submission) => submission.studentId === studentId)
      .map((submission) => submission.courseTaskId),
  );

  const rows: Array<{
    task: DB['courseTasks'][number];
    course: Course;
    teacher: Teacher | null;
  }> = [];

  for (const task of db.courseTasks) {
    if (task.dueDate < TODAY_ISO || submitted.has(task.id)) continue;
    const teaching = db.teachings.find((item) => item.id === task.teachingId);
    if (!teaching || teaching.sectionId !== student.sectionId) continue;
    const course = getCourse(db, teaching.courseId);
    if (!course) continue;
    rows.push({ task, course, teacher: getTeacher(db, teaching.teacherId) });
  }

  return rows
    .sort((a, b) => a.task.dueDate.localeCompare(b.task.dueDate))
    .slice(0, limit);
}

/* -------------------------- Docente / sección ------------------------ */

export function getPendingSubmissions(db: DB, teacherId: string) {
  const taskIds = new Set(
    db.courseTasks
      .filter((task) =>
        db.teachings.some(
          (teaching) => teaching.id === task.teachingId && teaching.teacherId === teacherId,
        ),
      )
      .map((task) => task.id),
  );

  const rows: Array<{
    submission: DB['submissions'][number];
    task: DB['courseTasks'][number];
    student: Student;
    course: Course;
  }> = [];

  for (const submission of db.submissions) {
    if (!taskIds.has(submission.courseTaskId) || submission.status !== 'entregado') continue;
    const task = db.courseTasks.find((item) => item.id === submission.courseTaskId);
    const student = getStudent(db, submission.studentId);
    if (!task || !student) continue;
    const teaching = db.teachings.find((item) => item.id === task.teachingId);
    const course = teaching ? getCourse(db, teaching.courseId) : null;
    if (!course) continue;
    rows.push({ submission, task, student, course });
  }

  return rows.sort((a, b) =>
    (b.submission.submittedAt ?? '').localeCompare(a.submission.submittedAt ?? ''),
  );
}

export function getTeacherOverview(db: DB, teacherId: string) {
  const teachings = db.teachings.filter((teaching) => teaching.teacherId === teacherId);
  const sectionIds = [...new Set(teachings.map((teaching) => teaching.sectionId))];
  const sections = sectionIds
    .map((id) => getSection(db, id))
    .filter((section): section is NonNullable<typeof section> => section !== null);
  const students = db.students.filter((student) => sectionIds.includes(student.sectionId));
  const tutoredSection = db.sections.find((section) => section.tutorId === teacherId) ?? null;
  return {
    teachings,
    sections,
    students,
    pendingSubmissions: getPendingSubmissions(db, teacherId),
    tutoredSection,
  };
}

export function getSectionStats(db: DB, sectionId: string) {
  const students = getStudentsBySection(db, sectionId);
  const averages = students
    .map((student) => getStudentAverage(db, student.id))
    .filter((value): value is number => value !== null);
  const attendance = getSectionAttendance(db, sectionId);
  return {
    studentCount: students.length,
    average:
      averages.length === 0
        ? null
        : Math.round((averages.reduce((total, value) => total + value, 0) / averages.length) * 10) / 10,
    attendanceRate: attendance.rate,
  };
}

/* ------------------------------- Horario ----------------------------- */

export function getSectionSchedule(db: DB, sectionId: string, day: number) {
  const rows: Array<{
    slot: DB['scheduleSlots'][number];
    course: Course;
    teacher: Teacher;
  }> = [];

  for (const slot of db.scheduleSlots.filter((item) => item.sectionId === sectionId && item.day === day)) {
    const course = getCourse(db, slot.courseId);
    const teacher = getTeacher(db, slot.teacherId);
    if (!course || !teacher) continue;
    rows.push({ slot, course, teacher });
  }
  return rows.sort((a, b) => a.slot.start.localeCompare(b.slot.start));
}

export function getTeacherSchedule(db: DB, teacherId: string, day: number) {
  const rows: Array<{
    slot: DB['scheduleSlots'][number];
    course: Course;
    section: NonNullable<ReturnType<typeof getSection>>;
  }> = [];

  for (const slot of db.scheduleSlots.filter((item) => item.teacherId === teacherId && item.day === day)) {
    const course = getCourse(db, slot.courseId);
    const section = getSection(db, slot.sectionId);
    if (!course || !section) continue;
    rows.push({ slot, course, section });
  }
  return rows.sort((a, b) => a.slot.start.localeCompare(b.slot.start));
}

/* ---------------------------- Comunicación --------------------------- */

export function getAnnouncementsForUser(db: DB, user: DemoUser): Announcement[] {
  const sectionIds = new Set<string>();

  if (user.role === 'alumno') {
    const student = getStudent(db, user.profileId);
    if (student) sectionIds.add(student.sectionId);
  }
  if (user.role === 'familia') {
    const guardian = getGuardian(db, user.profileId);
    guardian?.studentIds.forEach((studentId) => {
      const student = getStudent(db, studentId);
      if (student) sectionIds.add(student.sectionId);
    });
  }
  if (user.role === 'docente') {
    db.teachings
      .filter((teaching) => teaching.teacherId === user.profileId)
      .forEach((teaching) => sectionIds.add(teaching.sectionId));
  }

  return db.announcements
    .filter(
      (announcement) =>
        user.role === 'admin' ||
        (announcement.date <= TODAY_ISO &&
          (announcement.scope === 'global' ||
            (announcement.sectionId ? sectionIds.has(announcement.sectionId) : false))),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getUnreadAnnouncementCount(db: DB, user: DemoUser): number {
  return getAnnouncementsForUser(db, user).filter(
    (announcement) =>
      announcement.requiresRead && !announcement.readBy.includes(user.id),
  ).length;
}

export function getAnnouncementAudience(db: DB, announcement: Announcement): number {
  if (announcement.scope === 'global') return db.students.length;
  return db.students.filter((student) => student.sectionId === announcement.sectionId).length;
}

export function getUserNotifications(db: DB, userId: string) {
  return db.notifications
    .filter((notification) => notification.userId === userId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getUnreadNotificationCount(db: DB, userId: string): number {
  return db.notifications.filter(
    (notification) => notification.userId === userId && !notification.read,
  ).length;
}

export function getUnreadThreadsCount(db: DB, userId: string): number {
  return db.threads.filter(
    (thread) =>
      thread.participantIds.includes(userId) &&
      thread.messages.some(
        (message) => message.authorId !== userId && !message.readBy.includes(userId),
      ),
  ).length;
}

export function getUserThreads(db: DB, userId: string): Thread[] {
  return db.threads
    .filter((thread) => thread.participantIds.includes(userId))
    .sort((a, b) => {
      const lastA = a.messages[a.messages.length - 1]?.date ?? '';
      const lastB = b.messages[b.messages.length - 1]?.date ?? '';
      return lastB.localeCompare(lastA);
    });
}

export function getUpcomingMeetings(db: DB, guardianId: string) {
  return db.meetings
    .filter((meeting) => meeting.guardianId === guardianId && meeting.date >= TODAY_ISO)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
}

export function getStudentIncidents(db: DB, studentId: string) {
  return db.incidents
    .filter((incident) => incident.studentId === studentId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPendingSlipsForGuardian(db: DB, guardianId: string) {
  const childIds = new Set(getGuardianChildren(db, guardianId).map((child) => child.id));
  return db.permissionSlips.filter(
    (slip) => childIds.has(slip.studentId) && slip.status === 'pendiente',
  );
}

export function getGuardianDocumentRequests(db: DB, guardianId: string) {
  return db.documentRequests
    .filter((request) => request.guardianId === guardianId)
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
}

/* --------------------------- Fase 2 · consultas --------------------------- */

export function getAssessmentsForTeaching(db: DB, teachingId: string) {
  return db.assessments
    .filter((assessment) => assessment.teachingId === teachingId)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export interface StudentTaskRow {
  task: DB['courseTasks'][number];
  course: Course;
  teacher: Teacher | null;
  submission: DB['submissions'][number] | null;
}

export function getStudentTaskRows(db: DB, studentId: string): StudentTaskRow[] {
  const student = getStudent(db, studentId);
  if (!student) return [];

  const rows: StudentTaskRow[] = [];
  for (const task of db.courseTasks) {
    const teaching = db.teachings.find((item) => item.id === task.teachingId);
    if (!teaching || teaching.sectionId !== student.sectionId) continue;
    const course = getCourse(db, teaching.courseId);
    if (!course) continue;
    rows.push({
      task,
      course,
      teacher: getTeacher(db, teaching.teacherId),
      submission:
        db.submissions.find(
          (item) => item.courseTaskId === task.id && item.studentId === studentId,
        ) ?? null,
    });
  }

  return rows.sort((a, b) => a.task.dueDate.localeCompare(b.task.dueDate));
}

export interface StudentMaterialRow {
  material: DB['materials'][number];
  course: Course;
  teacher: Teacher | null;
  sectionId: string;
}

export function getStudentMaterials(db: DB, studentId: string): StudentMaterialRow[] {
  const student = getStudent(db, studentId);
  if (!student) return [];

  const rows: StudentMaterialRow[] = [];
  for (const teaching of db.teachings.filter((item) => item.sectionId === student.sectionId)) {
    const course = getCourse(db, teaching.courseId);
    if (!course) continue;
    for (const material of db.materials.filter((item) => item.teachingId === teaching.id)) {
      rows.push({
        material,
        course,
        teacher: getTeacher(db, teaching.teacherId),
        sectionId: student.sectionId,
      });
    }
  }

  return rows.sort((a, b) => b.material.publishedAt.localeCompare(a.material.publishedAt));
}

export interface UpcomingAssessmentRow {
  assessment: DB['assessments'][number];
  course: Course;
  teacher: Teacher | null;
}

export function getUpcomingAssessments(
  db: DB,
  sectionId: string,
  from = TODAY_ISO,
): UpcomingAssessmentRow[] {
  const rows: UpcomingAssessmentRow[] = [];
  for (const assessment of db.assessments) {
    if (assessment.date < from) continue;
    const teaching = db.teachings.find((item) => item.id === assessment.teachingId);
    if (!teaching || teaching.sectionId !== sectionId) continue;
    const course = getCourse(db, teaching.courseId);
    if (!course) continue;
    rows.push({ assessment, course, teacher: getTeacher(db, teaching.teacherId) });
  }
  return rows.sort((a, b) => a.assessment.date.localeCompare(b.assessment.date));
}

export interface TeacherIncidentRow {
  incident: DB['incidents'][number];
  student: Student;
  teacher: Teacher | null;
}

export function getTeacherIncidents(db: DB, teacherId: string): TeacherIncidentRow[] {
  const sectionIds = new Set(
    db.teachings.filter((teaching) => teaching.teacherId === teacherId).map((item) => item.sectionId),
  );
  const studentIds = new Set(
    db.students.filter((student) => sectionIds.has(student.sectionId)).map((student) => student.id),
  );

  const rows: TeacherIncidentRow[] = [];
  for (const incident of db.incidents) {
    if (!studentIds.has(incident.studentId)) continue;
    const student = getStudent(db, incident.studentId);
    if (!student) continue;
    rows.push({ incident, student, teacher: getTeacher(db, incident.teacherId) });
  }
  return rows.sort((a, b) => b.incident.date.localeCompare(a.incident.date));
}

export function getTeacherMeetings(db: DB, teacherId: string) {
  return db.meetings
    .filter((meeting) => meeting.teacherId === teacherId)
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
}

export function getGuardianJustifications(db: DB, guardianId: string) {
  return db.justifications
    .filter((justification) => justification.guardianId === guardianId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((justification) => ({
      justification,
      student: getStudent(db, justification.studentId),
    }));
}

export function getSectionAnnouncements(db: DB, sectionIds: string[]) {
  const ids = new Set(sectionIds);
  return db.announcements
    .filter(
      (announcement) =>
        announcement.scope === 'global' ||
        (announcement.sectionId ? ids.has(announcement.sectionId) : false),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}

/* --------------------------- Fase 3 · gestión ---------------------------- */

export function getTermGradeCoverage(db: DB, termId: string) {
  const assessments = db.assessments.filter((assessment) => assessment.termId === termId);
  let expected = 0;
  for (const assessment of assessments) {
    const teaching = db.teachings.find((item) => item.id === assessment.teachingId);
    if (!teaching) continue;
    expected += db.students.filter((student) => student.sectionId === teaching.sectionId).length;
  }
  const assessmentIds = new Set(assessments.map((assessment) => assessment.id));
  const registered = db.grades.filter((grade) => assessmentIds.has(grade.assessmentId)).length;
  return {
    assessments: assessments.length,
    expected,
    registered,
    missing: Math.max(0, expected - registered),
    coverage: expected === 0 ? 100 : Math.round((registered / expected) * 100),
  };
}

export interface ScheduleConflict {
  kind: 'docente' | 'seccion' | 'aula';
  day: number;
  start: string;
  end: string;
  label: string;
  slotIds: string[];
}

function overlaps(a: { start: string; end: string }, b: { start: string; end: string }) {
  return a.start < b.end && b.start < a.end;
}

export function getScheduleConflicts(db: DB): ScheduleConflict[] {
  const conflicts: ScheduleConflict[] = [];
  const slots = [...db.scheduleSlots].sort((a, b) =>
    `${a.day}${a.start}`.localeCompare(`${b.day}${b.start}`),
  );

  for (let i = 0; i < slots.length; i += 1) {
    for (let j = i + 1; j < slots.length; j += 1) {
      const a = slots[i];
      const b = slots[j];
      if (a.day !== b.day || !overlaps(a, b)) continue;

      if (a.teacherId === b.teacherId) {
        const teacher = getTeacher(db, a.teacherId);
        conflicts.push({
          kind: 'docente',
          day: a.day,
          start: a.start,
          end: a.end,
          label: `${teacher?.name ?? a.teacherId} tiene dos clases en el mismo bloque`,
          slotIds: [a.id, b.id],
        });
      }
      if (a.sectionId === b.sectionId) {
        const section = getSection(db, a.sectionId);
        conflicts.push({
          kind: 'seccion',
          day: a.day,
          start: a.start,
          end: a.end,
          label: `${section?.name ?? a.sectionId} tiene dos cursos en el mismo bloque`,
          slotIds: [a.id, b.id],
        });
      }
      if (a.room && a.room === b.room) {
        conflicts.push({
          kind: 'aula',
          day: a.day,
          start: a.start,
          end: a.end,
          label: `El espacio “${a.room}” está asignado dos veces`,
          slotIds: [a.id, b.id],
        });
      }
    }
  }
  return conflicts;
}