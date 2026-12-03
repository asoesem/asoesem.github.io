/*
 * Formularios (_includes/formulario.html): pone junto a cada fórmula «Copiar»
 * (js/latex/copiar-como.js, compacto), que copia el código LaTeX tal cual, sin
 * delimitadores, y «Probar», que la abre en TeXtico (js/latex/probador.js)
 * para modificarla o copiarla en otro formato.
 * - Copia el código con \sin (data-tex), el que funciona en todas partes.
 * - SVG e imagen PNG salen como se ve en la página, con «sen» (data-dibujo).
 * - MathML sale de la fórmula dibujada.
 * Analytics: latex_copiar {formato, comando: formula-<n>, origen: <formulario>};
 * latex_probar {origen: <formulario>} (lo envía el probador).
 */
(function () {
  "use strict";
  var C = window.LatexCopiarComo;
  if (!C) return;
  Array.prototype.forEach.call(document.querySelectorAll(".formula__copiar"), function (sitio) {
    var li = sitio.closest(".formula");
    var origen = sitio.closest("[data-formulario]").getAttribute("data-formulario");
    var c = C.crear({
      compacto: true,
      formato: "codigo",   // el código tal cual; otros formatos, en TeXtico
      nombre: function () { return "Fórmula " + sitio.dataset.num; },
      tex: function () { return sitio.dataset.tex; },
      texDibujo: function () { return sitio.dataset.dibujo; },
      vista: function () { return li.querySelector(".formula__vista"); },
      evento: function () { return { comando: "formula-" + sitio.dataset.num, origen: origen }; }
    });
    sitio.appendChild(c.elemento);
    // Probar: el mismo código que se copia, con \sin.
    var probar = document.createElement("button");
    probar.type = "button";
    probar.className = "formula__probar";
    probar.setAttribute("aria-label", "Fórmula " + sitio.dataset.num + ": probar en TeXtico, tu ayudante de LaTeX");
    probar.title = "Probar en TeXtico";
    probar.innerHTML = '<svg class="icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="#latex-icono-probar"></use></svg>';
    probar.addEventListener("click", function () {
      if (window.LatexProbador) window.LatexProbador.probar(sitio.dataset.tex, origen);
    });
    sitio.appendChild(probar);
  });
})();
