/* ============================================================
   INTRANET · lógica de demostración
   No envía datos a ningún servidor. La sesión dura mientras la
   pestaña esté abierta (sessionStorage).
   ============================================================ */
(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const loginView = $("loginView");
  const appView = $("intranetApp");
  if (!loginView || !appView) return;

  const SESSION_KEY = "isaac-newton-intranet-demo";
  const READ_KEY = "isaac-newton-intranet-leidos";
  const DEMO_EMAIL = "familia@isaacnewton.edu.pe";
  const DEMO_PASSWORD = "newton2027";

  const profiles = {
    apoderado: { name: "Lucía Salazar", role: "Apoderada · 5.º A", firstName: "Lucía", initials: "LS",
      summary: "Este es el resumen de <strong>Mateo Rivas Salazar</strong>, 5.º grado · Sección A." },
    estudiante: { name: "Mateo Rivas Salazar", role: "Estudiante · 5.º A", firstName: "Mateo", initials: "MR",
      summary: "Este es tu resumen de <strong>5.º grado · Sección A</strong>. ¡Sigue así!" },
    docente: { name: "Andrea Paredes", role: "Docente · Tutoría 5.º A", firstName: "Andrea", initials: "AP",
      summary: "Vista de tutoría: resumen del estudiante <strong>Mateo Rivas Salazar</strong>, 5.º A." }
  };

  /* ----- Pagos del año (una sola fuente de datos) ----- */
  const MESES = ["Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const payments = [
    { concept: "Matrícula", period: "2026", title: "Matrícula 2026", amount: 480, status: "Pagado", due: "12 feb 2026" },
    ...MESES.map((mes, i) => ({
      concept: "Pensión", period: mes, title: `Pensión de ${mes.toLowerCase()}`, amount: 620,
      status: mes === "Diciembre" ? "Pendiente" : "Pagado",
      due: `05 ${mes.slice(0, 3).toLowerCase()} 2026`
    }))
  ];
  const soles = n => "S/ " + n.toLocaleString("es-PE", { minimumFractionDigits: 2 });

  const form = $("loginForm");
  const perfil = $("perfil");
  const usuario = $("usuario");
  const clave = $("clave");
  const errorUsuario = $("error-usuario");
  const errorClave = $("error-clave");
  const loginError = $("loginError");
  const togglePassword = $("togglePassword");

  const panels = [...document.querySelectorAll(".ix-panel")];
  const panelButtons = [...document.querySelectorAll(".ix-menu [data-panel]")];
  const sidebar = $("intranetSidebar");
  const sidebarBackdrop = $("sidebarBackdrop");
  const intranetMenuBtn = $("intranetMenuBtn");
  const announcements = [...document.querySelectorAll("[data-announcement]")];
  const paymentDialog = $("paymentDialog");
  const toast = $("intranetToast");
  let toastTimer;

  /* ===== Utilidades ===== */
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
  }
  const store = {
    get(area, key) { try { return JSON.parse(window[area].getItem(key) || "null"); } catch { return null; } },
    set(area, key, value) { try { window[area].setItem(key, JSON.stringify(value)); } catch { /* sin almacenamiento */ } },
    del(area, key) { try { window[area].removeItem(key); } catch { /* sin almacenamiento */ } }
  };
  const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };
  const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

  /* ===== Fecha de hoy y día en el horario ===== */
  const hoy = new Date();
  const fecha = new Intl.DateTimeFormat("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(hoy);
  setText("todayLabel", fecha.charAt(0).toUpperCase() + fecha.slice(1));
  const dia = hoy.getDay(); // 0 domingo … 6 sábado
  const nombres = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  setText("todayName", dia >= 1 && dia <= 5 ? nombres[dia] : "fin de semana");
  if (dia >= 1 && dia <= 5) {
    document.querySelectorAll("#scheduleTable tr").forEach(tr => {
      const celdas = [...tr.children];
      if (celdas.length === 6) celdas[dia].classList.add("is-today");
    });
  }

  /* ===== Tabla de pagos ===== */
  const paymentsBody = $("paymentsBody");
  if (paymentsBody) {
    payments.forEach((p, i) => {
      const tr = document.createElement("tr");
      const ok = p.status === "Pagado";
      tr.innerHTML = `<td><strong></strong></td><td></td><td></td>
        <td><span class="ix-status ${ok ? "ix-status--ok" : "ix-status--pending"}"></span></td><td></td>
        <td><button class="ix-action" type="button" data-payment="${i}">Detalle</button></td>`;
      const td = tr.querySelectorAll("td");
      td[0].firstChild.textContent = p.concept;
      td[1].textContent = p.period;
      td[2].textContent = soles(p.amount);
      td[3].firstChild.textContent = p.status;
      td[4].textContent = p.due;
      tr.querySelector("button").setAttribute("aria-label", `Ver detalle: ${p.title}`);
      paymentsBody.appendChild(tr);
    });
  }

  /* ===== Sesión ===== */
  function applyProfile(key) {
    const data = profiles[key] || profiles.apoderado;
    ["profileName", "topName"].forEach(id => setText(id, data.name));
    ["profileRole", "topRole"].forEach(id => setText(id, data.role));
    ["profileAvatar", "topAvatar"].forEach(id => setText(id, data.initials));
    setText("welcomeName", data.firstName);
    const welcome = $("welcomeText");
    if (welcome) welcome.innerHTML = data.summary; // texto fijo definido arriba, no viene del usuario
  }

  function enterApp(key, panel = "resumen") {
    applyProfile(key);
    loginView.hidden = true;
    appView.hidden = false;
    showPanel(panel, false);
    window.scrollTo({ top: 0, behavior: smooth() });
  }

  function leaveApp() {
    store.del("sessionStorage", SESSION_KEY);
    appView.hidden = true;
    loginView.hidden = false;
    closeSidebar();
    form.reset();
    clearErrors();
    history.replaceState(null, "", location.pathname);
    window.scrollTo({ top: 0, behavior: smooth() });
    showToast("Sesión cerrada. Vuelve a ingresar cuando quieras.");
    usuario.focus({ preventScroll: true });
  }

  function login(key) {
    store.set("sessionStorage", SESSION_KEY, { profile: key, at: Date.now() });
    enterApp(key);
    showToast(`Hola, ${(profiles[key] || profiles.apoderado).firstName}. Entraste al entorno de demostración.`);
  }

  /* ===== Validación del acceso ===== */
  function clearErrors() {
    errorUsuario.textContent = "";
    errorClave.textContent = "";
    usuario.removeAttribute("aria-invalid");
    clave.removeAttribute("aria-invalid");
    loginError.textContent = "";
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    clearErrors();
    const userValue = usuario.value.trim().toLowerCase();
    const passValue = clave.value;
    let first = null;
    if (!userValue) {
      usuario.setAttribute("aria-invalid", "true");
      errorUsuario.textContent = "Ingresa tu correo institucional.";
      first = usuario;
    }
    if (!passValue) {
      clave.setAttribute("aria-invalid", "true");
      errorClave.textContent = "Ingresa tu contraseña.";
      first = first || clave;
    }
    if (first) { first.focus(); return; }
    if (userValue !== DEMO_EMAIL || passValue !== DEMO_PASSWORD) {
      loginError.textContent = "Correo o contraseña incorrectos. Usa la cuenta demo indicada debajo del formulario.";
      clave.select();
      return;
    }
    login(perfil.value);
  });

  [usuario, clave].forEach(input => input.addEventListener("input", () => {
    input.removeAttribute("aria-invalid");
    (input === usuario ? errorUsuario : errorClave).textContent = "";
    loginError.textContent = "";
  }));

  $("demoLogin").addEventListener("click", () => {
    usuario.value = DEMO_EMAIL;
    clave.value = DEMO_PASSWORD;
    clearErrors();
    login(perfil.value);
  });

  togglePassword.addEventListener("click", () => {
    const showing = clave.type === "text";
    clave.type = showing ? "password" : "text";
    togglePassword.textContent = showing ? "Mostrar" : "Ocultar";
    togglePassword.setAttribute("aria-pressed", String(!showing));
  });

  /* ===== Navegación entre módulos ===== */
  function showPanel(name, moveFocus = true) {
    const target = $(`panel-${name}`);
    if (!target) return;
    panels.forEach(panel => { panel.hidden = panel !== target; });
    panelButtons.forEach(button => {
      const active = button.dataset.panel === name;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    setText("panelTitle", target.dataset.title || "Mi panel");
    setText("panelKicker", target.dataset.kicker || "");
    document.title = `${target.dataset.title || "Intranet"} | Intranet Isaac Newton`;
    history.replaceState(null, "", name === "resumen" ? location.pathname : `#${name}`);
    closeSidebar();
    if (moveFocus) {
      $("panelTitle").focus({ preventScroll: true });
      if (window.scrollY > 200) window.scrollTo({ top: 0, behavior: smooth() });
    }
  }
  panelButtons.forEach(b => b.addEventListener("click", () => showPanel(b.dataset.panel)));
  document.querySelectorAll("[data-goto-panel]").forEach(b => b.addEventListener("click", () => showPanel(b.dataset.gotoPanel)));

  /* ===== Menú lateral en móvil ===== */
  function openSidebar() {
    sidebar.classList.add("is-open");
    sidebarBackdrop.hidden = false;
    intranetMenuBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("ix-no-scroll");
    sidebar.querySelector(".ix-menu .is-active")?.focus();
  }
  function closeSidebar() {
    if (!sidebar.classList.contains("is-open")) return;
    sidebar.classList.remove("is-open");
    sidebarBackdrop.hidden = true;
    intranetMenuBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("ix-no-scroll");
  }
  intranetMenuBtn.addEventListener("click", () => (sidebar.classList.contains("is-open") ? closeSidebar() : openSidebar()));
  $("sidebarClose").addEventListener("click", () => { closeSidebar(); intranetMenuBtn.focus(); });
  sidebarBackdrop.addEventListener("click", closeSidebar);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && sidebar.classList.contains("is-open")) { closeSidebar(); intranetMenuBtn.focus(); }
  });

  $("logoutBtn").addEventListener("click", leaveApp);
  $("logoutBtnSide").addEventListener("click", leaveApp);

  /* ===== Comunicados (el estado de lectura se recuerda) ===== */
  const miniItems = [...document.querySelectorAll("#newsMini [data-ref]")];
  function updateUnread() {
    const total = announcements.filter(a => a.classList.contains("is-unread")).length;
    const badge = $("unreadBadge");
    if (badge) { badge.lastChild.textContent = String(total); badge.hidden = total === 0; }
    setText("statUnread", String(total));
    setText("unreadCount", String(total));
    miniItems.forEach(li => {
      const unread = announcements[+li.dataset.ref]?.classList.contains("is-unread");
      li.querySelector(".ix-dot").classList.toggle("is-read", !unread);
      li.querySelector(".ix-state").textContent = unread ? "Sin leer" : "Leído";
    });
    store.set("localStorage", READ_KEY, announcements.map(a => !a.classList.contains("is-unread")));
  }

  const leidos = store.get("localStorage", READ_KEY);
  if (Array.isArray(leidos)) announcements.forEach((a, i) => { if (leidos[i]) a.classList.remove("is-unread"); });

  announcements.forEach(article => {
    const head = article.querySelector(".ix-announcement__head");
    const body = article.querySelector(".ix-announcement__body");
    const toggle = article.querySelector(".ix-announcement__toggle");
    head.addEventListener("click", () => {
      const isOpen = head.getAttribute("aria-expanded") === "true";
      head.setAttribute("aria-expanded", String(!isOpen));
      body.hidden = isOpen;
      toggle.textContent = isOpen ? "+" : "−";
      if (!isOpen && article.classList.contains("is-unread")) {
        article.classList.remove("is-unread");
        updateUnread();
      }
    });
  });

  $("markAllRead").addEventListener("click", () => {
    if (!announcements.some(a => a.classList.contains("is-unread"))) return showToast("No tienes comunicados pendientes.");
    announcements.forEach(a => a.classList.remove("is-unread"));
    updateUnread();
    showToast("Todos los comunicados fueron marcados como leídos.");
  });
  updateUnread();

  /* ===== Detalle de pagos ===== */
  let lastTrigger = null;
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-payment]");
    if (!button || !paymentDialog) return;
    const p = payments[+button.dataset.payment];
    lastTrigger = button;
    setText("paymentTitle", p.title);
    setText("paymentPeriod", p.concept === "Matrícula" ? "Año escolar 2026" : `${p.period} 2026`);
    setText("paymentAmount", soles(p.amount));
    setText("paymentStatus", p.status);
    setText("paymentDue", p.due);
    if (typeof paymentDialog.showModal === "function") paymentDialog.showModal();
    else paymentDialog.setAttribute("open", "");
  });
  const closePayment = () => {
    if (typeof paymentDialog.close === "function") paymentDialog.close();
    else paymentDialog.removeAttribute("open");
  };
  $("closePayment").addEventListener("click", closePayment);
  paymentDialog.addEventListener("click", e => { if (e.target === paymentDialog) closePayment(); });
  paymentDialog.addEventListener("close", () => lastTrigger?.focus());

  /* ===== Restaurar sesión del prototipo ===== */
  const session = store.get("sessionStorage", SESSION_KEY);
  if (session?.profile) {
    const fromHash = location.hash.slice(1);
    enterApp(session.profile, $(`panel-${fromHash}`) ? fromHash : "resumen");
  } else {
    loginView.hidden = false;
    appView.hidden = true;
  }
})();
