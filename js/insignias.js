/*
 * El detalle de las insignias en un diálogo modal (_includes/insignia-dialogo.html):
 * en el catálogo /insignias/ y en el perfil de cada persona. Cada tarjeta con
 * data-insignia lo abre (si es un enlace, sin salir de la página); Esc o
 * «Cerrar» lo cierran y el foco vuelve a la tarjeta. #<id> en la dirección
 * abre esa insignia al cargar, y la dirección cambia a #<id> mientras el
 * detalle está abierto, para compartirla.
 * Analytics: insignia_detalle {insignia, origen: catalogo | perfil} (el botón
 * «Contribuir» lo mide js/contribuir.js).
 */
(function () {
  "use strict";
  var dialogo = document.querySelector(".insignia-dialogo");
  if (!dialogo) return;
  var detalles = dialogo.querySelectorAll("[data-detalle]");
  var abridor = null, siguiendoEnlace = false;

  function evento(nombre, params) {
    if (typeof window.asoesemEvento === "function") window.asoesemEvento(nombre, params);
  }

  function existe(id) {
    return !!dialogo.querySelector('[data-detalle="' + id + '"]');
  }

  function abrir(id, boton) {
    if (!existe(id)) return;
    Array.prototype.forEach.call(detalles, function (d) { d.hidden = d.getAttribute("data-detalle") !== id; });
    dialogo.setAttribute("aria-labelledby", id + "-titulo");
    abridor = boton || document.querySelector('[data-insignia="' + id + '"]');
    if (!dialogo.open) dialogo.showModal();
    dialogo.scrollTop = 0;
    if (location.hash !== "#" + id) history.replaceState(null, "", "#" + id);
    evento("insignia_detalle", { insignia: id, origen: dialogo.getAttribute("data-origen") || "catalogo" });
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-insignia]");
    if (t) {
      e.preventDefault();
      abrir(t.getAttribute("data-insignia"), t);
    }
  });

  dialogo.addEventListener("click", function (e) {
    // Clic en el fondo (fuera del cuadro) o en un elemento que cierra.
    var cierra = e.target.closest("[data-cerrar]");
    if (e.target !== dialogo && !cierra) return;
    // Un enlace a otra sección de la página: se cierra y se sigue el enlace.
    siguiendoEnlace = !!(cierra && cierra.tagName === "A");
    dialogo.close();
  });

  dialogo.addEventListener("close", function () {
    if (!siguiendoEnlace) {
      history.replaceState(null, "", location.pathname + location.search);
      if (abridor) abridor.focus();
    }
    siguiendoEnlace = false;
    abridor = null;
  });

  // Al llegar con #<id>, el navegador desplaza la página hacia el detalle
  // (dentro del diálogo, todavía oculto): mejor dejar a la vista el catálogo.
  function desdeDireccion() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id || !existe(id)) return;
    var lista = document.querySelector("[data-insignias-lista]");
    if (lista) lista.scrollIntoView({ block: "center" });
    abrir(id);
  }
  window.addEventListener("hashchange", desdeDireccion);
  desdeDireccion();
})();
