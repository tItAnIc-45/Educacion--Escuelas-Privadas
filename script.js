/* ============================================================
   SCRIPT GENERAL · se carga en todas las páginas
   Menú móvil, submenús, enlace activo, diálogo "Nosotros",
   imágenes faltantes y animación de aparición.
   ============================================================ */
(() => {
  "use strict";

  const header = document.querySelector(".hd");
  const menuBtn = document.getElementById("menuBtn");
  const menu = document.getElementById("menu");
  const dropdowns = [...document.querySelectorAll(".hd-dd")];
  const escritorio = matchMedia("(min-width: 961px)");

  /* ===== Menú móvil ===== */
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    if (!open) closeDropdowns();
  }
  menuBtn?.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  menu?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  escritorio.addEventListener?.("change", () => setMenu(false));

  /* ===== Submenús (Nosotros / Niveles) ===== */
  function setDropdown(dd, open) {
    dd.classList.toggle("is-open", open);
    dd.querySelector(".hd-dd__btn").setAttribute("aria-expanded", String(open));
  }
  function closeDropdowns(except) {
    dropdowns.forEach(dd => { if (dd !== except) setDropdown(dd, false); });
  }
  dropdowns.forEach(dd => {
    const btn = dd.querySelector(".hd-dd__btn");
    btn.addEventListener("click", () => {
      const abrir = !dd.classList.contains("is-open");
      closeDropdowns(dd);
      setDropdown(dd, abrir);
      if (abrir && escritorio.matches) dd.querySelector(".hd-dd__menu a")?.focus();
    });
    // En escritorio también se abren al pasar el ratón
    let timer;
    dd.addEventListener("mouseenter", () => { if (escritorio.matches) { clearTimeout(timer); closeDropdowns(dd); setDropdown(dd, true); } });
    dd.addEventListener("mouseleave", () => { if (escritorio.matches) timer = setTimeout(() => setDropdown(dd, false), 180); });
    // Al salir con Tab del submenú, se cierra
    dd.addEventListener("focusout", e => { if (escritorio.matches && !dd.contains(e.relatedTarget)) setDropdown(dd, false); });
  });
  document.addEventListener("click", e => { if (!e.target.closest(".hd-dd")) closeDropdowns(); });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const abierto = dropdowns.find(dd => dd.classList.contains("is-open"));
    if (abierto) { setDropdown(abierto, false); abierto.querySelector(".hd-dd__btn").focus(); return; }
    if (menu?.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
  });

  /* ===== Sombra de la cabecera al desplazarse ===== */
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ===== Enlace activo según la sección visible (solo en Inicio) ===== */
  const enInicio = document.body.classList.contains("home-page");
  if (enInicio && menu && "IntersectionObserver" in window) {
    const links = [...menu.querySelectorAll(':scope > a[href*="#"]')];
    const activar = id => links.forEach(l => {
      const actual = l.hash === "#" + id;
      l.classList.toggle("active", actual);
      if (actual) l.setAttribute("aria-current", "location"); else l.removeAttribute("aria-current");
    });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) activar(entry.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id], footer[id]").forEach(s => observer.observe(s));
  }

  /* ===== Imágenes: si falta un archivo se muestra un recuadro =====
     Si en una sección con data-hide-if-empty no carga ninguna foto,
     la sección completa se oculta (útil para las galerías). */
  document.querySelectorAll(".media img").forEach(img => {
    const marcar = () => {
      img.parentElement.classList.add("no-img");
      const seccion = img.closest("[data-hide-if-empty]");
      if (seccion && [...seccion.querySelectorAll(".media img")].every(i => i.parentElement.classList.contains("no-img"))) {
        seccion.hidden = true;
      }
    };
    img.addEventListener("error", marcar);
    if (img.complete && img.naturalWidth === 0) marcar();
  });

  /* ===== Diálogo "Misión, visión y valores" ===== */
  const aboutDialog = document.getElementById("aboutDialog");
  const openAbout = document.getElementById("openAbout");
  if (aboutDialog && openAbout) {
    const cerrar = () => (typeof aboutDialog.close === "function" ? aboutDialog.close() : aboutDialog.removeAttribute("open"));
    openAbout.addEventListener("click", () => {
      if (typeof aboutDialog.showModal === "function") aboutDialog.showModal();
      else aboutDialog.setAttribute("open", "");
    });
    document.getElementById("closeAbout")?.addEventListener("click", cerrar);
    aboutDialog.addEventListener("click", e => { if (e.target === aboutDialog) cerrar(); });
    aboutDialog.addEventListener("close", () => openAbout.focus());
  }

  /* ===== Animación de aparición al desplazarse ===== */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 4) * 70}ms`;
      io.observe(el);
    });
  } else {
    reveals.forEach(el => el.classList.add("is-visible"));
  }

  /* ===== Acceso a la nueva intranet =====
     Si el sitio se sirve por HTTP, el enlace relativo abre la versión
     compilada en «intranet-app/». Si se abre como archivo (file://), el
     bundle de React no puede ejecutarse desde una carpeta, así que se
     abre el servidor de desarrollo de la intranet. */
  document.addEventListener("click", (e) => {
    const enlace = e.target.closest?.('a[href^="intranet-app"]');
    if (!enlace || window.location.protocol !== "file:") return;
    e.preventDefault();
    window.location.href = "http://localhost:5173/";
  });
})();
