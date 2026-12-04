/*
 * Los enlaces al formulario de contribuciones (Google Forms; _data/contribuir.yml,
 * _docs/insignias.md). Cada enlace con data-contribuir="<origen>" abre el
 * formulario prellenado con:
 *   - la página: la dirección actual, sin parámetros (con el #ancla, que dice
 *     la sección); salvo con data-sin-pagina (p. ej., en /insignias/);
 *   - el fragmento: data-fragmento si el enlace lo trae (una fórmula, #76); si
 *     no, el texto que el lector tenga seleccionado en el contenido, o el que
 *     seleccionó en los últimos dos minutos (en el teléfono, abrir el menú
 *     borra la selección).
 * El enlace sigue siendo un enlace normal: sin este script abre el formulario
 * vacío. Analytics: contribuir {origen: barra | insignias | formula | articulo}.
 * window.AsoesemContribuir.url(fragmento, conPagina) da la dirección prellenada.
 */
(function () {
  "use strict";
  var nodo = document.getElementById("contribuir-config");
  if (!nodo) return;
  var config;
  try { config = JSON.parse(nodo.textContent); } catch (e) { return; }
  if (!config.formulario) return;
  var campos = config.campos || {};
  var MAX = 1000, VIGENCIA = 120000;
  var ultima = { texto: "", t: 0 };

  function limpiar(t) {
    t = String(t || "").replace(/\s+/g, " ").trim();
    return t.length > MAX ? t.slice(0, MAX - 1) + "…" : t;
  }

  function enContenido(sel) {
    var main = document.getElementById("main-content");
    return sel && sel.rangeCount && main && main.contains(sel.getRangeAt(0).commonAncestorContainer);
  }

  function seleccionActual() {
    var sel = window.getSelection && window.getSelection();
    return enContenido(sel) ? limpiar(sel.toString()) : "";
  }

  document.addEventListener("selectionchange", function () {
    var t = seleccionActual();
    if (t) ultima = { texto: t, t: Date.now() };
  });

  function url(fragmento, conPagina) {
    var q = [];
    if (conPagina !== false && campos.pagina) q.push(campos.pagina + "=" + encodeURIComponent(location.origin + location.pathname + location.hash));
    if (fragmento && campos.fragmento) q.push(campos.fragmento + "=" + encodeURIComponent(fragmento));
    return config.formulario + (q.length ? "?usp=pp_url&" + q.join("&") : "");
  }

  // La selección se lee al apretar (antes de que el clic la borre) y al hacer clic.
  var alApretar = "";
  document.addEventListener("pointerdown", function (e) {
    if (e.target.closest("[data-contribuir]")) alApretar = seleccionActual();
  }, true);

  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-contribuir]");
    if (!a) return;
    var fragmento = a.getAttribute("data-fragmento");
    if (fragmento == null) {
      fragmento = alApretar || seleccionActual() || (Date.now() - ultima.t < VIGENCIA ? ultima.texto : "");
    }
    alApretar = "";
    var destino = url(limpiar(fragmento), !a.hasAttribute("data-sin-pagina"));
    if (a.tagName === "A") a.href = destino;
    else window.open(destino, "_blank", "noopener");
    if (typeof window.asoesemEvento === "function") window.asoesemEvento("contribuir", { origen: a.getAttribute("data-contribuir") });
  });

  window.AsoesemContribuir = { url: url };
})();
