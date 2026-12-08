import type { LucideIcon } from 'lucide-react';
import {
  BookMarked,
  BookOpen,
  CalendarClock,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  FileSignature,
  FolderOpen,
  Megaphone,
  MessageSquare,
  NotebookPen,
  Star,
  Users,
  Wallet,
} from 'lucide-react';
import type { Role } from '@/types';

export interface PlannedRoute {
  path: string;
  title: string;
  description: string;
  phase: 'Fase 2' | 'Fase 3';
  icon: LucideIcon;
  features: string[];
}

export const PLANNED_ROUTES: Record<Role, PlannedRoute[]> = {
  docente: [
    {
      path: 'asistencia',
      title: 'Asistencia diaria',
      description:
        'Registro por sección y fecha con los estados presente, tardanza, falta justificada y falta injustificada.',
      phase: 'Fase 2',
      icon: ClipboardCheck,
      features: [
        'Lista de alumnos por sección y fecha',
        'Estados con nota opcional y edición rápida',
        'Resumen de asistencia del bimestre',
        'Alertas por ausencias reiteradas',
      ],
    },
    {
      path: 'libreta',
      title: 'Libreta de notas',
      description:
        'Evaluaciones ponderadas por curso con cálculo automático del promedio y retroalimentación por alumno.',
      phase: 'Fase 2',
      icon: NotebookPen,
      features: [
        'Evaluaciones con peso porcentual',
        'Promedio automático por alumno y curso',
        'Comentarios y retroalimentación',
        'Acta consolidada al cerrar el bimestre',
      ],
    },
    {
      path: 'tareas',
      title: 'Tareas y entregas',
      description:
        'Publicación de tareas, recepción de archivos y calificación con retroalimentación para cada estudiante.',
      phase: 'Fase 2',
      icon: ClipboardList,
      features: [
        'Crear tareas con fecha límite y puntaje',
        'Revisar y descargar entregas',
        'Calificar con comentarios',
        'Estado de entrega por alumno',
      ],
    },
    {
      path: 'materiales',
      title: 'Materiales de clase',
      description:
        'Biblioteca de PDF, presentaciones, videos y enlaces organizada por curso y semana.',
      phase: 'Fase 2',
      icon: FolderOpen,
      features: [
        'Publicar por curso y sección',
        'Organización por semana',
        'Acceso desde el portal del alumno',
        'Vista previa y descarga',
      ],
    },
    {
      path: 'incidencias',
      title: 'Incidencias y conducta',
      description:
        'Registro de méritos y llamados de atención con medidas, compromisos y seguimiento con la familia.',
      phase: 'Fase 2',
      icon: Star,
      features: [
        'Méritos y llamados de atención',
        'Medidas y compromisos',
        'Notificación a la familia',
        'Historial por estudiante',
      ],
    },
    {
      path: 'mensajes',
      title: 'Mensajería y reuniones',
      description:
        'Comunicación privada con alumnos y apoderados, además de solicitud y confirmación de reuniones.',
      phase: 'Fase 2',
      icon: MessageSquare,
      features: [
        'Hilos con familias y alumnos',
        'Adjuntar archivos',
        'Solicitar y confirmar reuniones',
        'Marcas de leído',
      ],
    },
    {
      path: 'horario',
      title: 'Horario y agenda',
      description:
        'Cursos, aulas y secciones de la semana, junto con la agenda de evaluaciones y tutoría.',
      phase: 'Fase 2',
      icon: CalendarDays,
      features: [
        'Vista semanal por sección',
        'Aulas y bloques horarios',
        'Próximas evaluaciones',
        'Bloques de tutoría',
      ],
    },
  ],
  alumno: [
    {
      path: 'cursos',
      title: 'Mis cursos',
      description:
        'Cursos, docentes y materiales de clase en un solo lugar, con acceso directo a cada semana.',
      phase: 'Fase 2',
      icon: BookOpen,
      features: [
        'Tarjetas por curso con docente',
        'Materiales por semana',
        'Avisos del curso',
        'Acceso a tareas relacionadas',
      ],
    },
    {
      path: 'agenda',
      title: 'Agenda de tareas',
      description:
        'Tareas y exámenes pendientes con fecha límite, entrega de archivos y estado de revisión.',
      phase: 'Fase 2',
      icon: ClipboardList,
      features: [
        'Pendientes ordenados por fecha',
        'Entrega de archivos',
        'Estado de revisión y nota',
        'Historial de entregas',
      ],
    },
    {
      path: 'notas',
      title: 'Mis notas',
      description:
        'Calificaciones por evaluación, promedio ponderado por curso y retroalimentación docente.',
      phase: 'Fase 2',
      icon: NotebookPen,
      features: [
        'Notas por evaluación',
        'Promedio ponderado por curso',
        'Retroalimentación docente',
        'Comparativo por bimestre',
      ],
    },
    {
      path: 'horario',
      title: 'Horario semanal',
      description:
        'Cursos, aulas y docentes de la semana, con la jornada de hoy siempre a la vista.',
      phase: 'Fase 2',
      icon: CalendarDays,
      features: [
        'Vista semanal',
        'Aulas y docentes',
        'Jornada del día',
        'Próximas evaluaciones',
      ],
    },
    {
      path: 'mensajes',
      title: 'Mensajes a docentes',
      description:
        'Comunicación directa con tus docentes dentro de la intranet, con historial por conversación.',
      phase: 'Fase 2',
      icon: MessageSquare,
      features: [
        'Hilos por docente',
        'Adjuntar archivos',
        'Marcas de leído',
        'Aviso de respuesta',
      ],
    },
    {
      path: 'anuncios',
      title: 'Anuncios',
      description:
        'Tablero de comunicados del colegio y de tu sección, con confirmación de lectura.',
      phase: 'Fase 2',
      icon: Megaphone,
      features: [
        'Comunicados globales y de sección',
        'Confirmación de lectura',
        'Filtro por fecha',
        'Avisos destacados',
      ],
    },
  ],
  familia: [
    {
      path: 'notas',
      title: 'Libreta y boletas',
      description:
        'Notas por curso, promedio del bimestre y boleta de notas imprimible en PDF para cada hijo.',
      phase: 'Fase 2',
      icon: NotebookPen,
      features: [
        'Notas por curso y evaluación',
        'Promedio ponderado del bimestre',
        'Boleta imprimible en PDF',
        'Retroalimentación de docentes',
      ],
    },
    {
      path: 'asistencia',
      title: 'Asistencia y justificaciones',
      description:
        'Registro de asistencia con alertas de ausencias y envío de justificaciones con documentos adjuntos.',
      phase: 'Fase 2',
      icon: ClipboardCheck,
      features: [
        'Alerta de inasistencias',
        'Justificación con adjuntos',
        'Estado de la justificación',
        'Resumen del bimestre',
      ],
    },
    {
      path: 'pagos',
      title: 'Pagos y estado de cuenta',
      description:
        'Estado de cuenta detallado de matrícula, pensiones y talleres, con pago en línea simulado o subida de comprobantes.',
      phase: 'Fase 2',
      icon: Wallet,
      features: [
        'Cuotas pagadas, pendientes y vencidas',
        'Pago en línea simulado',
        'Subida de comprobantes',
        'Boletas y recordatorios de vencimiento',
      ],
    },
    {
      path: 'tareas',
      title: 'Tareas y conducta',
      description:
        'Tareas pendientes de cada hijo y registro de méritos y llamados de atención del bimestre.',
      phase: 'Fase 2',
      icon: ClipboardList,
      features: [
        'Tareas pendientes por hijo',
        'Estado de entrega y nota',
        'Historial de conducta',
        'Seguimiento de compromisos',
      ],
    },
    {
      path: 'comunicados',
      title: 'Comunicados',
      description:
        'Avisos oficiales del colegio con confirmación de lectura y filtro por hijo y sección.',
      phase: 'Fase 2',
      icon: Megaphone,
      features: [
        'Comunicados oficiales',
        'Confirmación de lectura',
        'Filtro por sección',
        'Historial de avisos',
      ],
    },
    {
      path: 'citas',
      title: 'Citas con tutoría',
      description:
        'Solicitud y seguimiento de reuniones con docentes y tutoría, presenciales o virtuales.',
      phase: 'Fase 2',
      icon: CalendarClock,
      features: [
        'Solicitar reunión',
        'Confirmación del docente',
        'Modalidad presencial o virtual',
        'Historial de reuniones',
      ],
    },
    {
      path: 'tramites',
      title: 'Trámites y autorizaciones',
      description:
        'Firmas digitales de autorizaciones, solicitud de constancias y actualización de datos de contacto.',
      phase: 'Fase 2',
      icon: FileSignature,
      features: [
        'Firmar autorizaciones digitales',
        'Solicitar constancias y certificados',
        'Descargar documentos listos',
        'Actualizar datos y contactos de emergencia',
      ],
    },
  ],
  admin: [
    {
      path: 'anio-escolar',
      title: 'Año escolar y bimestres',
      description:
        'Configuración del año, periodos académicos, cierre de bimestres y publicación de resultados.',
      phase: 'Fase 3',
      icon: CalendarDays,
      features: [
        'Periodos y calendario escolar',
        'Cierre de bimestre con validaciones',
        'Publicación de libretas',
        'Historial de años anteriores',
      ],
    },
    {
      path: 'matricula',
      title: 'Matrícula y familias',
      description:
        'Gestión de solicitudes de admisión, matrícula por sección y vinculación de apoderados.',
      phase: 'Fase 3',
      icon: Users,
      features: [
        'Solicitudes de admisión 2027',
        'Asignación de sección',
        'Vinculación de apoderados',
        'Estados de matrícula',
      ],
    },
    {
      path: 'cursos-horarios',
      title: 'Cursos, docentes y horarios',
      description:
        'Asignación de cursos, docentes y aulas, con construcción del horario por sección.',
      phase: 'Fase 3',
      icon: BookMarked,
      features: [
        'Asignación docente-curso',
        'Construcción de horarios',
        'Aulas y disponibilidad',
        'Detección de cruces',
      ],
    },
    {
      path: 'finanzas',
      title: 'Finanzas y pensiones',
      description:
        'Conceptos de pago, generación de pensiones, cobranza y reportes de morosidad por familia.',
      phase: 'Fase 3',
      icon: Wallet,
      features: [
        'Conceptos y montos por nivel',
        'Generación mensual de pensiones',
        'Cobranza y conciliación',
        'Reporte de morosidad',
      ],
    },
    {
      path: 'comunicados',
      title: 'Comunicados globales',
      description:
        'Publicación de avisos para todo el colegio o por sección, con seguimiento de lectura.',
      phase: 'Fase 3',
      icon: Megaphone,
      features: [
        'Editor de comunicados',
        'Segmentación por sección',
        'Confirmación de lectura',
        'Programación de publicación',
      ],
    },
  ],
};