/*
 * Ejemplos completos de LaTeX (_includes/latex/ejemplo.html), dentro de un
 * [data-latex-ejemplos="<contexto para Analytics>"].
 *
 * - «Copiar» copia el ejemplo con \[…\] (los delimitadores de Moodle y de
 *   un documento); el probador ofrece otros formatos.
 * - «Probar» lo abre en el probador, sin salir de la página (reemplaza lo
 *   escrito, con «Deshacer» si no estaba guardado).
 * Analytics: latex_ejemplo {ejemplo, accion: copiar | probar, origen}.
 */
(function () {
  "use strict";
  var N = window.LatexNucleo;

  document.addEventListener("click", function (e) {
    var b = e.target.closest(".latex-ejemplo .cmd-accion[data-accion]");
    if (!b) return;
    var art = b.closest(".latex-ejemplo");
    var raiz = art.closest("[data-latex-ejemplos]");
    var origen = raiz ? raiz.getAttribute("data-latex-ejemplos") : "ejemplo";
    var tex = art.querySelector(".latex-ejemplo__codigo").textContent;
    var P = window.LatexProbador;
    if (b.dataset.accion === "copiar") {
      // Un ejemplo es una fórmula completa: con \[…\], los delimitadores de
      // Moodle y de un documento. Otros formatos, en el probador.
      N.copiar("\\[\n" + tex + "\n\\]").then(function () {
        N.marcarCopiado(b);
        N.evento("latex_ejemplo", { ejemplo: art.dataset.ejemplo, accion: "copiar", origen: origen });
      });
    } else if (b.dataset.accion === "probar" && P) {
      P.probar(tex, "ejemplo");
      N.evento("latex_ejemplo", { ejemplo: art.dataset.ejemplo, accion: "probar", origen: origen });
    }
  });
})();
