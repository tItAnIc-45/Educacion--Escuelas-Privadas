/* ============================================================
   BOTONES FLOTANTES DE CONTACTO (Facebook, WhatsApp y correo)
   Completa aquí SOLO los datos reales del colegio.
   Mientras WhatsApp o el correo estén vacíos, sus paneles
   ofrecen escribir por Facebook Messenger en su lugar.
   ============================================================ */
const CONTACTO = {
  facebook: "https://www.facebook.com/IsaacNewtonSchool/",
  messenger: "https://m.me/IsaacNewtonSchool",
  whatsapp: "",   // Código de país + número, sin + ni espacios. Ej.: "51987654321"
  email: "",      // Correo oficial del colegio
  mensajeInicial: "Hola, quisiera información sobre el colegio Isaac Newton."
};

(function () {
  "use strict";
  const ICONOS = {
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M14 8V6.5c0-.8.2-1.2 1.3-1.2H17V2.2C16.7 2.1 15.7 2 14.6 2 12.1 2 10.5 3.5 10.5 6.2V8H8v3.4h2.5V22H14V11.4h2.7L17 8z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-2.9-.4-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m4 7.5 8 5.5 8-5.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
  };
  const nuevaPestana = ' target="_blank" rel="noopener noreferrer"';
  const alternativa = canal => `<p class="cw-aviso">Muy pronto podrás escribirnos por ${canal}. Mientras tanto, te respondemos por Facebook.</p>
    <a class="cw-send" href="${CONTACTO.messenger}"${nuevaPestana}>Escribir por Messenger</a>`;

  const REDES = [
    { id: "fb", nombre: "Facebook", titulo: "Síguenos en Facebook",
      cuerpo: () => `<p>Entérate de las novedades y mira las fotos de nuestras actividades.</p>
        <a class="cw-send" href="${CONTACTO.facebook}"${nuevaPestana}>Visitar nuestra página</a>
        <a class="cw-link" href="${CONTACTO.messenger}"${nuevaPestana}>o envíanos un mensaje privado →</a>` },
    { id: "wa", nombre: "WhatsApp", titulo: "Escríbenos por WhatsApp",
      cuerpo: () => CONTACTO.whatsapp
        ? `<div class="cw-bubble">¡Hola! 👋 ¿En qué podemos ayudarte?</div>
           <div class="cw-chips" role="group" aria-label="Mensajes sugeridos"><button type="button">Información de admisión 2027</button><button type="button">Conocer los niveles</button><button type="button">Agendar una visita</button></div>
           <label class="sr-only" for="cwMensaje">Tu mensaje</label>
           <textarea class="cw-field" id="cwMensaje" rows="3"></textarea>
           <button type="button" class="cw-send">Abrir WhatsApp</button>`
        : `<div class="cw-bubble">¡Hola! 👋 ¿En qué podemos ayudarte?</div>${alternativa("WhatsApp")}` },
    { id: "mail", nombre: "Correo", titulo: "Envíanos un correo",
      cuerpo: () => CONTACTO.email
        ? `<label class="sr-only" for="cwNombre">Tu nombre</label><input class="cw-field" id="cwNombre" type="text" placeholder="Tu nombre" autocomplete="name">
           <label class="sr-only" for="cwAsunto">Asunto</label><select class="cw-field" id="cwAsunto"><option>Admisión 2027</option><option>Información de niveles</option><option>Otro tema</option></select>
           <label class="sr-only" for="cwTexto">Tu mensaje</label><textarea class="cw-field" id="cwTexto" rows="3" placeholder="Escribe tu mensaje"></textarea>
           <button type="button" class="cw-send">Abrir mi correo</button>`
        : alternativa("correo") }
  ];

  const raiz = document.createElement("div");
  raiz.className = "cw";
  raiz.innerHTML = '<div class="cw-panel" id="cwPanel" role="dialog" aria-modal="false" hidden></div><div class="cw-stack" role="group" aria-label="Contacto rápido"></div>';
  const panel = raiz.querySelector(".cw-panel");
  const pila = raiz.querySelector(".cw-stack");
  let abierto = null;
  let disparador = null;

  function cerrar(devolverFoco) {
    if (!abierto) return;
    panel.hidden = true;
    abierto = null;
    pila.querySelectorAll("button").forEach(b => b.setAttribute("aria-expanded", "false"));
    if (devolverFoco) disparador?.focus();
  }

  function abrir(red, boton) {
    abierto = red.id;
    disparador = boton;
    panel.className = "cw-panel cw-" + red.id;
    panel.setAttribute("aria-label", red.titulo);
    panel.innerHTML = `<div class="cw-head"><span>${ICONOS[red.id]}</span><strong>${red.titulo}</strong><button type="button" class="cw-x" aria-label="Cerrar">×</button></div><div class="cw-body">${red.cuerpo()}</div>`;
    panel.hidden = false;
    panel.querySelector(".cw-x").addEventListener("click", () => cerrar(true));
    boton.setAttribute("aria-expanded", "true");

    const enviar = panel.querySelector("button.cw-send");
    if (red.id === "wa" && enviar) {
      const campo = panel.querySelector("textarea");
      campo.value = CONTACTO.mensajeInicial;
      panel.querySelectorAll(".cw-chips button").forEach(c => c.addEventListener("click", () => {
        campo.value = `Hola, quisiera: ${c.textContent.toLowerCase()}.`;
        campo.focus();
      }));
      enviar.addEventListener("click", () => {
        const texto = campo.value.trim() || CONTACTO.mensajeInicial;
        window.open(`https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
      });
    }
    if (red.id === "mail" && enviar) {
      const nombre = panel.querySelector("#cwNombre"), asunto = panel.querySelector("#cwAsunto"), texto = panel.querySelector("#cwTexto");
      enviar.addEventListener("click", () => {
        if (!texto.value.trim()) { texto.classList.add("cw-error"); texto.focus(); return; }
        const cuerpo = (nombre.value.trim() ? `Soy ${nombre.value.trim()}.\n\n` : "") + texto.value.trim();
        location.href = `mailto:${CONTACTO.email}?subject=${encodeURIComponent(asunto.value)}&body=${encodeURIComponent(cuerpo)}`;
      });
      texto.addEventListener("input", () => texto.classList.remove("cw-error"));
    }
    // El foco pasa al primer elemento útil del panel
    (panel.querySelector(".cw-body :is(textarea, input, a, button)") || panel.querySelector(".cw-x")).focus();
  }

  REDES.forEach(red => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "cw-btn cw-btn--" + red.id;
    b.innerHTML = ICONOS[red.id] + '<span class="cw-tip" aria-hidden="true">' + red.nombre + "</span>";
    b.setAttribute("aria-label", "Contacto por " + red.nombre);
    b.setAttribute("aria-expanded", "false");
    b.setAttribute("aria-controls", "cwPanel");
    b.addEventListener("click", e => {
      e.stopPropagation();
      if (abierto === red.id) return cerrar(false);
      cerrar(false);
      abrir(red, b);
    });
    pila.appendChild(b);
  });
  document.addEventListener("click", e => { if (abierto && !raiz.contains(e.target)) cerrar(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && abierto) cerrar(true); });
  document.body.appendChild(raiz);
})();
