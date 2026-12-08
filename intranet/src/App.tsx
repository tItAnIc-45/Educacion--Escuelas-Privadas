import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { RequireAuth, RequireRole } from '@/components/auth/RouteGuards';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/modules/auth/LoginPage';
import { TeacherDashboard } from '@/modules/teacher/TeacherDashboard';
import { AttendancePage as TeacherAttendancePage } from '@/modules/teacher/AttendancePage';
import { GradebookPage as TeacherGradebookPage } from '@/modules/teacher/GradebookPage';
import { TasksPage as TeacherTasksPage } from '@/modules/teacher/TasksPage';
import { MaterialsPage as TeacherMaterialsPage } from '@/modules/teacher/MaterialsPage';
import { IncidentsPage as TeacherIncidentsPage } from '@/modules/teacher/IncidentsPage';
import { MessagesPage as TeacherMessagesPage } from '@/modules/teacher/MessagesPage';
import { SchedulePage as TeacherSchedulePage } from '@/modules/teacher/SchedulePage';
import { StudentDashboard } from '@/modules/student/StudentDashboard';
import { CoursesPage as StudentCoursesPage } from '@/modules/student/CoursesPage';
import { AgendaPage as StudentAgendaPage } from '@/modules/student/AgendaPage';
import { GradesPage as StudentGradesPage } from '@/modules/student/GradesPage';
import { SchedulePage as StudentSchedulePage } from '@/modules/student/SchedulePage';
import { MessagesPage as StudentMessagesPage } from '@/modules/student/MessagesPage';
import { AnnouncementsPage as StudentAnnouncementsPage } from '@/modules/student/AnnouncementsPage';
import { FamilyDashboard } from '@/modules/family/FamilyDashboard';
import { GradesPage as FamilyGradesPage } from '@/modules/family/GradesPage';
import { AttendancePage as FamilyAttendancePage } from '@/modules/family/AttendancePage';
import { PaymentsPage as FamilyPaymentsPage } from '@/modules/family/PaymentsPage';
import { TasksPage as FamilyTasksPage } from '@/modules/family/TasksPage';
import { AnnouncementsPage as FamilyAnnouncementsPage } from '@/modules/family/AnnouncementsPage';
import { MessagesPage as FamilyMessagesPage } from '@/modules/family/MessagesPage';
import { MeetingsPage as FamilyMeetingsPage } from '@/modules/family/MeetingsPage';
import { PaperworkPage as FamilyPaperworkPage } from '@/modules/family/PaperworkPage';
import { AdminDashboard } from '@/modules/admin/AdminDashboard';
import { SchoolYearPage as AdminSchoolYearPage } from '@/modules/admin/SchoolYearPage';
import { EnrollmentPage as AdminEnrollmentPage } from '@/modules/admin/EnrollmentPage';
import { CoursesSchedulePage as AdminCoursesSchedulePage } from '@/modules/admin/CoursesSchedulePage';
import { FinancePage as AdminFinancePage } from '@/modules/admin/FinancePage';
import { AnnouncementsPage as AdminAnnouncementsPage } from '@/modules/admin/AnnouncementsPage';
import { ProfilePage } from '@/modules/shared/ProfilePage';
import { NotificationsPage } from '@/modules/shared/NotificationsPage';
import { NotFoundPage } from '@/modules/shared/NotFoundPage';
import { HomeRedirect } from '@/modules/shared/HomeRedirect';

// En desarrollo la base es «/», pero la versión publicada junto al sitio del
// colegio vive en «/intranet-app/». El basename mantiene las rutas relativas.
const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || undefined;

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<RequireAuth />}>
          <Route element={<AppShell />}>
            <Route index element={<HomeRedirect />} />
            <Route path="perfil" element={<ProfilePage />} />
            <Route path="notificaciones" element={<NotificationsPage />} />

            <Route path="docente" element={<RequireRole role="docente" />}>
              <Route index element={<TeacherDashboard />} />
              <Route path="asistencia" element={<TeacherAttendancePage />} />
              <Route path="libreta" element={<TeacherGradebookPage />} />
              <Route path="tareas" element={<TeacherTasksPage />} />
              <Route path="materiales" element={<TeacherMaterialsPage />} />
              <Route path="incidencias" element={<TeacherIncidentsPage />} />
              <Route path="mensajes" element={<TeacherMessagesPage />} />
              <Route path="horario" element={<TeacherSchedulePage />} />
            </Route>

            <Route path="alumno" element={<RequireRole role="alumno" />}>
              <Route index element={<StudentDashboard />} />
              <Route path="cursos" element={<StudentCoursesPage />} />
              <Route path="agenda" element={<StudentAgendaPage />} />
              <Route path="notas" element={<StudentGradesPage />} />
              <Route path="horario" element={<StudentSchedulePage />} />
              <Route path="mensajes" element={<StudentMessagesPage />} />
              <Route path="anuncios" element={<StudentAnnouncementsPage />} />
            </Route>

            <Route path="familia" element={<RequireRole role="familia" />}>
              <Route index element={<FamilyDashboard />} />
              <Route path="notas" element={<FamilyGradesPage />} />
              <Route path="asistencia" element={<FamilyAttendancePage />} />
              <Route path="pagos" element={<FamilyPaymentsPage />} />
              <Route path="tareas" element={<FamilyTasksPage />} />
              <Route path="comunicados" element={<FamilyAnnouncementsPage />} />
              <Route path="mensajes" element={<FamilyMessagesPage />} />
              <Route path="citas" element={<FamilyMeetingsPage />} />
              <Route path="tramites" element={<FamilyPaperworkPage />} />
            </Route>

            <Route path="admin" element={<RequireRole role="admin" />}>
              <Route index element={<AdminDashboard />} />
              <Route path="anio-escolar" element={<AdminSchoolYearPage />} />
              <Route path="matricula" element={<AdminEnrollmentPage />} />
              <Route path="cursos-horarios" element={<AdminCoursesSchedulePage />} />
              <Route path="finanzas" element={<AdminFinancePage />} />
              <Route path="comunicados" element={<AdminAnnouncementsPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}