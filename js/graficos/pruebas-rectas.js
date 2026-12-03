/*
 * Las pruebas de la recta vertical y horizontal
 * (_includes/graficos/pruebas-rectas.html): una gráfica a elegir y dos rectas,
 * x = a e y = b, que se mueven con sus puntos sobre los ejes (o con los
 * deslizadores). Se marcan sus cortes con la gráfica. Si alguna recta
 * vertical la corta más de una vez, no es función; si alguna horizontal la
 * corta más de una vez, no es inyectiva. El panel también da la paridad, el
 * dominio y el ámbito de la gráfica elegida.
 * Analytics: grafico_interaccion {grafico: pruebas-rectas, accion: arrastrar |
 * deslizar | funcion}.
 */
(function () {
  "use strict";
  window.AsoesemGraficos = window.AsoesemGraficos || {};
  var NOMBRE = "pruebas-rectas";
  var CAJA = [-6, 6, 6, -6];
  var LIM = 5;
  var VISTA = 6.5;

  function raices2(v) { return v > 0 ? [-Math.sqrt(v), Math.sqrt(v)] : v === 0 ? [0] : []; }

  // Cada gráfica: si es función, cómo se dibuja, sus cortes con x = a (las y)
  // y con y = b (las x visibles, y cuántas hay en total), y sus propiedades.
  var GRAFICAS = {
    "cuadrado": { funcion: true, f: function (x) { return x * x; },
      h: function (b) { return { xs: raices2(b) }; },
      inyectiva: false, paridad: "par", dominio: "ℝ", ambito: "[0, +∞)",
      nota: "La recta y = b corta dos veces si b > 0: f(−x) = f(x), así que dos preimágenes tienen la misma imagen." },
    "cubo": { funcion: true, f: function (x) { return x * x * x; },
      h: function (b) { return { xs: [Math.cbrt(b)] }; },
      inyectiva: true, paridad: "impar", dominio: "ℝ", ambito: "ℝ",
      nota: "Toda recta horizontal la corta una sola vez: es inyectiva, y como su ámbito es ℝ, también biyectiva." },
    "absoluto": { funcion: true, f: Math.abs,
      h: function (b) { return { xs: b > 0 ? [-b, b] : b === 0 ? [0] : [] }; },
      inyectiva: false, paridad: "par", dominio: "ℝ", ambito: "[0, +∞)",
      nota: "Como y = x², es par: simétrica respecto del eje y y no inyectiva." },
    "raiz": { funcion: true, f: function (x) { return x >= 0 ? Math.sqrt(x) : NaN; }, dom: function (x) { return x >= 0; },
      h: function (b) { return { xs: b >= 0 ? [b * b] : [] }; },
      inyectiva: true, paridad: "ninguna (su dominio no es simétrico)", dominio: "[0, +∞)", ambito: "[0, +∞)",
      nota: "Las rectas x = a con a < 0 no la cortan: no son parte del dominio." },
    "reciproca": { funcion: true, f: function (x) { return x === 0 ? NaN : 1 / x; }, dom: function (x) { return x !== 0; },
      h: function (b) { return { xs: b !== 0 ? [1 / b] : [] }; },
      inyectiva: true, paridad: "impar", dominio: "ℝ − {0}", ambito: "ℝ − {0}",
      nota: "Tiene asíntotas: la vertical x = 0 y la horizontal y = 0, que ninguna recta de la prueba logra cortar." },
    "seno": { funcion: true, f: Math.sin,
      h: function (b) {
        if (Math.abs(b) > 1) return { xs: [] };
        var s = Math.asin(b), xs = [];
        for (var k = -2; k <= 2; k++) [s + 2 * k * Math.PI, Math.PI - s + 2 * k * Math.PI].forEach(function (x) { if (Math.abs(x) <= VISTA && xs.every(function (y) { return Math.abs(y - x) > 1e-9; })) xs.push(x); });
        return { xs: xs, infinitos: true };
      },
      inyectiva: false, paridad: "impar", dominio: "ℝ", ambito: "[−1, 1]",
      nota: "Si |b| ≤ 1, la recta y = b la corta infinitas veces, porque el seno se repite cada 2π." },
    "circunferencia": { funcion: false,
      v: function (a) { return raices2(9 - a * a); },
      h: function (b) { return { xs: raices2(9 - b * b) }; },
      inyectiva: false, paridad: "—", dominio: "[−3, 3]", ambito: "[−3, 3]",
      nota: "Para cada a entre −3 y 3 hay dos valores de y: es una relación, no una función. Cada semicircunferencia, y = √(9 − x²) o y = −√(9 − x²), sí lo es." },
    "parabola-x": { funcion: false,
      v: function (a) { return raices2(a); },
      h: function (b) { return { xs: [b * b] }; },
      inyectiva: false, paridad: "—", dominio: "[0, +∞)", ambito: "ℝ",
      nota: "Cada x > 0 tiene dos valores de y, ±√x: es una relación. Su mitad de arriba, y = √x, sí es función." }
  };

  window.AsoesemGraficos[NOMBRE] = function (fig) {
    var G = window.AsoesemGraficosComun;
    var sel = fig.querySelector("select");
    var rangos = {};
    Array.prototype.forEach.call(fig.querySelectorAll("[data-recta]"), function (r) { rangos[r.getAttribute("data-recta")] = r; });
    var est = { g: "cuadrado", a: 2, b: 1 };
    var board = null, PA = null, PB = null;
    var v = function (n) { return fig.querySelector('[data-valor="' + n + '"]'); };

    function gr() { return GRAFICAS[est.g]; }
    function limitar(x) { return Math.max(-LIM, Math.min(LIM, Math.round(x * 4) / 4)); }
    // Los cortes con x = a: las y.
    function cortesV() {
      var g = gr();
      if (!g.funcion) return g.v(est.a);
      if (g.dom && !g.dom(est.a)) return [];
      return [g.f(est.a)];
    }
    function cortesH() { return gr().h(est.b); }

    function construir() {
      var C = G.colores(fig);
      board = G.tablero(fig, CAJA);
      G.ejes(board, C, CAJA);
      var trazo = { strokeColor: C.c1, strokeWidth: 3, fixed: true, highlight: false };
      // Cada gráfica, visible solo si está elegida.
      Object.keys(GRAFICAS).forEach(function (k) {
        var g = GRAFICAS[k], o = Object.assign({}, trazo, { visible: function () { return est.g === k; } });
        if (k === "circunferencia") board.create("circle", [[0, 0], 3], Object.assign({}, o, { fillOpacity: 0 }));
        else if (k === "parabola-x") board.create("curve", [function (t) { return t * t; }, function (t) { return t; }, -3, 3], o);
        else if (k === "reciproca") {
          board.create("functiongraph", [g.f, -VISTA, -0.05], o);
          board.create("functiongraph", [g.f, 0.05, VISTA], o);
        } else board.create("functiongraph", [g.f, -VISTA, VISTA], o);
      });
      // Las rectas y sus puntos para moverlas, sobre los ejes.
      var recta = { fixed: true, highlight: false, strokeWidth: 2, point1: { visible: false }, point2: { visible: false } };
      board.create("segment", [[function () { return est.a; }, CAJA[3]], [function () { return est.a; }, CAJA[1]]], Object.assign({}, recta, { strokeColor: C.c2 }));
      board.create("segment", [[CAJA[0], function () { return est.b; }], [CAJA[2], function () { return est.b; }]], Object.assign({}, recta, { strokeColor: C.c3, dash: 2 }));
      var asa = { name: "", size: 6, strokeColor: C.fondo, showInfobox: false };
      PA = board.create("point", [est.a, 0], Object.assign({}, asa, { fillColor: C.c2, highlightFillColor: C.c2 }));
      PB = board.create("point", [0, est.b], Object.assign({}, asa, { fillColor: C.c3, highlightFillColor: C.c3 }));
      G.tactil(PA); G.tactil(PB);
      G.texto(board, C, function () { return est.a + 0.3; }, CAJA[1] - 0.4, "x = a", C.c2, { fontSize: 13, anchorX: "left" });
      G.texto(board, C, CAJA[2] - 0.3, function () { return est.b + 0.35; }, "y = b", C.c3, { fontSize: 13, anchorX: "right" });
      // Los cortes (hasta 2 con la vertical y hasta 4 a la vista con la horizontal).
      var corte = { name: "", size: 4, fixed: true, highlight: false, strokeColor: C.fondo, showInfobox: false };
      [0, 1].forEach(function (i) {
        board.create("point", [function () { return est.a; }, function () { var c = cortesV(); return c[i] !== undefined ? c[i] : 0; }],
          Object.assign({}, corte, { fillColor: C.c2, visible: function () { var c = cortesV(); return c[i] !== undefined && Math.abs(c[i]) <= VISTA; } }));
      });
      [0, 1, 2, 3].forEach(function (i) {
        board.create("point", [function () { var c = cortesH().xs; return c[i] !== undefined ? c[i] : 0; }, function () { return est.b; }],
          Object.assign({}, corte, { fillColor: C.texto, visible: function () { var c = cortesH().xs; return c[i] !== undefined && Math.abs(c[i]) <= VISTA; } }));
      });

      PA.on("drag", function () { est.a = limitar(PA.X()); PA.moveTo([est.a, 0]); rangos.a.value = est.a; mostrar(); G.evento(NOMBRE, "arrastrar"); });
      PB.on("drag", function () { est.b = limitar(PB.Y()); PB.moveTo([0, est.b]); rangos.b.value = est.b; mostrar(); G.evento(NOMBRE, "arrastrar"); });
      board.update();
    }

    function cuantos(n, infinitos) {
      if (infinitos) return "infinitos";
      return n === 0 ? "ninguno" : n === 1 ? "1" : String(n);
    }

    function mostrar() {
      var g = gr(), cv = cortesV(), ch = cortesH();
      v("a").textContent = G.num(est.a, 2);
      v("b").textContent = G.num(est.b, 2);
      v("cortes-v").textContent = cuantos(cv.length) + (cv.length > 1 ? ": no es función" : "");
      v("cortes-h").textContent = cuantos(ch.xs.length, ch.infinitos) + (g.funcion && (ch.infinitos || ch.xs.length > 1) ? ": no es inyectiva" : "");
      v("funcion").textContent = g.funcion ? "Sí: ninguna recta vertical la corta dos veces" : "No: hay rectas verticales que la cortan dos veces";
      v("inyectiva").textContent = !g.funcion ? "—" : g.inyectiva ? "Sí: ninguna recta horizontal la corta dos veces" : "No: hay rectas horizontales que la cortan dos veces";
      v("paridad").textContent = g.paridad;
      v("dominio").textContent = g.dominio + " y " + g.ambito;
      v("nota").textContent = g.nota;
      G.anunciar(v("anuncio"), sel.options[sel.selectedIndex].text + ". La recta x = " + G.num(est.a, 2) + " la corta " + cuantos(cv.length) + (cv.length === 1 ? " vez" : " veces") + "; la recta y = " + G.num(est.b, 2) + ", " + cuantos(ch.xs.length, ch.infinitos) + (ch.xs.length === 1 && !ch.infinitos ? " vez" : " veces") + ". " + v("funcion").textContent + ".");
    }

    sel.addEventListener("change", function () {
      est.g = sel.value;
      board.update();
      mostrar();
      G.evento(NOMBRE, "funcion");
    });
    Object.keys(rangos).forEach(function (k) {
      rangos[k].addEventListener("input", function () {
        est[k] = Number(rangos[k].value);
        if (k === "a") PA.moveTo([est.a, 0]); else PB.moveTo([0, est.b]);
        board.update();
        mostrar();
        G.evento(NOMBRE, "deslizar");
      });
    });
    G.alCambiarTema(function () { JXG.JSXGraph.freeBoard(board); construir(); });

    construir();
    mostrar();
    sel.disabled = false;
    Object.keys(rangos).forEach(function (k) { rangos[k].disabled = false; });
    fig.classList.add("is-listo");
  };
})();
