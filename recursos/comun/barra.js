/*
 * Barra de la ASOESEM para los recursos (recursos/<nombre>/).
 *
 * Cada recurso es un sitio independiente: no usa las plantillas de Jekyll.
 * Este archivo es lo único que comparten. Inclúyelo en el <head>, sin
 * defer ni async, y pon la barra como primer elemento del <body>:
 *
 *   <head>
 *     <script src="/recursos/comun/barra.js"></script>
 *   </head>
 *   <body>
 *     <asoesem-barra></asoesem-barra>
 *
 * (Si el recurso no la pone, se inserta sola al inicio del <body>.)
 *
 * Qué hace:
 * - Aplica el tema claro u oscuro que eligió el lector en el sitio (la misma
 *   clave "theme" de localStorage) o, si no eligió, el del sistema; lo hace
 *   antes de pintar la página para evitar destellos. Igual que el sitio,
 *   marca <html dark class="dark-mode"> y fija color-scheme, así que el
 *   recurso puede usar `:root[dark]`, `.dark-mode` o `prefers-color-scheme`.
 * - Dibuja una barra con el logo (enlace a la portada), "Recursos" (el
 *   catálogo), un botón de tema y "Volver al sitio". Sus estilos van en un
 *   shadow DOM: no le afectan los estilos del recurso ni al revés.
 * - Si el recurso tiene un elemento con id="main-content", agrega el enlace
 *   "Saltar al contenido" para quienes navegan con teclado.
 * - Emite el evento "asoesem:tema" en document ({ detail: { oscuro } })
 *   cada vez que cambia el tema.
 * - Carga Google Analytics (la misma propiedad que el sitio), solo en
 *   asoesem.org (con traffic_type=internal en los navegadores que el sitio
 *   marcó con ?interno=1), y ofrece window.asoesemEvento(nombre, parametros) para que
 *   el recurso registre sus propios eventos.
 */
