/*
 * Formularios (_includes/formulario.html): pone «Copiar como»
 * (js/latex/copiar-como.js) junto a cada fórmula, en su versión compacta
 * (solo el ícono), y el selector de formato de la página arriba.
 * - Copia el código con \sin (data-tex), el que funciona en todas partes.
 * - SVG e imagen PNG salen como se ve en la página, con «sen» (data-dibujo).
 * - MathML sale de la fórmula dibujada.
 * Analytics: latex_copiar {formato, comando: formula-<n>, origen: <formulario>}.
 */
(function () {
  "use strict";
  var C = window.LatexCopiarComo;
  if (!C) return;
  var sitioSelector = document.querySelector(".formulario__formato");
  if (sitioSelector) sitioSelector.appendChild(C.selector());
  Array.prototype.forEach.call(document.querySelectorAll(".formula__copiar"), function (sitio) {
    var li = sitio.closest(".formula");
    var origen = sitio.closest("[data-formulario]").getAttribute("data-formulario");
    var c = C.crear({
      compacto: true,
      nombre: function () { return "Fórmula " + sitio.dataset.num; },
      tex: function () { return sitio.dataset.tex; },
      texDibujo: function () { return sitio.dataset.dibujo; },
      vista: function () { return li.querySelector(".formula__vista"); },
      evento: function () { return { comando: "formula-" + sitio.dataset.num, origen: origen }; }
    });
    sitio.appendChild(c.elemento);
  });
})();
