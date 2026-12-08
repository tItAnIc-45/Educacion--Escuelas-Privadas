import type {
  AdmissionRequest,
  Announcement,
  Assessment,
  AttendanceRecord,
  AttendanceState,
  Course,
  CourseTask,
  DB,
  DocumentRequest,
  GradeEntry,
  Guardian,
  Incident,
  Invoice,
  InvoiceStatus,
  Justification,
  Material,
  MaterialType,
  Meeting,
  Notification,
  NotificationType,
  PaymentMethod,
  PermissionSlip,
  ScheduleSlot,
  SchoolYear,
  Section,
  Student,
  Submission,
  SubmissionStatus,
  Teacher,
  TeachingAssignment,
  Thread,
} from '@/types';

/* ------------------------------------------------------------------ */
/* Generador determinista: el mismo dataset en cada reinicio           */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  let a = seed;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261129);
const rint = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const pick = <T,>(items: readonly T[]): T => items[Math.floor(rand() * items.length)];
const pad = (value: number) => String(value).padStart(2, '0');
const slug = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.');

function weekdaysBetween(start: string, end: string): string[] {
  const days: string[] = [];
  const cursor = new Date(`${start}T12:00:00-05:00`);
  const finish = new Date(`${end}T12:00:00-05:00`);
  while (cursor <= finish) {
    const weekday = cursor.getDay();
    if (weekday !== 0 && weekday !== 6) {
      days.push(cursor.toISOString().slice(0, 10));
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

/* ------------------------------------------------------------------ */
/* Catálogos                                                           */
/* ------------------------------------------------------------------ */

const MALE_NAMES = [
  'Diego', 'Sebastián', 'Joaquín', 'Thiago', 'Adrián', 'Gabriel', 'Alonso', 'Renzo',
  'Bruno', 'Álvaro', 'Santiago', 'Fabián', 'Nicolás', 'Rodrigo', 'Emilio', 'Piero',
  'Matías', 'Gael', 'Lorenzo', 'Iván',
] as const;

const FEMALE_NAMES = [
  'Camila', 'Luciana', 'Ximena', 'Ariana', 'Fernanda', 'Micaela', 'Daniela', 'Antonia',
  'Paula', 'Renata', 'Abril', 'Aitana', 'Florencia', 'Mariana', 'Valeria', 'Jimena',
  'Noelia', 'Alessia', 'Bianca', 'Trinidad',
] as const;

const SURNAMES = [
  'Quispe', 'Flores', 'Huamán', 'Torres', 'Mendoza', 'Chávez', 'Rojas', 'Vargas',
  'Castillo', 'Paredes', 'Medina', 'Ríos', 'Sánchez', 'Delgado', 'Cárdenas', 'Espinoza',
  'Guzmán', 'Salas', 'Aguilar', 'Ponce', 'Zavaleta', 'Cabrera',
] as const;

const MOTHER_NAMES = [
  'Patricia', 'Roxana', 'Vilma', 'Sandra', 'Mónica', 'Gabriela', 'Cecilia', 'Verónica',
  'Karina', 'Silvia', 'Elena', 'Marisol',
] as const;

const FATHER_NAMES = [
  'Carlos', 'Jorge', 'Raúl', 'Miguel', 'Luis', 'Fernando', 'Ricardo', 'Óscar', 'Hernán', 'Pablo',
] as const;

const STREETS = [
  'Los Álamos', 'Las Magnolias', 'Av. Central', 'Los Cedros', 'Av. del Parque',
  'Los Jardines', 'Av. Universitaria', 'Las Begonias', 'Calle 12', 'Los Nogales',
] as const;

const DISTRICTS = ['Santiago de Surco', 'Miraflores', 'San Borja', 'La Molina', 'Surquillo', 'San Isidro'] as const;

const OCCUPATIONS = [
  'Arquitecta', 'Contador', 'Docente', 'Administradora', 'Ingeniero', 'Comerciante',
  'Diseñadora', 'Abogada', 'Enfermera', 'Analista de sistemas',
] as const;

const ATTENDANCE_COLORS = [
  '#0d4c92', '#2f7d5b', '#b8590b', '#6b3410', '#7c3aed', '#0e7490', '#b45309', '#be123c',
] as const;

/* ------------------------------------------------------------------ */
/* Seed principal                                                      */
/* ------------------------------------------------------------------ */

export function createSeedData(): DB {
  /* ----------------------------- Secciones ----------------------------- */
  const sections: Section[] = [
    {
      id: 'sec-5a',
      name: '5.º A',
      level: 'Secundaria',
      grade: '5.º grado de secundaria',
      room: 'Aula 5.º A',
      tutorId: 't-andrea',
    },
    {
      id: 'sec-5b',
      name: '5.º B',
      level: 'Secundaria',
      grade: '5.º grado de secundaria',
      room: 'Aula 5.º B',
      tutorId: 't-jorge',
    },
    {
      id: 'sec-3a',
      name: '3.º A',
      level: 'Primaria',
      grade: '3.º grado de primaria',
      room: 'Aula 3.º A',
      tutorId: 't-rosa',
    },
  ];

  /* ------------------------------ Docentes ----------------------------- */
  const teachers: Teacher[] = [
    { id: 't-andrea', name: 'Andrea Paredes', email: 'andrea.paredes@isaacnewton.edu.pe', specialty: 'Matemática', initials: 'AP', color: '#0d4c92' },
    { id: 't-jorge', name: 'Jorge Medina', email: 'jorge.medina@isaacnewton.edu.pe', specialty: 'Comunicación', initials: 'JM', color: '#b8590b' },
    { id: 't-rosa', name: 'Rosa Cárdenas', email: 'rosa.cardenas@isaacnewton.edu.pe', specialty: 'Educación Primaria', initials: 'RC', color: '#2f7d5b' },
    { id: 't-patricia', name: 'Patricia Quispe', email: 'patricia.quispe@isaacnewton.edu.pe', specialty: 'Ciencia y Tecnología', initials: 'PQ', color: '#7c3aed' },
    { id: 't-luis', name: 'Luis Torres', email: 'luis.torres@isaacnewton.edu.pe', specialty: 'Ciencias Sociales', initials: 'LT', color: '#0e7490' },
    { id: 't-karen', name: 'Karen Rojas', email: 'karen.rojas@isaacnewton.edu.pe', specialty: 'Inglés', initials: 'KR', color: '#be123c' },
    { id: 't-diego', name: 'Diego Flores', email: 'diego.flores@isaacnewton.edu.pe', specialty: 'Educación Física', initials: 'DF', color: '#b45309' },
    { id: 't-sofia', name: 'Sofía Mendoza', email: 'sofia.mendoza@isaacnewton.edu.pe', specialty: 'Arte y Cultura', initials: 'SM', color: '#6b3410' },
  ];

  /* ------------------------------- Cursos ------------------------------ */
  const courses: Course[] = [
    { id: 'c-mate', name: 'Matemática', short: 'Matemática', area: 'Matemática', color: '#0d4c92' },
    { id: 'c-comu', name: 'Comunicación', short: 'Comunicación', area: 'Comunicación', color: '#b8590b' },
    { id: 'c-ciencia', name: 'Ciencia y Tecnología', short: 'CyT', area: 'Ciencias', color: '#2f7d5b' },
    { id: 'c-sociales', name: 'Ciencias Sociales', short: 'CC. SS.', area: 'Ciencias Sociales', color: '#0e7490' },
    { id: 'c-ingles', name: 'Inglés', short: 'Inglés', area: 'Idiomas', color: '#7c3aed' },
    { id: 'c-arte', name: 'Arte y Cultura', short: 'Arte', area: 'Arte', color: '#be123c' },
    { id: 'c-ef', name: 'Educación Física', short: 'Ed. Física', area: 'Salud y deporte', color: '#b45309' },
    { id: 'c-tutoria', name: 'Tutoría', short: 'Tutoría', area: 'Acompañamiento', color: '#6b3410' },
  ];

  /* ------------------------------ Apoderados ---------------------------- */
  const lucia: Guardian = {
    id: 'g-lucia',
    name: 'Lucía Salazar Ríos',
    email: 'familia@isaacnewton.edu.pe',
    phone: '+51 987 654 321',
    address: 'Av. Los Álamos 245, Santiago de Surco',
    occupation: 'Arquitecta',
    relation: 'madre',
    studentIds: ['s-mateo', 's-valentina'],
    emergencyName: 'Rodrigo Rivas Ponce',
    emergencyPhone: '+51 998 112 233',
  };

  const guardians: Guardian[] = [lucia];

  /* ------------------------------- Alumnos ----------------------------- */
  const students: Student[] = [
    {
      id: 's-mateo',
      firstName: 'Mateo',
      lastName: 'Rivas Salazar',
      fullName: 'Mateo Rivas Salazar',
      sectionId: 'sec-5a',
      code: 'EST-2026-045',
      birthDate: '2010-03-14',
      guardianIds: ['g-lucia'],
      color: '#0d4c92',
    },
    {
      id: 's-valentina',
      firstName: 'Valentina',
      lastName: 'Rivas Salazar',
      fullName: 'Valentina Rivas Salazar',
      sectionId: 'sec-3a',
      code: 'EST-2026-118',
      birthDate: '2017-07-22',
      guardianIds: ['g-lucia'],
      color: '#b8590b',
    },
  ];

  const usedNames = new Set<string>(['Mateo Rivas Salazar', 'Valentina Rivas Salazar']);
  let codeSequence = 1;
  const nextCode = () => {
    let code = `EST-2026-${String(codeSequence++).padStart(3, '0')}`;
    while (code === 'EST-2026-045' || code === 'EST-2026-118') {
      code = `EST-2026-${String(codeSequence++).padStart(3, '0')}`;
    }
    return code;
  };

  const uniqueName = (gender: 'm' | 'f') => {
    for (let attempt = 0; attempt < 80; attempt += 1) {
      const firstName = pick(gender === 'm' ? MALE_NAMES : FEMALE_NAMES);
      const firstLast = pick(SURNAMES);
      const secondLast = pick(SURNAMES);
      const fullName = `${firstName} ${firstLast} ${secondLast}`;
      if (!usedNames.has(fullName)) {
        usedNames.add(fullName);
        return { firstName, lastName: `${firstLast} ${secondLast}`, fullName };
      }
    }
    const fallback = `Estudiante ${usedNames.size + 1}`;
    usedNames.add(fallback);
    return { firstName: fallback, lastName: '', fullName: fallback };
  };

  const makeGuardian = (studentId: string, guardianId: string, childLastName: string): Guardian => {
    const parentGender = rand() < 0.68 ? 'f' : 'm';
    const parentFirst = pick(parentGender === 'f' ? MOTHER_NAMES : FATHER_NAMES);
    const relation: Guardian['relation'] = parentGender === 'f' ? 'madre' : 'padre';
    return {
      id: guardianId,
      name: `${parentFirst} ${childLastName}`,
      email: `${slug(parentFirst)}.${slug(childLastName.split(' ')[0])}${rint(10, 99)}@correo.pe`,
      phone: `+51 9${rint(10, 99)} ${rint(100, 999)} ${rint(100, 999)}`,
      address: `Av. ${pick(STREETS)} ${rint(104, 980)}, ${pick(DISTRICTS)}`,
      occupation: pick(OCCUPATIONS),
      relation,
      studentIds: [studentId],
      emergencyName: `${pick(FATHER_NAMES)} ${childLastName}`,
      emergencyPhone: `+51 9${rint(10, 99)} ${rint(100, 999)} ${rint(100, 999)}`,
    };
  };

  const plan = [
    { sectionId: 'sec-5a', total: 14, birthYear: 2010 },
    { sectionId: 'sec-5b', total: 14, birthYear: 2010 },
    { sectionId: 'sec-3a', total: 12, birthYear: 2017 },
  ];

  for (const group of plan) {
    const suffix = group.sectionId.replace('sec-', '');
    const existing = students.filter((student) => student.sectionId === group.sectionId).length;
    for (let index = existing; index < group.total; index += 1) {
      const gender: 'm' | 'f' = index % 2 === 0 ? 'm' : 'f';
      const name = uniqueName(gender);
      const studentId = `s-${suffix}-${index + 1}`;
      const guardianId = `g-${suffix}-${index + 1}`;
      const guardian = makeGuardian(studentId, guardianId, name.lastName);
      guardians.push(guardian);
      students.push({
        id: studentId,
        firstName: name.firstName,
        lastName: name.lastName,
        fullName: name.fullName,
        sectionId: group.sectionId,
        code: nextCode(),
        birthDate: `${group.birthYear}-${pad(rint(1, 12))}-${pad(rint(1, 28))}`,
        guardianIds: [guardian.id],
        color: ATTENDANCE_COLORS[(index + group.birthYear) % ATTENDANCE_COLORS.length],
      });
    }
  }

  /* -------------------------- Asignaciones docentes -------------------- */
  const teacherPlan: Record<string, Record<string, string>> = {
    'sec-5a': {
      'c-mate': 't-andrea',
      'c-comu': 't-jorge',
      'c-ciencia': 't-patricia',
      'c-sociales': 't-luis',
      'c-ingles': 't-karen',
      'c-arte': 't-sofia',
      'c-ef': 't-diego',
      'c-tutoria': 't-andrea',
    },
    'sec-5b': {
      'c-mate': 't-andrea',
      'c-comu': 't-jorge',
      'c-ciencia': 't-patricia',
      'c-sociales': 't-luis',
      'c-ingles': 't-karen',
      'c-arte': 't-sofia',
      'c-ef': 't-diego',
      'c-tutoria': 't-jorge',
    },
    'sec-3a': {
      'c-mate': 't-rosa',
      'c-comu': 't-rosa',
      'c-ciencia': 't-patricia',
      'c-sociales': 't-luis',
      'c-ingles': 't-karen',
      'c-arte': 't-sofia',
      'c-ef': 't-diego',
      'c-tutoria': 't-rosa',
    },
  };

  const teachings: TeachingAssignment[] = [];
  for (const section of sections) {
    for (const course of courses) {
      const teacherId = teacherPlan[section.id][course.id];
      teachings.push({
        id: `tg-${section.id.replace('sec-', '')}-${course.id.replace('c-', '')}`,
        teacherId,
        courseId: course.id,
        sectionId: section.id,
      });
    }
  }

  const teachingBySectionCourse = new Map(
    teachings.map((teaching) => [`${teaching.sectionId}:${teaching.courseId}`, teaching] as const),
  );

  /* ------------------------- Evaluaciones y notas ---------------------- */
  const assessmentTemplate = [
    { title: 'Práctica calificada 1', type: 'practica', weight: 20, date: '2026-10-16' },
    { title: 'Examen del IV bimestre', type: 'examen', weight: 40, date: '2026-11-06' },
    { title: 'Proyecto final', type: 'proyecto', weight: 40, date: '2026-12-04' },
  ] as const;

  const feedbackFor = (score: number) => {
    if (score >= 18) return 'Dominio sobresaliente del tema; aporta ejemplos propios y argumenta con claridad.';
    if (score >= 15) return 'Buen trabajo. Revisa los detalles señalados en clase para consolidar el aprendizaje.';
    if (score >= 11) return 'Cumple con lo esperado. Refuerza los ejercicios de la guía antes del proyecto final.';
    return 'Requiere refuerzo: agenda una asesoría y repasa los contenidos base con la guía de estudio.';
  };

  const ability = new Map<string, number>();
  for (const student of students) ability.set(student.id, rint(11, 18));
  ability.set('s-mateo', 17);
  ability.set('s-valentina', 16);

  const assessments: Assessment[] = [];
  const grades: GradeEntry[] = [];

  for (const teaching of teachings) {
    assessmentTemplate.forEach((template, index) => {
      const assessmentId = `as-${teaching.id}-${index + 1}`;
      assessments.push({
        id: assessmentId,
        teachingId: teaching.id,
        title: template.title,
        type: template.type,
        weight: template.weight,
        date: template.date,
        termId: 'term-4',
      });

      if (index > 1) return;

      const sectionStudents = students.filter((student) => student.sectionId === teaching.sectionId);
      for (const student of sectionStudents) {
        let score = (ability.get(student.id) ?? 14) + rint(-2, 2) + (template.type === 'examen' ? -1 : 1);
        score = Math.max(6, Math.min(20, score));
        if (student.id === 's-mateo' && teaching.id === 'tg-5a-mate') score = index === 0 ? 18 : 17;
        if (student.id === 's-valentina' && teaching.id === 'tg-3a-comu') score = index === 0 ? 19 : 18;

        grades.push({
          id: `gr-${assessmentId}-${student.id}`,
          assessmentId,
          studentId: student.id,
          score,
          feedback: feedbackFor(score),
        });
      }
    });
  }

  /* ------------------------------ Asistencia --------------------------- */
  const schoolDays = weekdaysBetween('2026-10-05', '2026-11-27');
  const attendance: AttendanceRecord[] = [];

  for (const student of students) {
    for (const date of schoolDays) {
      let state: AttendanceState = 'presente';
      const roll = rand();
      if (roll < 0.012) state = 'falta_injustificada';
      else if (roll < 0.04) state = 'falta_justificada';
      else if (roll < 0.075) state = 'tardanza';

      if (student.id === 's-mateo' && date === '2026-10-21') state = 'falta_justificada';
      if (student.id === 's-mateo' && date === '2026-11-13') state = 'tardanza';
      if (student.id === 's-valentina' && date === '2026-11-26') state = 'falta_injustificada';
      if (student.id === 's-valentina' && date === '2026-11-24') state = 'tardanza';
      if (student.id === 's-valentina' && date === '2026-11-12') state = 'tardanza';

      attendance.push({
        id: `att-${student.id}-${date}`,
        studentId: student.id,
        date,
        state,
      });
    }
  }

  const justifications: Justification[] = [
    {
      id: 'ju-1',
      studentId: 's-mateo',
      guardianId: 'g-lucia',
      from: '2026-10-21',
      to: '2026-10-21',
      reason: 'Cita médica programada en el Instituto de Salud del Niño.',
      fileName: 'constancia-medica-mateo.pdf',
      status: 'aprobada',
      createdAt: '2026-10-20T08:30:00-05:00',
    },
    {
      id: 'ju-2',
      studentId: 's-valentina',
      guardianId: 'g-lucia',
      from: '2026-11-12',
      to: '2026-11-12',
      reason: 'Control pediátrico de rutina; se adjunta comprobante de atención.',
      fileName: 'justificacion-valentina.pdf',
      status: 'enviada',
      createdAt: '2026-11-12T19:20:00-05:00',
    },
  ];

  /* ------------------------ Materiales y tareas ------------------------ */
  const materials: Material[] = [];
  const materialTemplate: Array<{ title: string; type: MaterialType }> = [
    { title: 'Guía de estudio del IV bimestre', type: 'pdf' },
    { title: 'Diapositivas de clase', type: 'ppt' },
  ];

  for (const teaching of teachings) {
    materialTemplate.forEach((template, index) => {
      materials.push({
        id: `mat-${teaching.id}-${index + 1}`,
        teachingId: teaching.id,
        title: template.title,
        type: template.type,
        url: '#',
        week: 9 + index,
        publishedAt: `2026-10-${pad(12 + index * 11)}`,
      });
    });
  }

  const courseTasks: CourseTask[] = [];
  const submissions: Submission[] = [];
  const taskTemplate = [
    {
      title: 'Ficha de refuerzo',
      dueDate: '2026-11-24',
      description: 'Resuelve la ficha de ejercicios publicada en materiales y sube tu desarrollo en PDF.',
    },
    {
      title: 'Proyecto del IV bimestre',
      dueDate: '2026-12-04',
      description: 'Desarrolla el proyecto integrador del bimestre siguiendo la rúbrica entregada en clase.',
    },
  ];

  for (const teaching of teachings) {
    taskTemplate.forEach((template, index) => {
      const taskId = `ct-${teaching.id}-${index + 1}`;
      courseTasks.push({
        id: taskId,
        teachingId: teaching.id,
        title: template.title,
        description: template.description,
        dueDate: template.dueDate,
        maxScore: 20,
        termId: 'term-4',
        publishedAt: '2026-11-17',
      });

      if (index !== 0) return;

      const sectionStudents = students.filter((student) => student.sectionId === teaching.sectionId);
      for (const student of sectionStudents) {
        const forcedSubmission =
          student.id === 's-mateo' &&
          (teaching.id === 'tg-5a-mate' || teaching.id === 'tg-5a-comu');
        if (!forcedSubmission && rand() < 0.35) continue;

        const roll = rand();
        let status: SubmissionStatus = roll < 0.75 ? 'calificado' : roll < 0.95 ? 'entregado' : 'atrasado';
        let score: number | undefined = status === 'calificado' ? rint(11, 20) : undefined;
        let feedback: string | undefined = score !== undefined ? feedbackFor(score) : undefined;
        let fileName = `${slug(student.lastName)}-ficha-${index + 1}.pdf`;
        let submittedAt = `${template.dueDate}T${rint(18, 22)}:${pad(rint(0, 55))}:00-05:00`;

        if (student.id === 's-mateo' && teaching.id === 'tg-5a-mate') {
          status = 'entregado';
          score = undefined;
          feedback = undefined;
          fileName = 'mateo-rivas-ficha-matematica.pdf';
          submittedAt = '2026-11-24T21:40:00-05:00';
        }
        if (student.id === 's-mateo' && teaching.id === 'tg-5a-comu') {
          status = 'calificado';
          score = 17;
          feedback = 'Muy buena argumentación y uso de fuentes. Cuida la ortografía en la conclusión.';
        }

        submissions.push({
          id: `sb-${taskId}-${student.id}`,
          courseTaskId: taskId,
          studentId: student.id,
          submittedAt,
          fileName,
          status,
          ...(score !== undefined ? { score, feedback } : {}),
        });
      }
    });
  }

  /* ------------------------------ Incidentes --------------------------- */
  const incidents: Incident[] = [
    {
      id: 'inc-1',
      studentId: 's-mateo',
      teacherId: 't-andrea',
      date: '2026-11-21',
      kind: 'merito',
      title: 'Primer puesto en el concurso interno de matemática',
      description: 'Resolvió la prueba final sin errores y explicó su estrategia ante sus compañeros.',
      measure: 'Reconocimiento en formación general.',
    },
    {
      id: 'inc-2',
      studentId: 's-mateo',
      teacherId: 't-jorge',
      date: '2026-10-30',
      kind: 'llamado',
      title: 'Conversación durante la evaluación',
      description: 'Se conversó con Mateo sobre la importancia de mantener la concentración durante las evaluaciones.',
      measure: 'Reflexión escrita y comunicación con la familia.',
    },
    {
      id: 'inc-3',
      studentId: 's-valentina',
      teacherId: 't-rosa',
      date: '2026-11-19',
      kind: 'merito',
      title: 'Apoyo a una compañera nueva',
      description: 'Acompañó a una compañera recién incorporada durante el recreo y la ayudó a ubicar sus materiales.',
      measure: 'Mención en el mural de convivencia.',
    },
    {
      id: 'inc-4',
      studentId: 's-5a-2',
      teacherId: 't-andrea',
      date: '2026-11-18',
      kind: 'merito',
      title: 'Participación destacada en clase',
      description: 'Propuso una solución alternativa para el problema de optimización trabajado en clase.',
    },
    {
      id: 'inc-5',
      studentId: 's-5a-3',
      teacherId: 't-jorge',
      date: '2026-11-14',
      kind: 'llamado',
      title: 'Tardanzas reiteradas',
      description: 'Se registraron tres tardanzas en la semana; se acordó un horario de llegada con la familia.',
      measure: 'Entrevista con tutoría.',
    },
    {
      id: 'inc-6',
      studentId: 's-valentina',
      teacherId: 't-rosa',
      date: '2026-10-24',
      kind: 'merito',
      title: 'Responsabilidad con los materiales del aula',
      description: 'Organizó la biblioteca del aula sin que se le solicitara.',
    },
  ];

  /* ----------------------------- Comunicados --------------------------- */
  const announcements: Announcement[] = [
    {
      id: 'anu-1',
      scope: 'global',
      title: 'Ceremonia de clausura del año escolar 2026',
      excerpt: 'La ceremonia se realizará el viernes 18 de diciembre en el patio central.',
      body: 'Estimadas familias: la ceremonia de clausura del año escolar 2026 se realizará el viernes 18 de diciembre a las 9:00 a. m. en el patio central del colegio. Los estudiantes deberán asistir con el uniforme de gala y llegar a las 8:30 a. m.\n\nAl finalizar la ceremonia, cada tutoría compartirá un desayuno de cierre en su aula. Agradecemos confirmar la asistencia a través de la secretaría académica.',
      author: 'Carmen Ortega · Dirección Académica',
      date: '2026-11-27',
      requiresRead: false,
      readBy: [],
    },
    {
      id: 'anu-2',
      scope: 'global',
      title: 'Matrícula 2027: fechas y requisitos',
      excerpt: 'La convocatoria para el año escolar 2027 ya está abierta. Conoce el cronograma.',
      body: 'La matrícula para el año escolar 2027 estará abierta hasta el 15 de enero. Las familias deben completar la solicitud en línea y presentar la copia del DNI del estudiante y del apoderado.\n\nLas vacantes se asignarán por orden de solicitud y cumplimiento de requisitos. Para consultas, escribir a admision@isaacnewton.edu.pe o acercarse a la oficina de admisión de lunes a viernes, de 8:00 a. m. a. 4:00 p. m.',
      author: 'Carmen Ortega · Dirección Académica',
      date: '2026-11-20',
      requiresRead: true,
      readBy: ['u-doc-andrea', 'u-admin-carmen'],
    },
    {
      id: 'anu-3',
      scope: 'seccion',
      sectionId: 'sec-5a',
      title: 'Ensayo general para la gala de talentos',
      excerpt: 'Este jueves 26 de noviembre, de 3:00 a 5:00 p. m., en el auditorio.',
      body: 'Queridos estudiantes de 5.º A: el ensayo general de la gala de talentos será el jueves 26 de noviembre de 3:00 a 5:00 p. m. en el auditorio. Deben traer su vestuario completo y los materiales de su presentación.\n\nLa gala se realizará el viernes 27 a las 6:00 p. m. y las familias están invitadas. Cualquier consulta, comunicarse con tutoría.',
      author: 'Andrea Paredes · Tutoría 5.º A',
      date: '2026-11-25',
      requiresRead: true,
      readBy: ['u-fam-lucia', 'u-doc-andrea', 'u-alu-mateo'],
    },
    {
      id: 'anu-4',
      scope: 'seccion',
      sectionId: 'sec-3a',
      title: 'Salida pedagógica al zoológico',
      excerpt: 'La salida será el 4 de diciembre. Enviamos la autorización para firma.',
      body: 'Familias de 3.º A: la salida pedagógica al Parque de las Leyendas se realizará el viernes 4 de diciembre. La salida será a las 8:30 a. m. y el retorno a las 2:30 p. m.\n\nCada estudiante debe llevar lonchera, gorra, bloqueador y botella de agua. La autorización digital ya está disponible en la sección de trámites de la intranet y debe firmarse antes del 2 de diciembre.',
      author: 'Rosa Cárdenas · Tutoría 3.º A',
      date: '2026-11-24',
      requiresRead: true,
      readBy: ['u-fam-lucia'],
    },
    {
      id: 'anu-5',
      scope: 'global',
      title: 'Resultados del concurso interno de matemática',
      excerpt: 'Felicitamos a los estudiantes que representarán al colegio en la Olimpiada Escolar.',
      body: 'Felicitamos a todos los participantes del concurso interno de matemática. Los estudiantes del primer y segundo puesto representarán al colegio en la etapa regional de la Olimpiada Escolar 2027.\n\nAgradecemos a las familias por acompañar el estudio de sus hijos y a los docentes del área por la preparación de los participantes.',
      author: 'Carmen Ortega · Dirección Académica',
      date: '2026-11-18',
      requiresRead: false,
      readBy: ['u-fam-lucia', 'u-alu-mateo', 'u-doc-andrea'],
    },
    {
      id: 'anu-6',
      scope: 'global',
      title: 'Semana de la lectura: cronograma de actividades',
      excerpt: 'Del 1 al 5 de diciembre celebramos la Semana de la Lectura con talleres y ferias.',
      body: 'Del 1 al 5 de diciembre realizaremos la Semana de la Lectura. Habrá talleres de escritura creativa, una feria del libro escolar y encuentros con autores peruanos.\n\nInvitamos a las familias a participar en el taller de lectura compartida del viernes 4 a las 5:00 p. m. en la biblioteca. El ingreso es libre con inscripción previa.',
      author: 'Carmen Ortega · Dirección Académica',
      date: '2026-11-10',
      requiresRead: false,
      readBy: [],
    },
    {
      id: 'anu-7',
      scope: 'seccion',
      sectionId: 'sec-5a',
      title: 'Entrega de proyectos finales del IV bimestre',
      excerpt: 'La entrega será el viernes 4 de diciembre hasta las 11:59 p. m. por la intranet.',
      body: 'Estudiantes de 5.º A: la entrega de los proyectos finales del IV bimestre será el viernes 4 de diciembre hasta las 11:59 p. m. La subida se realiza desde la sección Agenda de la intranet.\n\nRecuerden revisar la rúbrica publicada en el curso. Los proyectos entregados fuera de plazo tendrán una penalidad de 10% en la nota.',
      author: 'Andrea Paredes · Tutoría 5.º A',
      date: '2026-11-26',
      requiresRead: true,
      readBy: ['u-doc-andrea', 'u-alu-mateo'],
    },
    {
      id: 'anu-8',
      scope: 'global',
      title: 'Charla para familias: acompañamiento emocional',
      excerpt: 'Miércoles 2 de diciembre, 6:00 p. m., modalidad virtual.',
      body: 'Invitamos a las familias a la charla “Acompañar sin sobrecargar: hábitos y bienestar emocional en secundaria”, a cargo del departamento psicopedagógico.\n\nLa actividad será el miércoles 2 de diciembre a las 6:00 p. m. en modalidad virtual. El enlace se enviará por la intranet el día previo. La participación es gratuita.',
      author: 'Carmen Ortega · Dirección Académica',
      date: '2026-11-28',
      requiresRead: true,
      readBy: [],
    },
  ];

  /* ------------------------- Mensajería y citas ------------------------ */
  const threads: Thread[] = [
    {
      id: 'th-1',
      subject: 'Consulta sobre la práctica de Matemática',
      participantIds: ['u-fam-lucia', 'u-doc-andrea'],
      messages: [
        {
          id: 'msg-1',
          authorId: 'u-fam-lucia',
          authorName: 'Lucía Salazar',
          body: 'Buenas tardes, profesora Andrea. Mateo me comentó que tiene dudas con la ficha de funciones cuadráticas. ¿Podría orientarnos sobre cómo reforzar en casa?',
          date: '2026-11-27T17:42:00-05:00',
          readBy: ['u-fam-lucia', 'u-doc-andrea'],
        },
        {
          id: 'msg-2',
          authorId: 'u-doc-andrea',
          authorName: 'Andrea Paredes',
          body: 'Buenas tardes, Lucía. Claro que sí. Mateo participa bien en clase; le recomendé repasar los ejercicios 4 al 7 de la guía. Podemos conversar en la reunión del 2 de diciembre.',
          date: '2026-11-27T18:15:00-05:00',
          readBy: ['u-fam-lucia', 'u-doc-andrea'],
        },
        {
          id: 'msg-3',
          authorId: 'u-fam-lucia',
          authorName: 'Lucía Salazar',
          body: 'Perfecto, muchas gracias. Llevaré las dudas anotadas a la reunión.',
          date: '2026-11-28T08:05:00-05:00',
          readBy: ['u-fam-lucia'],
        },
      ],
    },
    {
      id: 'th-2',
      subject: 'Entrega del proyecto final',
      participantIds: ['u-alu-mateo', 'u-doc-andrea'],
      messages: [
        {
          id: 'msg-4',
          authorId: 'u-alu-mateo',
          authorName: 'Mateo Rivas Salazar',
          body: 'Profesora, ¿el proyecto de Matemática se entrega en parejas o individual?',
          date: '2026-11-27T16:05:00-05:00',
          readBy: ['u-alu-mateo', 'u-doc-andrea'],
        },
        {
          id: 'msg-5',
          authorId: 'u-doc-andrea',
          authorName: 'Andrea Paredes',
          body: 'Hola, Mateo. Es individual. Recuerda incluir la interpretación de resultados. Cualquier duda, escríbeme por aquí.',
          date: '2026-11-27T16:40:00-05:00',
          readBy: ['u-doc-andrea'],
        },
      ],
    },
    {
      id: 'th-3',
      subject: 'Solicitud de constancia de estudios',
      participantIds: ['u-fam-lucia', 'u-admin-carmen'],
      messages: [
        {
          id: 'msg-6',
          authorId: 'u-fam-lucia',
          authorName: 'Lucía Salazar',
          body: 'Buenos días, solicité la constancia de estudios de Mateo el lunes. ¿Podrían confirmarme el plazo de entrega?',
          date: '2026-11-23T10:12:00-05:00',
          readBy: ['u-fam-lucia', 'u-admin-carmen'],
        },
        {
          id: 'msg-7',
          authorId: 'u-admin-carmen',
          authorName: 'Carmen Ortega',
          body: 'Buenos días, Lucía. La solicitud está en proceso; estará lista en 48 horas hábiles. Te avisaremos por la intranet cuando puedas descargarla.',
          date: '2026-11-24T09:30:00-05:00',
          readBy: ['u-fam-lucia', 'u-admin-carmen'],
        },
      ],
    },
  ];

  const meetings: Meeting[] = [
    {
      id: 'mee-1',
      guardianId: 'g-lucia',
      teacherId: 't-andrea',
      studentId: 's-mateo',
      date: '2026-12-02',
      time: '17:00',
      mode: 'presencial',
      reason: 'Seguimiento académico en Matemática',
      status: 'confirmada',
    },
    {
      id: 'mee-2',
      guardianId: 'g-lucia',
      teacherId: 't-rosa',
      studentId: 's-valentina',
      date: '2026-12-03',
      time: '16:30',
      mode: 'virtual',
      reason: 'Hábitos de estudio y adaptación en 3.º A',
      status: 'pendiente',
    },
    {
      id: 'mee-3',
      guardianId: 'g-lucia',
      teacherId: 't-jorge',
      studentId: 's-mateo',
      date: '2026-10-15',
      time: '17:30',
      mode: 'presencial',
      reason: 'Primer reporte del bimestre',
      status: 'realizada',
    },
  ];

  /* ------------------------------- Pagos ------------------------------- */
  const monthNames = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre',
  ];

  const invoices: Invoice[] = [];
  let invoiceSequence = 1;
  const nextInvoiceNumber = () => `B001-${String(invoiceSequence++).padStart(5, '0')}`;

  // Medios de pago variados para que la cobranza de demostración se vea real.
  const paymentMethods: PaymentMethod[] = [
    'transferencia',
    'yape',
    'efectivo',
    'deposito',
    'plin',
    'tarjeta',
  ];
  const nextPaymentMethod = () => paymentMethods[invoiceSequence % paymentMethods.length];

  for (const student of students) {
    const section = sections.find((item) => item.id === student.sectionId);
    const isPrimary = section?.level === 'Primaria';
    const tuition = isPrimary ? 550 : 650;
    const pension = isPrimary ? 420 : 480;

    const tuitionNumber = nextInvoiceNumber();
    invoices.push({
      id: `inv-${student.id}-matricula`,
      studentId: student.id,
      concept: 'Matrícula',
      period: 'Febrero 2026',
      amount: tuition,
      dueDate: '2026-02-10',
      status: 'pagado',
      paidAt: '2026-02-05',
      paymentMethod: nextPaymentMethod(),
      receipt: `boleta-${tuitionNumber}.pdf`,
      number: tuitionNumber,
    });

    for (let month = 3; month <= 12; month += 1) {
      const number = nextInvoiceNumber();
      let status: InvoiceStatus;
      let paidAt: string | undefined;

      if (month <= 10) {
        status = 'pagado';
        paidAt = `2026-${pad(month)}-${pad(rint(4, 13))}`;
      } else if (month === 11) {
        if (student.id === 's-mateo') {
          status = 'vencido';
        } else if (student.id === 's-valentina') {
          status = 'pagado';
          paidAt = '2026-11-08';
        } else if (rand() < 0.82) {
          status = 'pagado';
          paidAt = '2026-11-10';
        } else {
          status = 'vencido';
        }
      } else {
        status = 'pendiente';
      }

      invoices.push({
        id: `inv-${student.id}-pension-${month}`,
        studentId: student.id,
        concept: 'Pensión',
        period: `${monthNames[month - 1].charAt(0).toUpperCase()}${monthNames[month - 1].slice(1)} 2026`,
        amount: pension,
        dueDate: `2026-${pad(month)}-15`,
        status,
        ...(paidAt
          ? { paidAt, paymentMethod: nextPaymentMethod(), receipt: `boleta-${number}.pdf` }
          : {}),
        number,
      });
    }

    if (student.id === 's-mateo') {
      const number = nextInvoiceNumber();
      invoices.push({
        id: 'inv-s-mateo-taller',
        studentId: student.id,
        concept: 'Taller',
        period: 'Taller de Robótica · IV bimestre',
        amount: 120,
        dueDate: '2026-12-10',
        status: 'pendiente',
        number,
      });
    }

    if (student.id === 's-valentina') {
      const number = nextInvoiceNumber();
      invoices.push({
        id: 'inv-s-valentina-taller',
        studentId: student.id,
        concept: 'Taller',
        period: 'Taller de Danza · IV bimestre',
        amount: 100,
        dueDate: '2026-12-10',
        status: 'pendiente',
        number,
      });
    }
  }

  /* --------------------------- Trámites y firmas ----------------------- */
  const permissionSlips: PermissionSlip[] = [
    {
      id: 'ps-1',
      studentId: 's-mateo',
      title: 'Visita al Museo de Historia Natural',
      description: 'Salida pedagógica del área de Ciencia y Tecnología. Incluye traslado y entrada.',
      destination: 'Museo de Historia Natural, Jesús María',
      date: '2026-12-11',
      deadline: '2026-12-05',
      status: 'pendiente',
    },
    {
      id: 'ps-2',
      studentId: 's-valentina',
      title: 'Festival de Talentos 2026',
      description: 'Participación en el festival artístico del nivel primaria.',
      destination: 'Auditorio del colegio',
      date: '2026-11-20',
      deadline: '2026-11-16',
      status: 'firmado',
      signedBy: 'Lucía Salazar Ríos',
      signedAt: '2026-11-16T20:10:00-05:00',
    },
  ];

  const documentRequests: DocumentRequest[] = [
    {
      id: 'doc-1',
      guardianId: 'g-lucia',
      studentId: 's-mateo',
      type: 'Constancia de estudios',
      status: 'en_proceso',
      requestedAt: '2026-11-24',
    },
    {
      id: 'doc-2',
      guardianId: 'g-lucia',
      studentId: 's-valentina',
      type: 'Constancia de notas',
      status: 'listo',
      requestedAt: '2026-11-19',
      fileName: 'constancia-notas-valentina.pdf',
    },
    {
      id: 'doc-3',
      guardianId: 'g-lucia',
      studentId: 's-mateo',
      type: 'Certificado de conducta',
      status: 'entregado',
      requestedAt: '2026-10-30',
      fileName: 'certificado-conducta-mateo.pdf',
    },
  ];

  /* ------------------------------- Horario ----------------------------- */
  const weekTemplate = [
    ['c-mate', 'c-comu', 'c-ciencia', 'c-sociales', 'c-ingles', 'c-arte'],
    ['c-comu', 'c-mate', 'c-sociales', 'c-ciencia', 'c-ef', 'c-ingles'],
    ['c-mate', 'c-ciencia', 'c-comu', 'c-ingles', 'c-sociales', 'c-ef'],
    ['c-sociales', 'c-mate', 'c-ingles', 'c-comu', 'c-arte', 'c-ciencia'],
    ['c-mate', 'c-comu', 'c-tutoria', 'c-ef', 'c-arte', 'c-sociales'],
  ];

  const periods = [
    ['07:45', '08:45'],
    ['08:45', '09:45'],
    ['10:00', '11:00'],
    ['11:00', '12:00'],
    ['12:45', '13:35'],
    ['13:35', '14:25'],
  ];

  const specialRooms: Record<string, string> = {
    'c-ciencia': 'Laboratorio de Ciencias',
    'c-ef': 'Loza deportiva',
    'c-arte': 'Taller de Arte',
    'c-ingles': 'Aula de Inglés',
  };

  const scheduleSlots: ScheduleSlot[] = [];

  // Cada día se resuelve como un pequeño problema de asignación: cada sección
  // debe cubrir sus seis cursos sin repetir bloque, y ningún docente, aula de
  // sección o espacio especial puede quedar ocupado dos veces a la misma hora.
  weekTemplate.forEach((dayCourses, dayIndex) => {
    const classes: Array<{
      sectionId: string;
      courseId: string;
      teacherId: string;
      room: string;
    }> = [];

    for (const section of sections) {
      for (const courseId of dayCourses) {
        const teaching = teachingBySectionCourse.get(`${section.id}:${courseId}`);
        classes.push({
          sectionId: section.id,
          courseId,
          teacherId: teaching?.teacherId ?? 't-andrea',
          room: specialRooms[courseId] ?? section.room,
        });
      }
    }

    const sectionUsed = new Set<string>();
    const teacherUsed = new Set<string>();
    const roomUsed = new Set<string>();
    const placed: ScheduleSlot[] = [];

    const solve = (index: number): boolean => {
      if (index === classes.length) return true;
      const current = classes[index];

      for (let periodIndex = 0; periodIndex < periods.length; periodIndex += 1) {
        const sectionKey = `${current.sectionId}:${periodIndex}`;
        const teacherKey = `${current.teacherId}:${periodIndex}`;
        const roomKey = `${current.room}:${periodIndex}`;

        if (
          sectionUsed.has(sectionKey) ||
          teacherUsed.has(teacherKey) ||
          roomUsed.has(roomKey)
        ) {
          continue;
        }

        sectionUsed.add(sectionKey);
        teacherUsed.add(teacherKey);
        roomUsed.add(roomKey);
        placed.push({
          id: `sl-${current.sectionId}-${dayIndex + 1}-${periodIndex + 1}`,
          sectionId: current.sectionId,
          courseId: current.courseId,
          teacherId: current.teacherId,
          day: dayIndex + 1,
          start: periods[periodIndex][0],
          end: periods[periodIndex][1],
          room: current.room,
        });

        if (solve(index + 1)) return true;

        placed.pop();
        sectionUsed.delete(sectionKey);
        teacherUsed.delete(teacherKey);
        roomUsed.delete(roomKey);
      }

      return false;
    };

    solve(0);
    scheduleSlots.push(...placed);
  });

  /* ----------------------------- Año escolar --------------------------- */
  const schoolYear: SchoolYear = {
    year: 2026,
    label: 'Año escolar 2026',
    currentTermId: 'term-4',
    terms: [
      { id: 'term-1', name: 'I Bimestre', start: '2026-03-09', end: '2026-05-15', closed: true, closedAt: '2026-05-15' },
      { id: 'term-2', name: 'II Bimestre', start: '2026-05-18', end: '2026-07-24', closed: true, closedAt: '2026-07-24' },
      { id: 'term-3', name: 'III Bimestre', start: '2026-08-10', end: '2026-10-02', closed: true, closedAt: '2026-10-02' },
      { id: 'term-4', name: 'IV Bimestre', start: '2026-10-05', end: '2026-12-18', closed: false },
    ],
    paymentConcepts: [
      { id: 'pc-matricula', name: 'Matrícula 2026', amount: 650, level: 'Secundaria' },
      { id: 'pc-pension-sec', name: 'Pensión mensual · Secundaria', amount: 480, level: 'Secundaria' },
      { id: 'pc-pension-prim', name: 'Pensión mensual · Primaria', amount: 420, level: 'Primaria' },
      { id: 'pc-taller', name: 'Talleres extracurriculares', amount: 120, level: 'Todos' },
    ],
    nextAdmission: {
      year: 2027,
      requests: 18,
      capacity: 60,
      status: 'Convocatoria abierta',
    },
  };

  /* ----------------------------- Admisión 2027 ------------------------- */
  const admissionTargets: Array<{
    level: AdmissionRequest['level'];
    grade: string;
    birthYear: number;
  }> = [
    { level: 'Primaria', grade: '1.º de primaria', birthYear: 2019 },
    { level: 'Primaria', grade: '4.º de primaria', birthYear: 2016 },
    { level: 'Secundaria', grade: '1.º de secundaria', birthYear: 2013 },
    { level: 'Secundaria', grade: '3.º de secundaria', birthYear: 2011 },
    { level: 'Secundaria', grade: '5.º de secundaria', birthYear: 2009 },
  ];
  const admissionStatuses: AdmissionRequest['status'][] = [
    'nuevo',
    'documentos',
    'entrevista',
    'admitido',
    'nuevo',
    'documentos',
    'entrevista',
    'rechazado',
    'nuevo',
  ];
  const admissionNotes = [
    'Hermano de un estudiante del colegio.',
    'Solicita información sobre beca académica.',
    'Proviene de otro colegio de Lima.',
    'Familia interesada en el programa bilingüe.',
    undefined,
  ];

  const admissionRequests: AdmissionRequest[] = Array.from({ length: 18 }, (_, index) => {
    const gender: 'm' | 'f' = index % 2 === 0 ? 'f' : 'm';
    const child = uniqueName(gender);
    const parentFirst = pick(gender === 'f' ? MOTHER_NAMES : FATHER_NAMES);
    const parentLast = child.lastName.split(' ')[0] ?? 'Pérez';
    const target = admissionTargets[index % admissionTargets.length];
    const day = 28 - index;
    const status = admissionStatuses[index % admissionStatuses.length];
    return {
      id: `adm-${index + 1}`,
      studentName: child.fullName,
      birthDate: `${target.birthYear - (index % 2)}-${pad((index % 12) + 1)}-${pad((index % 24) + 1)}`,
      level: target.level,
      grade: target.grade,
      guardianName: `${parentFirst} ${parentLast}`,
      guardianEmail: `${slug(parentFirst)}.${slug(parentLast)}${rint(10, 99)}@correo.pe`,
      guardianPhone: `+51 9${rint(10, 99)} ${rint(100, 999)} ${rint(100, 999)}`,
      requestedAt: `2026-11-${pad(day)}`,
      status,
      notes: admissionNotes[index % admissionNotes.length],
    };
  });

  /* ----------------------------- Notificaciones ------------------------ */
  let notificationSequence = 0;
  const notification = (
    userId: string,
    type: NotificationType,
    title: string,
    body: string,
    date: string,
    href: string,
    read = false,
  ): Notification => ({
    id: `ntf-${(notificationSequence += 1)}`,
    userId,
    type,
    title,
    body,
    date,
    href,
    read,
  });

  const overdueCount = invoices.filter((invoice) => invoice.status === 'vencido').length;
  const overdueAmount = invoices
    .filter((invoice) => invoice.status === 'vencido')
    .reduce((total, invoice) => total + invoice.amount, 0);
  const overdueLabel = new Intl.NumberFormat('es-PE').format(overdueAmount);

  const notifications: Notification[] = [
    notification('u-doc-andrea', 'tarea', 'Nueva entrega por revisar', 'Mateo Rivas Salazar entregó la ficha de refuerzo de Matemática.', '2026-11-28T19:10:00-05:00', '/docente/tareas'),
    notification('u-doc-andrea', 'mensaje', 'Nuevo mensaje de Lucía Salazar', '“Llevaré las dudas anotadas a la reunión.”', '2026-11-28T08:10:00-05:00', '/docente/mensajes'),
    notification('u-doc-andrea', 'cita', 'Solicitud de entrevista', 'Lucía Salazar solicita una entrevista para el 2 de diciembre.', '2026-11-27T16:20:00-05:00', '/docente/mensajes'),
    notification('u-doc-andrea', 'comunicado', 'Comunicado de Dirección', 'Matrícula 2027: fechas y requisitos.', '2026-11-20T11:00:00-05:00', '/docente', true),
    notification('u-doc-andrea', 'asistencia', 'Asistencia de 5.º A registrada', 'Se registró la asistencia del viernes 27 de noviembre.', '2026-11-27T14:35:00-05:00', '/docente/asistencia', true),
    notification('u-doc-andrea', 'sistema', 'Cierre del IV bimestre', 'El cierre de notas está programado para el 18 de diciembre.', '2026-11-24T09:00:00-05:00', '/docente/horario', true),

    notification('u-alu-mateo', 'nota', 'Nueva calificación en Comunicación', 'Obtuviste 17/20 en el examen del IV bimestre.', '2026-11-26T18:00:00-05:00', '/alumno/notas'),
    notification('u-alu-mateo', 'tarea', 'Entrega próxima del proyecto final', 'El proyecto del IV bimestre vence el 4 de diciembre.', '2026-11-27T08:00:00-05:00', '/alumno/agenda'),
    notification('u-alu-mateo', 'comunicado', 'Comunicado sin leer: Matrícula 2027', 'Dirección publicó las fechas y requisitos de matrícula.', '2026-11-20T11:05:00-05:00', '/alumno/anuncios'),
    notification('u-alu-mateo', 'mensaje', 'Andrea Paredes respondió tu consulta', '“Hola, Mateo. Es individual. Recuerda incluir la interpretación de resultados.”', '2026-11-27T16:40:00-05:00', '/alumno/mensajes'),
    notification('u-alu-mateo', 'tarea', 'Nuevo material en Matemática', 'Se publicó la guía de estudio del IV bimestre.', '2026-11-22T10:30:00-05:00', '/alumno/cursos', true),
    notification('u-alu-mateo', 'nota', 'Promedio actualizado en Matemática', 'Tu promedio del curso es 17.5.', '2026-11-07T09:00:00-05:00', '/alumno/notas', true),
    notification('u-alu-mateo', 'comunicado', 'Gala de talentos este viernes', 'El ensayo general es el jueves a las 3:00 p. m.', '2026-11-25T12:00:00-05:00', '/alumno/anuncios', true),

    notification('u-fam-lucia', 'pago', 'Pensión de noviembre vencida', 'La pensión de Mateo (S/ 480) venció el 15 de noviembre.', '2026-11-28T09:00:00-05:00', '/familia/pagos'),
    notification('u-fam-lucia', 'nota', 'Nueva nota de Mateo en Matemática', 'Obtuvo 17/20 en el examen del IV bimestre.', '2026-11-26T18:05:00-05:00', '/familia/notas'),
    notification('u-fam-lucia', 'comunicado', 'Tienes comunicados sin leer', 'Matrícula 2027, proyectos finales y charla para familias.', '2026-11-27T08:30:00-05:00', '/familia/comunicados'),
    notification('u-fam-lucia', 'asistencia', 'Inasistencia registrada: Valentina', 'Se registró una falta injustificada el 26 de noviembre.', '2026-11-26T15:10:00-05:00', '/familia/asistencia'),
    notification('u-fam-lucia', 'tramite', 'Autorización pendiente de firma', 'Visita al Museo de Historia Natural · vence el 5 de diciembre.', '2026-11-24T09:20:00-05:00', '/familia/tramites'),
    notification('u-fam-lucia', 'cita', 'Reunión confirmada con Andrea Paredes', 'Miércoles 2 de diciembre a las 5:00 p. m.', '2026-11-25T10:00:00-05:00', '/familia/citas', true),
    notification('u-fam-lucia', 'mensaje', 'Andrea Paredes respondió tu mensaje', 'Revisó las dudas de Mateo sobre funciones cuadráticas.', '2026-11-27T18:15:00-05:00', '/familia/comunicados', true),
    notification('u-fam-lucia', 'pago', 'Pago registrado: pensión de Valentina', 'Se registró el pago de noviembre por S/ 420.', '2026-11-08T12:00:00-05:00', '/familia/pagos', true),

    notification('u-admin-carmen', 'pago', `${overdueCount} pensiones vencidas por cobrar`, `Monto pendiente de regularización: S/ ${overdueLabel}.`, '2026-11-28T09:30:00-05:00', '/admin/finanzas'),
    notification('u-admin-carmen', 'matricula', '18 solicitudes de matrícula 2027', 'La convocatoria permanece abierta hasta el 15 de enero.', '2026-11-27T12:00:00-05:00', '/admin/matricula'),
    notification('u-admin-carmen', 'sistema', 'Cierre del IV bimestre en 19 días', 'Revisa la programación de cierre de notas.', '2026-11-26T10:00:00-05:00', '/admin/anio-escolar'),
    notification('u-admin-carmen', 'comunicado', 'Comunicado enviado a 3 secciones', 'Ceremonia de clausura del año escolar 2026.', '2026-11-25T17:00:00-05:00', '/admin/comunicados', true),
    notification('u-admin-carmen', 'sistema', 'Respaldo de notas completado', 'Se generó el respaldo del III bimestre.', '2026-11-24T23:00:00-05:00', '/admin', true),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return {
    schoolYear,
    admissionRequests,
    sections,
    courses,
    teachers,
    students,
    guardians,
    teachings,
    assessments,
    grades,
    attendance,
    justifications,
    materials,
    courseTasks,
    submissions,
    incidents,
    announcements,
    threads,
    meetings,
    invoices,
    permissionSlips,
    documentRequests,
    scheduleSlots,
    notifications,
  };
}