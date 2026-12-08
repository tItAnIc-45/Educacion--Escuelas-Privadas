export type Role = 'docente' | 'alumno' | 'familia' | 'admin';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  initials: string;
  color: string;
  title: string;
  profileId: string;
}

export type SchoolLevel = 'Primaria' | 'Secundaria';

export interface Section {
  id: string;
  name: string;
  level: SchoolLevel;
  grade: string;
  room: string;
  tutorId: string;
}

export interface Course {
  id: string;
  name: string;
  short: string;
  area: string;
  color: string;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  specialty: string;
  initials: string;
  color: string;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  sectionId: string;
  code: string;
  birthDate: string;
  guardianIds: string[];
  color: string;
}

export interface Guardian {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  occupation: string;
  relation: 'madre' | 'padre' | 'apoderado';
  studentIds: string[];
  emergencyName: string;
  emergencyPhone: string;
}

export interface TeachingAssignment {
  id: string;
  teacherId: string;
  courseId: string;
  sectionId: string;
}

export interface Term {
  id: string;
  name: string;
  start: string;
  end: string;
  closed: boolean;
  closedAt?: string;
}

export type AdmissionStatus =
  | 'nuevo'
  | 'documentos'
  | 'entrevista'
  | 'admitido'
  | 'matriculado'
  | 'rechazado';

export interface AdmissionRequest {
  id: string;
  studentName: string;
  birthDate: string;
  level: SchoolLevel;
  grade: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  requestedAt: string;
  status: AdmissionStatus;
  notes?: string;
}

export interface PaymentConcept {
  id: string;
  name: string;
  amount: number;
  level: string;
}

export interface SchoolYear {
  year: number;
  label: string;
  currentTermId: string;
  terms: Term[];
  paymentConcepts: PaymentConcept[];
  nextAdmission: {
    year: number;
    requests: number;
    capacity: number;
    status: string;
  };
}

export type AssessmentType = 'practica' | 'examen' | 'proyecto' | 'tarea';

export interface Assessment {
  id: string;
  teachingId: string;
  title: string;
  type: AssessmentType;
  weight: number;
  date: string;
  termId: string;
}

export interface GradeEntry {
  id: string;
  assessmentId: string;
  studentId: string;
  score: number;
  feedback?: string;
}

export type AttendanceState =
  | 'presente'
  | 'tardanza'
  | 'falta_justificada'
  | 'falta_injustificada';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  state: AttendanceState;
  note?: string;
}

export type JustificationStatus = 'enviada' | 'aprobada' | 'rechazada';

export interface Justification {
  id: string;
  studentId: string;
  guardianId: string;
  from: string;
  to: string;
  reason: string;
  fileName?: string;
  status: JustificationStatus;
  createdAt: string;
}

export type MaterialType = 'pdf' | 'ppt' | 'video' | 'enlace';

export interface Material {
  id: string;
  teachingId: string;
  title: string;
  type: MaterialType;
  url: string;
  week: number;
  publishedAt: string;
}

export interface CourseTask {
  id: string;
  teachingId: string;
  title: string;
  description: string;
  dueDate: string;
  maxScore: number;
  termId: string;
  publishedAt: string;
}

export type SubmissionStatus = 'pendiente' | 'entregado' | 'calificado' | 'atrasado';

export interface Submission {
  id: string;
  courseTaskId: string;
  studentId: string;
  submittedAt?: string;
  fileName?: string;
  status: SubmissionStatus;
  score?: number;
  feedback?: string;
}

export interface Incident {
  id: string;
  studentId: string;
  teacherId: string;
  date: string;
  kind: 'merito' | 'llamado';
  title: string;
  description: string;
  measure?: string;
}

export interface Announcement {
  id: string;
  scope: 'global' | 'seccion';
  sectionId?: string;
  title: string;
  excerpt: string;
  body: string;
  author: string;
  date: string;
  requiresRead: boolean;
  readBy: string[];
}

export interface Message {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  date: string;
  readBy: string[];
}

export interface Thread {
  id: string;
  subject: string;
  participantIds: string[];
  messages: Message[];
}

export interface Meeting {
  id: string;
  guardianId: string;
  teacherId: string;
  studentId: string;
  date: string;
  time: string;
  mode: 'presencial' | 'virtual';
  reason: string;
  status: 'pendiente' | 'confirmada' | 'realizada';
}

export type InvoiceStatus = 'pagado' | 'pendiente' | 'vencido';

export type PaymentMethod =
  | 'efectivo'
  | 'transferencia'
  | 'yape'
  | 'plin'
  | 'tarjeta'
  | 'deposito';

export interface Invoice {
  id: string;
  studentId: string;
  concept: 'Matrícula' | 'Pensión' | 'Taller';
  period: string;
  amount: number;
  dueDate: string;
  status: InvoiceStatus;
  paidAt?: string;
  paymentMethod?: PaymentMethod;
  receipt?: string;
  number: string;
}

export interface PermissionSlip {
  id: string;
  studentId: string;
  title: string;
  description: string;
  destination: string;
  date: string;
  deadline: string;
  status: 'pendiente' | 'firmado';
  signedBy?: string;
  signedAt?: string;
}

export interface DocumentRequest {
  id: string;
  guardianId: string;
  studentId: string;
  type: string;
  status: 'en_proceso' | 'listo' | 'entregado';
  requestedAt: string;
  fileName?: string;
}

export interface ScheduleSlot {
  id: string;
  sectionId: string;
  courseId: string;
  teacherId: string;
  day: number;
  start: string;
  end: string;
  room: string;
}

export type NotificationType =
  | 'nota'
  | 'asistencia'
  | 'tarea'
  | 'pago'
  | 'comunicado'
  | 'mensaje'
  | 'cita'
  | 'conducta'
  | 'matricula'
  | 'tramite'
  | 'sistema';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  date: string;
  read: boolean;
  href: string;
}

export interface DB {
  schoolYear: SchoolYear;
  admissionRequests: AdmissionRequest[];
  sections: Section[];
  courses: Course[];
  teachers: Teacher[];
  students: Student[];
  guardians: Guardian[];
  teachings: TeachingAssignment[];
  assessments: Assessment[];
  grades: GradeEntry[];
  attendance: AttendanceRecord[];
  justifications: Justification[];
  materials: Material[];
  courseTasks: CourseTask[];
  submissions: Submission[];
  incidents: Incident[];
  announcements: Announcement[];
  threads: Thread[];
  meetings: Meeting[];
  invoices: Invoice[];
  permissionSlips: PermissionSlip[];
  documentRequests: DocumentRequest[];
  scheduleSlots: ScheduleSlot[];
  notifications: Notification[];
}