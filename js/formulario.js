/*
 * Formularios (_includes/formulario.html): pone junto a cada fórmula «Copiar»
 * (js/latex/copiar-como.js, compacto), que copia el código LaTeX tal cual, sin
 * delimitadores, y «Probar», que la abre en Euclidio (js/latex/probador.js)
 * para modificarla o copiarla en otro formato.
 * - Copia el código con \sin (data-tex), el que funciona en todas partes.
 * - SVG e imagen PNG salen como se ve en la página, con «sen» (data-dibujo).
 * - MathML sale de la fórmula dibujada.
 * - Los botones se llaman como la fórmula (data-etiqueta: su nombre, o la
 *   sección y su posición en ella), para distinguirlos con un lector de pantalla.
 * - Una fórmula sin nombre que no cabe junto a sus botones pasa debajo de
 *   ellos (.formula--ancha).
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
      formato: "codigo",   // el código tal cual; otros formatos, en Euclidio
      nombre: function () { return sitio.dataset.etiqueta; },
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
    probar.setAttribute("aria-label", (sitio.dataset.etiqueta) + ": probar en Euclidio, tu ayudante de LaTeX");
    probar.title = "Probar en Euclidio";
    probar.innerHTML = '<svg class="icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="#latex-icono-probar"></use></svg>';
    probar.addEventListener("click", function () {
      if (window.LatexProbador) window.LatexProbador.probar(sitio.dataset.tex, origen);
    });
    sitio.appendChild(probar);
  });

  // Una fórmula sin nombre comparte la línea con sus botones; si ahí no cabe
  // (MathJax la partió en líneas), pasa debajo de ellos, con todo el ancho,
  // y se vuelve a dibujar.
  var N = window.LatexNucleo;
  if (!N) return;
  N.mathjax().then(function () {
    var anchas = Array.prototype.filter.call(document.querySelectorAll(".formula:not(.formula--con-nombre)"), function (li) {
      var v = li.querySelector(".formula__vista");
      return v.querySelector("mjx-linebox") || v.scrollWidth > v.clientWidth + 1;
    });
    if (!anchas.length) return;
    var vistas = anchas.map(function (li) {
      li.classList.add("formula--ancha");
      var v = li.querySelector(".formula__vista");
      v.textContent = "\\[" + li.querySelector(".formula__copiar").dataset.dibujo + "\\]";
      return v;
    });
    N.dibujar(vistas);
  });
})();
