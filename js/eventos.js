/*
 * Eventos de Google Analytics para medir el engagement.
 *
 * Escucha las acciones del lector sin tocar la lógica de cada componente y
 * las envía a Analytics con gtag (que solo se carga en producción; aquí no
 * se hace nada si no existe). Para que cuenten como "eventos clave", hay que
 * marcarlos en Analytics: Administrar → Eventos.
 *
 *   seguir_tema         {tema, accion: seguir | dejar}
 *   guardar_articulo    {accion: guardar | quitar}
 *   compartir           {metodo: whatsapp | facebook | ... | nativo | copiar}
 *   serie_navegar       {tipo: siguiente | parte, destino}
 *   mas_de_tema         {destino}
 *   ir_a_recurso        {recurso, origen: articulo | menu | otro}
 *   ver_soluciones      {}
 *   ver_referencias     {}
 *   insignia_accion     {accion: linkedin | descargar}  (página de verificación)
 *   search              {search_term}       (evento recomendado de GA4)
 *   busqueda_resultado  {destino}
 *   para_ti_abrir       {nuevos}            (clic en «Para ti» de la cabecera)
 *   para_ti_visita      {temas, nuevos, pestana}
 *   para_ti_articulo    {origen: siguiendo | guardados, nuevo: si | no}
 */
(function () {
  "use strict";

  function evento(nombre, params) {
    if (typeof window.gtag === "function") window.gtag("event", nombre, params || {});
  }
  window.asoesemEvento = evento;

  function ruta(href) {
    try { return new URL(href, location.href).pathname; } catch (e) { return href; }
  }

  document.addEventListener("click", function (e) {
    var el;

    if ((el = e.target.closest(".follow-button"))) {
      // El estado cambia después de este clic: se lee en el siguiente ciclo.
      var tema = el.dataset.topic;
      setTimeout(function () {
        evento("seguir_tema", { tema: tema, accion: el.getAttribute("aria-pressed") === "true" ? "seguir" : "dejar" });
      }, 0);
      return;
    }

    if ((el = e.target.closest(".save-button"))) {
      setTimeout(function () {
        evento("guardar_articulo", { accion: el.getAttribute("aria-pressed") === "true" ? "guardar" : "quitar" });
      }, 0);
      return;
    }

    if ((el = e.target.closest("[data-insignia-accion]"))) {
      evento("insignia_accion", { accion: el.getAttribute("data-insignia-accion") });
      return;
    }

    if ((el = e.target.closest("[data-share]"))) {
      var metodo = el.dataset.share === "native" ? "nativo" : el.dataset.share === "copy" ? "copiar" : el.dataset.share;
      evento("compartir", { metodo: metodo });
      return;
    }
    if ((el = e.target.closest(".share-button")) && typeof navigator.share === "function" &&
        window.matchMedia("(pointer: coarse)").matches) {
      evento("compartir", { metodo: "nativo" });
      return;
    }

    var enlace = e.target.closest("a[href]");
    if (!enlace) return;
    var destino = ruta(enlace.getAttribute("href"));

    if (enlace.closest(".for-you-link")) {
      var badge = enlace.querySelector(".for-you-link__badge");
      evento("para_ti_abrir", { nuevos: badge && !badge.hidden ? parseInt(badge.textContent, 10) || 0 : 0 });
    }
    var tarjeta = enlace.closest(".for-you__card");
    if (tarjeta) {
      var marca = tarjeta.querySelector(".new-badge");
      evento("para_ti_articulo", { origen: "siguiendo", nuevo: marca && !marca.hidden ? "si" : "no" });
    } else if (enlace.closest(".saved-item")) {
      evento("para_ti_articulo", { origen: "guardados", nuevo: "no" });
    }

    if (enlace.closest(".series-box")) {
      evento("serie_navegar", { tipo: enlace.closest(".series-box__next") ? "siguiente" : "parte", destino: destino });
    } else if (enlace.closest(".more-from")) {
      evento("mas_de_tema", { destino: destino });
    } else if (enlace.closest(".search-results__item")) {
      evento("busqueda_resultado", { destino: destino });
    }

    if (destino.indexOf("/recursos/") === 0 && destino !== "/recursos/") {
      var origen = enlace.closest(".post__content, .article-actions") ? "articulo" : enlace.closest(".header, .main-nav") ? "menu" : "otro";
      evento("ir_a_recurso", { recurso: destino.split("/")[2], origen: origen });
    }
  });

  // Soluciones y referencias desplegables (<details>).
  document.addEventListener("toggle", function (e) {
    var d = e.target;
    if (!(d instanceof HTMLDetailsElement) || !d.open) return;
    var texto = (d.querySelector("summary") || {}).textContent || "";
    if (/soluci/i.test(texto)) evento("ver_soluciones", {});
    else if (/referencia/i.test(texto)) evento("ver_referencias", {});
  }, true);

  // Visita a /para-ti/: cuántos temas sigue y cuántos artículos nuevos hay.
  // Se lee después de que js/common.js pinta la página.
  if (document.getElementById("panel-siguiendo")) {
    var medirVisita = function () {
      setTimeout(function () {
        var temas = document.querySelectorAll("#panel-siguiendo .for-you__topic:not([hidden])");
        var nuevos = 0;
        temas.forEach(function (t) { nuevos += t.querySelectorAll(".new-badge:not([hidden])").length; });
        var activa = document.querySelector(".for-you__tab[aria-selected='true']");
        evento("para_ti_visita", { temas: temas.length, nuevos: nuevos, pestana: activa ? activa.id.slice(4) : "todos" });
      }, 0);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", medirVisita);
    else medirVisita();
  }

  // Búsqueda: el término, cuando el lector deja de escribir.
  var input = document.getElementById("js-search-input"), espera = null, ultimo = "";
  if (input) {
    input.addEventListener("input", function () {
      clearTimeout(espera);
      espera = setTimeout(function () {
        var termino = input.value.trim().toLowerCase();
        if (termino.length >= 3 && termino !== ultimo) {
          ultimo = termino;
          evento("search", { search_term: termino });
        }
      }, 1500);
    });
  }
})();