(function () {
  "use strict";

  // Google Analytics: la propiedad del sitio, solo en producción.
  var ANALYTICS = "G-X8T5QZ0TD4";
  if (/(^|\.)asoesem\.org$/.test(location.hostname)) {
    // Tráfico interno: la marca que pone el sitio con ?interno=1
    // (localStorage asoesem.interno); el filtro «Internal Traffic» de
    // Analytics excluye esas visitas.
    var interno = false;
    try { interno = localStorage.getItem("asoesem.interno") === "1"; } catch (e) {}
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ANALYTICS, interno ? { traffic_type: "internal" } : {});
    var ga = document.createElement("script");
    ga.async = true;
    ga.src = "https://www.googletagmanager.com/gtag/js?id=" + ANALYTICS;
    document.head.appendChild(ga);
  }
  window.asoesemEvento = function (nombre, parametros) {
    if (typeof window.gtag === "function") window.gtag("event", nombre, parametros || {});
  };

  var html = document.documentElement;
  var CLAVE = "theme";
  var oscuro = false;

  function elegido() {
    try { return localStorage.getItem(CLAVE); } catch (e) { return null; }
  }

  function sistemaOscuro() {
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  function aplicar(valor) {
    oscuro = valor;
    html.classList.toggle("dark-mode", valor);
    if (valor) html.setAttribute("dark", ""); else html.removeAttribute("dark");
    html.style.colorScheme = valor ? "dark" : "light";
    document.querySelectorAll("asoesem-barra").forEach(function (barra) {
      if (barra.actualizar) barra.actualizar();
    });
    document.dispatchEvent(new CustomEvent("asoesem:tema", { detail: { oscuro: valor } }));
  }

  var guardado = elegido();
  aplicar(guardado ? guardado === "dark" : sistemaOscuro());

  // Mientras el lector no elija, sigue al sistema.
  if (window.matchMedia) {
    var consulta = window.matchMedia("(prefers-color-scheme: dark)");
    var alCambiar = function (e) { if (!elegido()) aplicar(e.matches); };
    if (consulta.addEventListener) consulta.addEventListener("change", alCambiar);
    else if (consulta.addListener) consulta.addListener(alCambiar);
  }

  // Si cambia el tema en otra pestaña del sitio, lo sigue.
  window.addEventListener("storage", function (e) {
    if (e.key === CLAVE) aplicar(e.newValue ? e.newValue === "dark" : sistemaOscuro());
  });

  var ICONO_LUNA = '<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><path fill="currentColor" d="M264 480A232 232 0 0132 248c0-94 54-178.28 137.61-214.67a16 16 0 0121.06 21.06C181.07 76.43 176 104.66 176 136c0 110.28 89.72 200 200 200 31.34 0 59.57-5.07 81.61-14.67a16 16 0 0121.06 21.06C442.28 426 358 480 264 480z"/></svg>';
  var ICONO_SOL = '<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><path fill="currentColor" d="M256 118a22 22 0 01-22-22V48a22 22 0 0144 0v48a22 22 0 01-22 22zM256 486a22 22 0 01-22-22v-48a22 22 0 0144 0v48a22 22 0 01-22 22zM369.14 164.86a22 22 0 01-15.56-37.55l33.94-33.94a22 22 0 0131.11 31.11l-33.94 33.94a21.93 21.93 0 01-15.55 6.44zM108.92 425.08a22 22 0 01-15.55-37.56l33.94-33.94a22 22 0 1131.11 31.11l-33.94 33.94a21.94 21.94 0 01-15.56 6.45zM464 278h-48a22 22 0 010-44h48a22 22 0 010 44zM96 278H48a22 22 0 010-44h48a22 22 0 010 44zM403.08 425.08a21.94 21.94 0 01-15.56-6.45l-33.94-33.94a22 22 0 0131.11-31.11l33.94 33.94a22 22 0 01-15.55 37.56zM142.86 164.86a21.89 21.89 0 01-15.55-6.44l-33.94-33.94a22 22 0 0131.11-31.11l33.94 33.94a22 22 0 01-15.56 37.55zM256 358a102 102 0 11102-102 102.12 102.12 0 01-102 102z"/></svg>';
  var ICONO_VOLVER = '<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="48" d="M244 400L100 256l144-144M120 256h292"/></svg>';

  var ESTILOS = [
    // Sin z-index: las ventanas y capas fijas del recurso deben cubrirla.
    ":host { display: block; }",
    ":host([hidden]) { display: none; }",
    "* { box-sizing: border-box; }",
    ".barra {",
    "  --fondo: #fff; --texto: #1a1a1a; --suave: #5c6370; --linea: #e4e6eb; --rojo: #d7191f; --foco: #d7191f;",
    "  position: relative; display: flex; align-items: center; gap: 12px;",
    "  min-height: 48px; padding: 0 16px;",
    "  background: var(--fondo); color: var(--texto);",
    "  border-top: 4px solid var(--rojo); border-bottom: 1px solid var(--linea);",
    "  font: 500 14px/1.2 'Libre Franklin', system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;",
    "  -webkit-font-smoothing: antialiased;",
    "}",
    ".barra[data-oscuro] { --fondo: #181818; --texto: #e8e8e8; --suave: #a3a3a3; --linea: #333; --foco: #ff6b6b; }",
    "a, button { color: inherit; font: inherit; text-decoration: none; }",
    "a:focus-visible, button:focus-visible { outline: 2px solid var(--foco); outline-offset: 2px; border-radius: 2px; }",
    ".logo { display: inline-flex; align-items: center; flex: none; }",
    ".logo img { display: block; height: 28px; width: auto; }",
    ".logo .oscuro, .barra[data-oscuro] .logo .claro { display: none; }",
    ".barra[data-oscuro] .logo .oscuro { display: block; }",
    ".seccion { padding-left: 12px; border-left: 1px solid var(--linea); color: var(--suave); white-space: nowrap; }",
    ".seccion:hover, .volver:hover { color: var(--rojo); }",
    ".acciones { display: flex; align-items: center; gap: 4px; margin-left: auto; }",
    ".tema { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px;",
    "  padding: 0; border: 0; border-radius: 50%; background: transparent; cursor: pointer; color: var(--suave); }",
    ".tema:hover { color: var(--texto); background: var(--linea); }",
    ".volver { display: inline-flex; align-items: center; gap: 6px; padding: 8px 4px; white-space: nowrap; font-weight: 600; }",
    "svg { width: 18px; height: 18px; display: block; }",
    ".saltar { position: absolute; left: 16px; top: -100px; padding: 8px 12px; background: var(--rojo); color: #fff; font-weight: 600; }",
    ".saltar:focus { top: 8px; }",
    "@media (max-width: 400px) { .seccion { display: none; } }",
    "@media print { :host { display: none; } }"
  ].join("\n");

  function crearBarra(host) {
    var raiz = host.attachShadow({ mode: "open" });
    raiz.innerHTML =
      "<style>" + ESTILOS + "</style>" +
      '<nav class="barra" aria-label="ASOESEM">' +
        '<a class="saltar" href="#main-content" hidden>Saltar al contenido</a>' +
        '<a class="logo" href="/" aria-label="ASOESEM: ir a la portada">' +
          '<img class="claro" src="/images/logo-light.png" alt="" width="79" height="28">' +
          '<img class="oscuro" src="/images/logo-dark.png" alt="" width="79" height="28">' +
        "</a>" +
        '<a class="seccion" href="/recursos/">Recursos</a>' +
        '<div class="acciones">' +
          '<button class="tema" type="button"></button>' +
          '<a class="volver" href="/">' + ICONO_VOLVER + "<span>Volver al sitio</span></a>" +
        "</div>" +
      "</nav>";

    var barra = raiz.querySelector(".barra");
    var boton = raiz.querySelector(".tema");
    var saltar = raiz.querySelector(".saltar");

    host.actualizar = function () {
      if (oscuro) barra.setAttribute("data-oscuro", ""); else barra.removeAttribute("data-oscuro");
      boton.innerHTML = oscuro ? ICONO_SOL : ICONO_LUNA;
      boton.setAttribute("aria-label", oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
      boton.title = oscuro ? "Modo claro" : "Modo oscuro";
    };
    host.actualizar();

    boton.addEventListener("click", function () {
      var valor = !oscuro;
      try { localStorage.setItem(CLAVE, valor ? "dark" : "light"); } catch (e) {}
      aplicar(valor);
    });

    // El enlace para saltar solo tiene sentido si el recurso marca su contenido.
    function revisarContenido() {
      saltar.hidden = !document.getElementById("main-content");
    }
    revisarContenido();
    document.addEventListener("DOMContentLoaded", revisarContenido);
    saltar.addEventListener("click", function (e) {
      var destino = document.getElementById("main-content");
      if (!destino) return;
      e.preventDefault();
      if (!destino.hasAttribute("tabindex")) destino.setAttribute("tabindex", "-1");
      destino.focus();
      destino.scrollIntoView();
    });
  }

  if (window.customElements && !customElements.get("asoesem-barra")) {
    customElements.define("asoesem-barra", class extends HTMLElement {
      connectedCallback() {
        if (!this.shadowRoot) crearBarra(this);
      }
    });
  }

  function insertar() {
    if (!document.querySelector("asoesem-barra")) {
      document.body.insertBefore(document.createElement("asoesem-barra"), document.body.firstChild);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", insertar);
  else insertar();
})();
