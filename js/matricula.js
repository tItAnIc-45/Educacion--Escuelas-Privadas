/* ============================================================
   MATRÍCULAS 2027 · formulario de solicitud preliminar
   Valida los datos, muestra un resumen imprimible y guarda un
   borrador en el navegador. No envía nada a ningún servidor.
   ============================================================ */
"use strict";

(() => {
  const form = document.getElementById("matriculaForm");
  if (!form) return;

  const $ = id => document.getElementById(id);
  const nivel = $("nivel");
  const grado = $("grado");
  const resumen = $("resumenSolicitud");
  const resumenDatos = $("resumenDatos");
  const estado = $("estadoFormulario");
  const BORRADOR = "isaac-newton-matricula-borrador";

  const grados = {
    Inicial: ["3 años", "4 años", "5 años"],
    Primaria: ["1.º grado", "2.º grado", "3.º grado", "4.º grado", "5.º grado", "6.º grado"],
    Secundaria: ["1.º año", "2.º año", "3.º año", "4.º año", "5.º año"]
  };
  const mensajes = {
    nivel: "Selecciona el nivel educativo.",
    grado: "Selecciona el grado solicitado.",
    estudiante: "Escribe nombres y apellidos del estudiante.",
    apoderado: "Escribe nombres y apellidos del apoderado.",
    parentesco: "Selecciona el vínculo con el estudiante.",
    telefono: "Ingresa un celular válido de 9 dígitos (puedes anteponer +51).",
    correo: "Ingresa un correo válido, por ejemplo nombre@correo.com."
  };
  const obligatorios = Object.keys(mensajes);
  const todos = [...obligatorios, "procedencia", "comentario"];

  /* ----- Grados según el nivel ----- */
  function actualizarGrados(valorPrevio = "") {
    const lista = grados[nivel.value] || [];
    grado.replaceChildren(new Option(lista.length ? "Selecciona un grado" : "Primero selecciona un nivel", ""));
    lista.forEach(v => grado.add(new Option(v, v)));
    grado.disabled = lista.length === 0;
    if (lista.includes(valorPrevio)) grado.value = valorPrevio;
  }

  /* ----- Validación ----- */
  function esValido(id) {
    const valor = $(id).value.trim();
    if (id === "estudiante" || id === "apoderado") {
      // Al menos dos palabras de dos letras (nombre y apellido)
      return valor.split(/\s+/).filter(p => p.length >= 2).length >= 2;
    }
    if (id === "telefono") {
      if (!/^[\d\s()+-]+$/.test(valor)) return false;
      const cifras = valor.replace(/\D/g, "").replace(/^51(?=\d{9}$)/, "");
      return cifras.length >= 9 && cifras.length <= 15;
    }
    if (id === "correo") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor);
    return Boolean(valor);
  }

  function marcar(id, ok) {
    const el = $(id);
    const caja = el.closest(".adm-field");
    if (ok) {
      el.removeAttribute("aria-invalid");
      $(`error-${id}`).textContent = "";
    } else {
      el.setAttribute("aria-invalid", "true");
      $(`error-${id}`).textContent = mensajes[id];
    }
    caja?.classList.toggle("is-valid", ok);
  }

  function limpiar(id) {
    $(id).removeAttribute("aria-invalid");
    $(`error-${id}`).textContent = "";
    $(id).closest(".adm-field")?.classList.remove("is-valid");
  }

  /* ----- Barra de progreso ----- */
  function progreso() {
    const listos = obligatorios.filter(esValido).length;
    $("progresoBarra").style.width = `${(listos / obligatorios.length) * 100}%`;
    $("progresoTexto").textContent = listos === obligatorios.length
      ? "¡Todo listo! Ya puedes revisar tu solicitud."
      : `${listos} de ${obligatorios.length} campos obligatorios completos`;
  }

  /* ----- Borrador en el navegador ----- */
  function guardar() {
    try {
      const datos = Object.fromEntries(todos.map(id => [id, $(id).value]));
      localStorage.setItem(BORRADOR, JSON.stringify(datos));
    } catch { /* sin almacenamiento: el formulario funciona igual */ }
  }
  function restaurar() {
    try {
      const datos = JSON.parse(localStorage.getItem(BORRADOR) || "null");
      if (!datos) return false;
      todos.forEach(id => { if (id !== "grado" && typeof datos[id] === "string") $(id).value = datos[id]; });
      actualizarGrados(datos.grado);
      return true;
    } catch { return false; }
  }
  function borrar() { try { localStorage.removeItem(BORRADOR); } catch { /* nada */ } }

  function ocultarResumen() {
    resumen.hidden = true;
    estado.textContent = "";
  }

  /* ----- Eventos de los campos ----- */
  nivel.addEventListener("change", () => {
    actualizarGrados();
    limpiar("grado");
  });

  todos.forEach(id => {
    const el = $(id);
    const evento = el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(evento, () => {
      if (obligatorios.includes(id) && el.hasAttribute("aria-invalid")) marcar(id, esValido(id));
      ocultarResumen();
      progreso();
      guardar();
    });
    // Al salir de un campo ya escrito, se valida para avisar a tiempo
    if (obligatorios.includes(id)) {
      el.addEventListener("blur", () => { if (el.value.trim()) marcar(id, esValido(id)); });
    }
  });

  /* ----- Resumen ----- */
  function dato(etiqueta, valor, ancho) {
    const bloque = document.createElement("div");
    if (ancho) bloque.className = "is-wide";
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = etiqueta;
    dd.textContent = valor;
    bloque.append(dt, dd);
    return bloque;
  }

  function filas() {
    const v = id => $(id).value.trim();
    const lista = [
      ["Año escolar", "2027"],
      ["Nivel educativo", `Educación ${v("nivel")}`],
      ["Grado solicitado", v("grado")],
      ["Estudiante", v("estudiante")],
      ["Colegio de procedencia", v("procedencia") || "—"],
      ["Padre, madre o apoderado", v("apoderado")],
      ["Vínculo", v("parentesco")],
      ["Celular", v("telefono")],
      ["Correo", v("correo")]
    ];
    if (v("comentario")) lista.push(["Consulta o comentario", v("comentario"), true]);
    return lista;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const malos = obligatorios.filter(id => { const ok = esValido(id); marcar(id, ok); return !ok; });
    if (malos.length) {
      resumen.hidden = true;
      estado.textContent = malos.length === 1
        ? "Revisa el campo señalado para continuar."
        : `Revisa los ${malos.length} campos señalados para continuar.`;
      $(malos[0]).focus();
      return;
    }
    estado.textContent = "";
    resumenDatos.replaceChildren(...filas().map(([e, v, w]) => dato(e, v, w)));
    resumen.hidden = false;
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    resumen.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
    resumen.focus({ preventScroll: true });
  });

  form.addEventListener("reset", () => {
    setTimeout(() => {
      actualizarGrados();
      obligatorios.forEach(limpiar);
      ocultarResumen();
      borrar();
      progreso();
      nivel.focus();
    }, 0);
  });

  $("editarResumen").addEventListener("click", () => {
    resumen.hidden = true;
    $("solicitud").scrollIntoView({ behavior: "smooth", block: "start" });
    nivel.focus({ preventScroll: true });
  });
  $("imprimirResumen").addEventListener("click", () => window.print());

  $("copiarResumen").addEventListener("click", async e => {
    const texto = "Solicitud de matrícula 2027 · IEP Isaac Newton School\n\n" +
      filas().map(([etq, val]) => `${etq}: ${val}`).join("\n");
    const boton = e.currentTarget;
    try {
      await navigator.clipboard.writeText(texto);
      boton.textContent = "¡Copiado!";
    } catch {
      boton.textContent = "No se pudo copiar";
    }
    setTimeout(() => { boton.textContent = "Copiar resumen"; }, 2200);
  });

  /* ----- Inicio: borrador guardado o nivel desde la URL (?nivel=Primaria) ----- */
  const restaurado = restaurar();
  const desdeURL = new URLSearchParams(location.search).get("nivel");
  if (desdeURL && grados[desdeURL] && nivel.value !== desdeURL) {
    nivel.value = desdeURL;
    actualizarGrados();
  }
  if (restaurado) estado.textContent = "";
  progreso();
})();
