# Colegio Isaac Newton · Sitio web (prototipo)

Abre `index.html` en el navegador. No necesita servidor ni instalación.

## Estructura de carpetas
```
isaac-newton/
├── index.html                 ← Inicio (única página en la raíz; es la que se abre primero)
├── LEEME.md
├── paginas/
│   ├── nosotros/              nosotros · identidad · locales
│   ├── propuesta-educativa/   propuesta-educativa · inicial · primaria · secundaria
│   ├── comunidad/             vida-escolar · deportes · familias
│   ├── admision/              matricula · requisitos · pagos · preguntas
│   └── contacto/              contacto
├── css/                       styles.css (diseño general) + un CSS por módulo
├── js/                        script.js (general) · comunidad.js · matricula.js · contacto.js
├── images/                    fotos y escudo
├── intranet/                  código fuente de la intranet (React)
└── intranet-app/              intranet compilada (la que abre el botón «Intranet»)
```
Las rutas de los enlaces ya están ajustadas a esta estructura (desde `paginas/…` se sube con `../../`). `intranet/` e `intranet-app/` se dejan con esos nombres porque el comando `npm run build:site` compila hacia `intranet-app/`.

## Cómo está organizado
Cada **módulo** tiene un menú desplegable, y **cada opción del menú es una pestaña (página) propia**.
Por ejemplo, el módulo Comunidad tiene tres pestañas: Vida escolar, Deportes y Familias.
Debajo de la cabecera, cada página muestra la barra de pestañas de su módulo para pasar de una a otra.

| Módulo | Responsable | Pestañas (página · nombre) | Estilos / script propios |
|---|---|---|---|
| Inicio | Josué Caleb Yovera | `index.html` · Inicio | `inicio.css` |
| Nosotros | Héctor Soria | `nosotros.html` · Quiénes somos<br>`identidad.html` · Misión, visión y valores<br>`locales.html` · Nuestros locales | `nosotros.css` |
| Propuesta educativa | Stiven Huallpatuero | `propuesta-educativa.html` · Nuestra propuesta<br>`inicial.html` · Inicial<br>`primaria.html` · Primaria<br>`secundaria.html` · Secundaria | `propuesta.css` |
| Comunidad | Josué Hinostroza | `vida-escolar.html` · Vida escolar<br>`deportes.html` · Deportes<br>`familias.html` · Familias | `comunidad.css`, `comunidad.js` |
| Admisión 2027 | José Lozada | `matricula.html` · Solicitud de matrícula<br>`requisitos.html` · Requisitos y cronograma<br>`pagos.html` · Pensiones y pagos<br>`preguntas.html` · Preguntas frecuentes | `matricula.css`, `matricula.js` |
| Contacto | — | `contacto.html` · Canales de atención, horario y ubicación (enlace «Contacto» de la cabecera) | `css/contacto-pagina.css` |

Dentro de cada página, el bloque `<main>` empieza con un comentario que dice el módulo, la pestaña y el responsable.

## Fotos del Facebook del colegio (IMPORTANTE)
Todas las fotos deben salir del Facebook oficial: https://www.facebook.com/IsaacNewtonSchool/

1. Abre la publicación en Facebook, abre la foto y descárgala.
2. Guárdala en la carpeta `images/` (en la raíz del proyecto) con el **nombre exacto** que aparece abajo (minúsculas, sin tildes ni espacios, terminado en `.jpg`).
3. Recarga la página: el recuadro con el nombre del archivo se reemplaza solo por la foto.

Mientras una foto falte, la página muestra un recuadro rayado con el nombre del archivo que va ahí.
Las fotos que ya estaban en `images/` (compendios, simulacro, examen de suficiencia, visita a la UPN, fútbol, vóley, básquet, natación y el afiche de Admisión) también son del colegio y ya están colocadas.

### Fotos pendientes por pestaña

**deportes.html**
- `images/deportes-1.jpg` — Campeonato de fútbol
- `images/deportes-2.jpg` — Partido de vóley
- `images/deportes-3.jpg` — Equipo de básquet
- `images/deportes-4.jpg` — Competencia de natación
- `images/deportes-5.jpg` — Premiación
- `images/deportes-6.jpg` — Clase de educación física

**familias.html**
- `images/familias-1.jpg` — Escuela de padres
- `images/familias-2.jpg` — Reunión con tutores
- `images/familias-3.jpg` — Actividad con las familias

**inicial.html**
- `images/inicial-1.jpg` — Foto de Inicial
- `images/inicial-2.jpg` — Foto de Inicial
- `images/inicial-3.jpg` — Foto de Inicial
- `images/inicial-4.jpg` — Foto de Inicial
- `images/inicial-5.jpg` — Foto de Inicial
- `images/inicial-6.jpg` — Foto de Inicial

**locales.html**
- `images/locales-1.jpg` — Fachada del local principal
- `images/locales-2.jpg` — Fachada de la Sede Inicial
- `images/locales-3.jpg` — Aulas
- `images/locales-4.jpg` — Coliseo deportivo
- `images/locales-5.jpg` — Patio
- `images/locales-6.jpg` — Otros ambientes

**nosotros.html**
- `images/nosotros-1.jpg` — Equipo docente
- `images/nosotros-2.jpg` — Aniversario del colegio
- `images/nosotros-3.jpg` — Promoción de egresados

**primaria.html**
- `images/primaria-1.jpg` — Foto de Primaria
- `images/primaria-2.jpg` — Foto de Primaria
- `images/primaria-3.jpg` — Foto de Primaria
- `images/primaria-4.jpg` — Foto de Primaria
- `images/primaria-5.jpg` — Foto de Primaria
- `images/primaria-6.jpg` — Foto de Primaria

