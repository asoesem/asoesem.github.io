/*
 * La función lineal f(x) = mx + b (_includes/graficos/funcion-lineal.html):
 * los deslizadores mueven m y b; se ven la recta, el triángulo de la razón de
 * cambio (de (0, b) avanza 1 y cambia m), el ángulo de inclinación α (tan α
 * = m) en el corte con el eje x, y los cortes con los ejes. La casilla
 * restringe el dominio a [k, r]: la recta queda como segmento y su ámbito se
 * marca sobre el eje y.
 * Analytics: grafico_interaccion {grafico: funcion-lineal, accion: deslizar |
 * dominio | escribir}.
 */
(function () {
  "use strict";
  window.AsoesemGraficos = window.AsoesemGraficos || {};
  var NOMBRE = "funcion-lineal";
  var CAJA = [-6, 6, 6, -6];

  window.AsoesemGraficos[NOMBRE] = function (fig) {
    var G = window.AsoesemGraficosComun;
    var rangos = fig.querySelectorAll('input[type="range"]');
    var casilla = fig.querySelector('input[type="checkbox"]');
    var extremos = {};
    Array.prototype.forEach.call(fig.querySelectorAll("[data-extremo]"), function (c) { extremos[c.getAttribute("data-extremo")] = c; });
    var par = { m: 2, b: -3 }, dom = { k: -1, r: 3 }, restringido = false;
    var board = null;
    var v = function (n) { return fig.querySelector('[data-valor="' + n + '"]'); };

    function f(x) { return par.m * x + par.b; }
    function corteX() { return par.m === 0 ? null : -par.b / par.m; }
    // Ángulo de inclinación, de 0° a 180°.
    function inclinacion() { var t = Math.atan(par.m); return t < 0 ? t + Math.PI : t; }
    function signo(x, dec) { return (x < 0 ? " − " : " + ") + G.num(Math.abs(x), dec); }

    function construir() {
      var C = G.colores(fig);
      board = G.tablero(fig, CAJA);
      G.ejes(board, C, CAJA);
      var lim = function () { return restringido ? [dom.k, dom.r] : [CAJA[0] - 1, CAJA[2] + 1]; };
      // La recta (o el segmento, con el dominio restringido).
      board.create("functiongraph", [f, function () { return lim()[0]; }, function () { return lim()[1]; }], { strokeColor: C.c1, strokeWidth: 3, fixed: true, highlight: false });
      var extremo = { name: "", size: 4, fixed: true, highlight: false, strokeColor: C.c1, fillColor: C.c1, showInfobox: false, visible: function () { return restringido; } };
      board.create("point", [function () { return dom.k; }, function () { return f(dom.k); }], extremo);
      board.create("point", [function () { return dom.r; }, function () { return f(dom.r); }], extremo);
      // El ámbito, sobre el eje y.
      board.create("segment", [[0, function () { return f(dom.k); }], [0, function () { return f(dom.r); }]], { strokeColor: C.c2, strokeWidth: 6, strokeOpacity: 0.6, fixed: true, highlight: false, visible: function () { return restringido; }, point1: { visible: false }, point2: { visible: false } });
      // El triángulo de la razón de cambio: de (0, b), avanza 1 y cambia m.
      var aux = { fixed: true, highlight: false, dash: 2, strokeColor: C.c2, strokeWidth: 2, point1: { visible: false }, point2: { visible: false } };
      board.create("segment", [[0, function () { return par.b; }], [1, function () { return par.b; }]], aux);
      board.create("segment", [[1, function () { return par.b; }], [1, function () { return par.b + par.m; }]], aux);
      G.texto(board, C, 0.5, function () { return par.b + (par.m >= 0 ? -0.4 : 0.4); }, "1", C.c2, { fontSize: 13 });
      G.texto(board, C, 1.25, function () { return par.b + par.m / 2; }, function () { return "m = " + G.num(par.m, 2); }, C.c2, { fontSize: 13, anchorX: "left", visible: function () { return par.m !== 0; } });
      // El ángulo de inclinación, en el corte con el eje x.
      var visibleAngulo = function () { var x0 = corteX(); return x0 !== null && Math.abs(x0) < CAJA[2] - 0.5; };
      var X0 = board.create("point", [function () { return corteX() || 0; }, 0], { visible: false, fixed: true });
      var X1 = board.create("point", [function () { return (corteX() || 0) + 1; }, 0], { visible: false, fixed: true });
      var L = board.create("point", [function () { var x0 = corteX() || 0; return par.m > 0 ? x0 + 1 : x0 - 1; }, function () { return Math.abs(par.m); }], { visible: false, fixed: true });
      board.create("angle", [X1, X0, L], { radius: 0.6, name: "", fillColor: C.c1, fillOpacity: 0.15, strokeColor: C.c1, strokeWidth: 1.2, fixed: true, highlight: false, visible: visibleAngulo });
      G.texto(board, C, function () { var t = inclinacion() / 2; return (corteX() || 0) + 0.95 * Math.cos(t); }, function () { return 0.95 * Math.sin(inclinacion() / 2); }, "α", C.c1, { fontSize: 14, visible: visibleAngulo });
      // Los cortes con los ejes.
      var corte = { name: "", size: 4, fixed: true, highlight: false, strokeColor: C.fondo, fillColor: C.texto, showInfobox: false };
      board.create("point", [0, function () { return par.b; }], corte);
      board.create("point", [function () { return corteX() || 0; }, 0], Object.assign({}, corte, { visible: function () { return corteX() !== null; } }));
      board.update();
    }

    function mostrar() {
      var m = par.m, b = par.b;
      v("m").textContent = G.num(m, 2);
      v("b").textContent = G.num(b, 1);
      var mx = m === 0 ? "" : m === 1 ? "x" : m === -1 ? "−x" : G.num(m, 2) + "x";
      v("criterio").textContent = "f(x) = " + (mx ? mx + (b === 0 ? "" : signo(b, 1)) : G.num(b, 1));
      v("pendiente").textContent = G.num(m, 2) + ": " + (m > 0 ? "creciente" : m < 0 ? "decreciente" : "constante");
      v("angulo").textContent = G.num(inclinacion() * 180 / Math.PI, 1) + "°";
      v("corte-y").textContent = "(0, " + G.num(b, 1) + ")";
      var x0 = corteX();
      v("corte-x").textContent = x0 === null ? (b === 0 ? "toda la recta (es el eje x)" : "no corta (recta horizontal)") : "(" + G.num(x0, 2) + ", 0)";
      if (restringido) {
        var yk = f(dom.k), yr = f(dom.r), lo = Math.min(yk, yr), hi = Math.max(yk, yr);
        v("ambito").textContent = "[" + G.num(dom.k, 1) + ", " + G.num(dom.r, 1) + "] y " + (m === 0 ? "{" + G.num(b, 1) + "}" : "[" + G.num(lo, 2) + ", " + G.num(hi, 2) + "]");
      } else {
        v("ambito").textContent = m === 0 ? "ℝ y {" + G.num(b, 1) + "}" : "ℝ y ℝ";
      }
      v("nota").textContent = m === 0 ? "La función es constante: y vale " + G.num(b, 1) + " para todo x." :
        "Si x aumenta 1, y " + (m > 0 ? "aumenta " : "disminuye ") + G.num(Math.abs(m), 2) + (Math.abs(m) === 1 ? " unidad." : " unidades.") +
        (restringido && m < 0 ? " Como decrece, el ámbito va de f(r) a f(k)." : "");
      G.anunciar(v("anuncio"), v("criterio").textContent + ". Pendiente " + v("pendiente").textContent + ". Corta al eje y en " + v("corte-y").textContent + " y al eje x en " + v("corte-x").textContent + ".");
    }

    Array.prototype.forEach.call(rangos, function (r) {
      r.addEventListener("input", function () {
        par[r.getAttribute("data-parametro")] = Number(r.value);
        board.update();
        mostrar();
        G.evento(NOMBRE, "deslizar");
      });
    });
    casilla.addEventListener("change", function () {
      restringido = casilla.checked;
      fig.querySelector("[data-solo-dominio]").hidden = !restringido;
      board.update();
      mostrar();
      G.evento(NOMBRE, "dominio");
    });
    Object.keys(extremos).forEach(function (k) {
      extremos[k].addEventListener("input", function () {
        var x = Number(extremos[k].value);
        if (extremos[k].value === "" || isNaN(x)) return;
        dom[k] = Math.max(-6, Math.min(6, x));
        if (dom.k > dom.r) { var t = dom.k; dom.k = dom.r; dom.r = t; }
        board.update();
        mostrar();
        G.evento(NOMBRE, "escribir");
      });
      extremos[k].addEventListener("change", function () { extremos.k.value = dom.k; extremos.r.value = dom.r; });
    });
    G.alCambiarTema(function () { JXG.JSXGraph.freeBoard(board); construir(); });

    construir();
    mostrar();
    Array.prototype.forEach.call(rangos, function (r) { r.disabled = false; });
    casilla.disabled = false;
    Object.keys(extremos).forEach(function (k) { extremos[k].disabled = false; });
    fig.classList.add("is-listo");
  };
})();
