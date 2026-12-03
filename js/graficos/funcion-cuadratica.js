/*
 * La función cuadrática f(x) = ax² + bx + c
 * (_includes/graficos/funcion-cuadratica.html): los deslizadores mueven a, b
 * y c (a nunca vale 0: salta al otro signo); se ven la parábola, el vértice V,
 * el eje de simetría, las raíces reales y el corte con el eje y, y en el
 * panel la forma canónica, el discriminante, el ámbito y la monotonía. El
 * selector resuelve f(x) > 0, ≥ 0, < 0 o ≤ 0 y marca la solución sobre el eje x.
 * Analytics: grafico_interaccion {grafico: funcion-cuadratica, accion:
 * deslizar | inecuacion}.
 */
(function () {
  "use strict";
  window.AsoesemGraficos = window.AsoesemGraficos || {};
  var NOMBRE = "funcion-cuadratica";
  var CAJA = [-7, 7, 7, -7];

  window.AsoesemGraficos[NOMBRE] = function (fig) {
    var G = window.AsoesemGraficosComun;
    var rangos = fig.querySelectorAll('input[type="range"]');
    var sel = fig.querySelector("select");
    var par = { a: 1, b: -2, c: -3 }, ine = "";
    var board = null;
    var v = function (n) { return fig.querySelector('[data-valor="' + n + '"]'); };

    function f(x) { return par.a * x * x + par.b * x + par.c; }
    function delta() { return par.b * par.b - 4 * par.a * par.c; }
    function h() { return -par.b / (2 * par.a); }
    function k() { return f(h()); }
    // Las raíces reales, de menor a mayor (una si Δ = 0, ninguna si Δ < 0).
    function raices() {
      var d = delta();
      if (Math.abs(d) < 1e-12) return [h()];
      if (d < 0) return [];
      var r1 = (-par.b - Math.sqrt(d)) / (2 * par.a), r2 = (-par.b + Math.sqrt(d)) / (2 * par.a);
      return r1 < r2 ? [r1, r2] : [r2, r1];
    }
    // Los intervalos donde se cumple la inecuación: [[desde, hasta, cerradoIzq, cerradoDer]], con ±Infinity.
    function solucion() {
      if (!ine) return [];
      var mayor = ine === ">" || ine === "≥", igual = ine === "≥" || ine === "≤";
      // Positiva fuera de las raíces si a > 0; con a < 0, al revés.
      var fuera = (par.a > 0) === mayor, r = raices();
      if (r.length === 2) return fuera ? [[-Infinity, r[0], false, igual], [r[1], Infinity, igual, false]] : [[r[0], r[1], igual, igual]];
      if (r.length === 1) {
        if (fuera) return igual ? [[-Infinity, Infinity, false, false]] : [[-Infinity, r[0], false, false], [r[0], Infinity, false, false]];
        return igual ? [[r[0], r[0], true, true]] : [];
      }
      return fuera ? [[-Infinity, Infinity, false, false]] : [];
    }

    function n(x, d) { return G.num(x, d === undefined ? 2 : d); }
    function intervalo(t) {
      if (t[0] === t[1]) return "{" + n(t[0]) + "}";
      return (t[2] ? "[" : "(") + (t[0] === -Infinity ? "−∞" : n(t[0])) + ", " + (t[1] === Infinity ? "+∞" : n(t[1])) + (t[3] ? "]" : ")");
    }

    function construir() {
      var C = G.colores(fig);
      board = G.tablero(fig, CAJA);
      G.ejes(board, C, CAJA);
      // El eje de simetría.
      board.create("segment", [[function () { return h(); }, CAJA[3]], [function () { return h(); }, CAJA[1]]], { strokeColor: C.c2, strokeWidth: 1.5, dash: 2, fixed: true, highlight: false, point1: { visible: false }, point2: { visible: false } });
      board.create("functiongraph", [f, CAJA[0] - 1, CAJA[2] + 1], { strokeColor: C.c1, strokeWidth: 3, fixed: true, highlight: false });
      var punto = { name: "", size: 4, fixed: true, highlight: false, strokeColor: C.fondo, fillColor: C.texto, showInfobox: false };
      // El vértice, las raíces y el corte con el eje y.
      board.create("point", [h, k], Object.assign({}, punto, { size: 5, fillColor: C.c1 }));
      G.texto(board, C, function () { return h() + 0.5; }, function () { return k() + (par.a > 0 ? -0.5 : 0.5); }, "V", C.c1, { fontSize: 15 });
      [0, 1].forEach(function (i) {
        board.create("point", [function () { var r = raices(); return r[i] !== undefined ? r[i] : 0; }, 0], Object.assign({}, punto, { visible: function () { return raices()[i] !== undefined; } }));
      });
      board.create("point", [0, function () { return par.c; }], punto);
      // La solución de la inecuación, sobre el eje x (hasta 2 tramos).
      [0, 1].forEach(function (i) {
        var tramo = function () { return solucion()[i]; };
        var lim = function (j) { return function () { var t = tramo(); if (!t) return 0; return Math.max(CAJA[0], Math.min(CAJA[2], t[j])); }; };
        board.create("segment", [[lim(0), 0], [lim(1), 0]], { strokeColor: C.c3, strokeWidth: 7, strokeOpacity: 0.7, fixed: true, highlight: false, visible: function () { var t = tramo(); return !!t && t[0] !== t[1]; }, point1: { visible: false }, point2: { visible: false } });
        // Extremos finitos: lleno si se incluye, vacío si no (dos puntos, porque
        // JSXGraph no vuelve a calcular el relleno).
        [0, 1].forEach(function (j) {
          [true, false].forEach(function (lleno) {
            board.create("point", [lim(j), 0], { name: "", size: 5, fixed: true, highlight: false, showInfobox: false, strokeColor: C.c3, strokeWidth: 2, layer: 9,
              fillColor: lleno ? C.c3 : C.fondo,
              visible: function () { var t = tramo(); return !!t && isFinite(t[j]) && !!t[2 + j] === lleno; } });
          });
        });
      });
      board.update();
    }

    function canonica() {
      var a = par.a, H = h(), K = k();
      var A = a === 1 ? "" : a === -1 ? "−" : n(a);
      var dentro = Math.abs(H) < 1e-9 ? "x²" : "(x " + (H > 0 ? "− " : "+ ") + n(Math.abs(H)) + ")²";
      var t = "f(x) = " + A + dentro;
      if (Math.abs(K) > 1e-9) t += (K > 0 ? " + " : " − ") + n(Math.abs(K));
      return t;
    }

    function mostrar() {
      var a = par.a, H = h(), K = k(), d = delta(), r = raices();
      v("a").textContent = n(a); v("b").textContent = n(par.b, 1); v("c").textContent = n(par.c, 1);
      v("canonica").textContent = canonica();
      v("vertice").textContent = "(" + n(H) + ", " + n(K) + "): " + (a > 0 ? "mínimo" : "máximo");
      v("eje").textContent = "x = " + n(H);
      v("discriminante").textContent = n(d) + ": " + (r.length === 2 ? "dos raíces reales" : r.length === 1 ? "una raíz doble" : "no hay raíces reales");
      v("raices").textContent = r.length === 2 ? "x₁ = " + n(r[0]) + ", x₂ = " + n(r[1]) : r.length === 1 ? "x₁ = " + n(r[0]) + " (doble)" : "—";
      v("corte-y").textContent = "(0, " + n(par.c, 1) + ")";
      v("ambito").textContent = a > 0 ? "[" + n(K) + ", +∞)" : "(−∞, " + n(K) + "]";
      v("monotonia").textContent = a > 0 ? "decrece en (−∞, " + n(H) + "], crece en [" + n(H) + ", +∞)" : "crece en (−∞, " + n(H) + "], decrece en [" + n(H) + ", +∞)";
      var fila = fig.querySelector("[data-solo-inecuacion]");
      fila.hidden = !ine;
      if (ine) {
        var s = solucion();
        v("solucion").textContent = s.length ? s.map(intervalo).join(" ∪ ").replace("(−∞, +∞)", "ℝ (todo x)") : "ninguna (∅)";
      }
      G.anunciar(v("anuncio"), canonica() + ". Vértice " + v("vertice").textContent + ". " + v("discriminante").textContent + "." + (ine ? " Solución: " + v("solucion").textContent + "." : ""));
    }

    Array.prototype.forEach.call(rangos, function (rg) {
      var p = rg.getAttribute("data-parametro");
      rg.addEventListener("input", function () {
        var x = Number(rg.value);
        // a = 0 no es una parábola: salta al otro lado del cero.
        if (p === "a" && x === 0) { x = par.a > 0 ? -0.25 : 0.25; rg.value = x; }
        par[p] = x;
        board.update();
        mostrar();
        G.evento(NOMBRE, "deslizar");
      });
    });
    sel.addEventListener("change", function () {
      ine = sel.value;
      board.update();
      mostrar();
      G.evento(NOMBRE, "inecuacion");
    });
    G.alCambiarTema(function () { JXG.JSXGraph.freeBoard(board); construir(); });

    construir();
    mostrar();
    Array.prototype.forEach.call(rangos, function (rg) { rg.disabled = false; });
    sel.disabled = false;
    fig.classList.add("is-listo");
  };
})();
