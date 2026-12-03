/*
 * Lo común de los gráficos interactivos (window.AsoesemGraficosComun), para
 * los gráficos con la estructura de _sass/graficos/_panel.scss
 * (transformaciones, recta, triángulo). Lo carga js/graficos.js antes que el
 * script de cada gráfico.
 *
 * - colores(fig): los colores del sitio y del gráfico, del tema actual.
 * - tablero(fig, caja): un tablero de JSXGraph sin zoom ni desplazamiento, que
 *   deja desplazar la página al deslizar en el teléfono.
 * - texto(board, C, x, y, t, color, extra): un texto con halo del color del
 *   fondo (se lee aunque cruce una línea).
 * - evento(nombre, accion): grafico_interaccion, una vez por acción y visita.
 * - alCambiarTema(fn): llama a fn cuando cambia el tema claro u oscuro.
 * - num(x, decimales): el número con signo menos tipográfico y sin ceros de más.
 * - tactil(punto): el punto se arrastra con el dedo aunque el tablero deje
 *   desplazar la página (touch-action: none en el punto; ver _panel.scss).
 * - anunciar(el, texto): lo dice a los lectores de pantalla, sin repetir en
 *   cada paso de un arrastre.
 */
(function () {
  "use strict";
  if (window.AsoesemGraficosComun) return;

  function colores(fig) {
    var cs = getComputedStyle(fig);
    function v(n) { return cs.getPropertyValue(n).trim(); }
    return {
      texto: v("--heading-font-color"), suave: v("--text-alt-color"), fondo: v("--background-color"),
      borde: v("--border-color"), c1: v("--grafico-1"), c2: v("--grafico-2"), c3: v("--grafico-3")
    };
  }

  function tablero(fig, caja) {
    var div = fig.querySelector(".grafico__tablero");
    return JXG.JSXGraph.initBoard(div.id, {
      boundingbox: caja, keepaspectratio: true, axis: false,
      showCopyright: false, showNavigation: false, showInfobox: false,
      pan: { enabled: false }, zoom: { enabled: false, wheel: false },
      browserPan: true, keyboard: { enabled: false }
    });
  }

  // Ejes y rejilla suave, del color del tema, en las capas de abajo (si no,
  // JSXGraph dibuja los segmentos encima de las curvas).
  function ejes(board, C, caja) {
    var x0 = caja[0], y1 = caja[1], x1 = caja[2], y0 = caja[3];
    for (var i = Math.ceil(x0); i <= Math.floor(x1); i++) {
      if (i !== 0) board.create("segment", [[i, y0], [i, y1]], { strokeColor: C.borde, strokeWidth: 1, fixed: true, highlight: false, layer: 0, point1: { visible: false }, point2: { visible: false } });
    }
    for (var j = Math.ceil(y0); j <= Math.floor(y1); j++) {
      if (j !== 0) board.create("segment", [[x0, j], [x1, j]], { strokeColor: C.borde, strokeWidth: 1, fixed: true, highlight: false, layer: 0, point1: { visible: false }, point2: { visible: false } });
    }
    var eje = { strokeColor: C.suave, strokeWidth: 1.2, fixed: true, highlight: false, layer: 1, point1: { visible: false }, point2: { visible: false } };
    board.create("arrow", [[x0, 0], [x1, 0]], eje);
    board.create("arrow", [[0, y0], [0, y1]], eje);
  }

  function texto(board, C, x, y, t, color, extra) {
    var o = { fixed: true, highlight: false, display: "internal", fontSize: 14, strokeColor: color || C.texto,
      anchorX: "middle", anchorY: "middle",
      cssStyle: "font-family: inherit; paint-order: stroke; stroke: " + C.fondo + "; stroke-width: 4px; stroke-linejoin: round" };
    if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    return board.create("text", [x, y, t], o);
  }

  var usado = {};
  function evento(nombre, accion) {
    var clave = nombre + ":" + accion;
    if (usado[clave]) return;
    usado[clave] = true;
    if (typeof window.asoesemEvento === "function") window.asoesemEvento("grafico_interaccion", { grafico: nombre, accion: accion });
  }

  function alCambiarTema(fn) {
    new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }

  function num(x, dec) {
    var f = Math.pow(10, dec === undefined ? 2 : dec);
    var r = Math.round(x * f) / f;
    if (Math.abs(r) < 1e-9) r = 0;
    return (r < 0 ? "−" : "") + String(Math.abs(r));
  }

  function tactil(P) {
    if (P && P.rendNode) P.rendNode.style.touchAction = "none";
    return P;
  }

  function anunciar(el, t) {
    clearTimeout(el._espera);
    el._espera = setTimeout(function () { el.textContent = t; }, 700);
  }

  window.AsoesemGraficosComun = {
    colores: colores, tablero: tablero, ejes: ejes, texto: texto, evento: evento,
    alCambiarTema: alCambiarTema, num: num, anunciar: anunciar, tactil: tactil
  };
})();
