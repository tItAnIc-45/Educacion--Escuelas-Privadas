/* ============================================================
   PESTAÑA COMUNIDAD · filtro de «Momentos de nuestra comunidad»
   Cada <article class="cm-moment"> lleva data-cat con su categoría.
   ============================================================ */
(() => {
  "use strict";
  const botones = [...document.querySelectorAll(".cm-filter")];
  const momentos = [...document.querySelectorAll(".cm-moment")];
  const estado = document.getElementById("cmEstado");
  if (!botones.length || !momentos.length) return;

  function filtrar(cat) {
    let visibles = 0;
    momentos.forEach(m => {
      const ver = cat === "todos" || m.dataset.cat === cat;
      m.hidden = !ver;
      if (ver) visibles++;
    });
    botones.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === cat)));
    if (estado) estado.textContent = visibles === 1 ? "1 momento visible" : `${visibles} momentos visibles`;
  }

  botones.forEach(b => b.addEventListener("click", () => filtrar(b.dataset.filter)));
})();