**secundaria.html**
- `images/secundaria-1.jpg` — Foto de Secundaria
- `images/secundaria-2.jpg` — Foto de Secundaria
- `images/secundaria-3.jpg` — Foto de Secundaria
- `images/secundaria-4.jpg` — Foto de Secundaria
- `images/secundaria-5.jpg` — Foto de Secundaria
- `images/secundaria-6.jpg` — Foto de Secundaria

**vida-escolar.html**
- `images/vida-escolar-1.jpg` — Actuación por el Día de la Madre
- `images/vida-escolar-2.jpg` — Desfile o Fiestas Patrias
- `images/vida-escolar-3.jpg` — Feria de ciencias
- `images/vida-escolar-4.jpg` — Día del Maestro
- `images/vida-escolar-5.jpg` — Paseo o visita de estudio
- `images/vida-escolar-6.jpg` — Clausura del año

Si quieres cambiar qué foto va en un espacio, edita el texto `data-label` y el `alt` de esa foto en el HTML.

## Reglas de diseño (para todos)
- **Colores, tipografía, botones, cabecera, pie y barra de pestañas** viven en `css/styles.css`. Úsalos, no los copies: `var(--ink)`, `var(--gold)`, `.btn`, `.eyebrow`, `.heading`, `.sec`, `.card`, `.pillars`, `.cta-band`, `.fb-gallery`…
- Usa el **prefijo de tu módulo** en las clases nuevas: `.in-` (Inicio), `.nv-` (Nosotros), `.pe-` (Propuesta), `.cm-` (Comunidad), `.adm-` (Admisión).
- Componentes compartidos: pestañas internas `.tabs` con `data-tabs` (lógica en `js/script.js`), preguntas desplegables `.faq` y galerías `.fb-gallery`.
- La **cabecera, la barra de pestañas y el pie son iguales en todas las páginas**. Si agregas una pestaña nueva a tu módulo, agrégala en el menú, en la barra de pestañas y en el pie de **todas** las páginas.
- Cada módulo tiene su color en `--nivel` (en la etiqueta `<body>`): azul en Nosotros, dorado en Propuesta, verde en Comunidad.

## Datos que hay que confirmar con el colegio
Busca `NOTA DEL EQUIPO` en los archivos. Los principales:
- **Dirección y teléfono** (pie, Nuestros locales, Inicio, Admisión): tomados del afiche `images/inicio.jpg` — Pasaje Primavera 298, Sede Inicial Jr. Primavera 390, matrículas 950 359 468.
- **Cronograma, requisitos y montos de Admisión**: son referenciales; faltan fechas, lista oficial y montos.
- **Áreas curriculares**: basadas en el Currículo Nacional (MINEDU); faltan talleres propios.
- **Calendario de Vida escolar**: referencial.
- **Misión, visión y valores**: textos propuestos, sin validar.
- **WhatsApp y correo** de los botones flotantes: escribirlos al inicio de `contacto.js`.

## Intranet nueva (React)
El botón **Intranet** de la cabecera (y los enlaces del pie) abren la nueva intranet:

- Servido por HTTP (Live Server, etc.): abre la versión compilada en `intranet-app/`.
- Abierto como archivo (`file://`): abre `http://localhost:5173/`, así que antes ejecuta `cd intranet && npm install && npm run dev`.

Para regenerar la versión compilada tras un cambio: `cd intranet && npm run build:site`.

### Acceso de demostración
La clave para todos los perfiles es `newton2027`. En la pantalla de acceso también puedes entrar con un clic a cualquiera de estos perfiles:

| Perfil | Correo | Qué incluye |
|---|---|---|
| Docente | `docente@isaacnewton.edu.pe` | Asistencia, libreta ponderada, tareas y retroalimentación, materiales, incidencias, mensajes y horario |
| Alumno | `alumno@isaacnewton.edu.pe` | Cursos y materiales, agenda con subida de tareas, notas con retroalimentación, horario, mensajes y anuncios |
| Familia | `familia@isaacnewton.edu.pe` | Libreta imprimible o en PDF, asistencias y justificaciones, pagos simulados, tareas y conducta, comunicados, mensajes, citas y trámites |
| Administración | `direccion@isaacnewton.edu.pe` | Cierre y publicación de bimestres, admisión y matrícula 2027, asignación de cursos y horarios con detección de cruces, finanzas y morosidad, comunicados con seguimiento de lectura |

La intranet funciona sin backend: los datos se generan de forma determinista y los cambios se guardan en `localStorage`. Para volver al estado inicial, entra a **Mi perfil → Restablecer datos demo**.

## Estilos y scripts
- `css/styles.css`: todo el diseño general (colores en `:root`), cabecera, barra de pestañas, pie y componentes compartidos.
- `css/inicio.css`, `nosotros.css`, `propuesta.css`, `comunidad.css`, `matricula.css`: solo lo propio de cada módulo.
- `css/contacto.css` + `js/contacto.js`: botones flotantes de Facebook, WhatsApp y correo.
- `js/script.js`: menú, submenús, barra de pestañas, pestañas internas, fotos faltantes y animaciones.
- `js/comunidad.js` (filtro de Vida escolar) y `js/matricula.js` (formulario): lógica de cada página.
- `css/contacto-pagina.css`: componentes de la página de Contacto.

## Notas del módulo Nosotros
Las galerías sin foto usan imágenes ya incluidas en el proyecto y `locales.html` tiene un selector de mapa para ambas sedes (los mapas requieren internet). Validar misión, visión, direcciones, teléfono y autorización de imágenes con el colegio antes de publicar.
