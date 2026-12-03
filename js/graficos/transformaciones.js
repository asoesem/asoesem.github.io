/*
 * Transformaciones de funciones (_includes/graficos/transformaciones.html):
 * y = a·f(x − h) + k con una función base a elegir. Se ve la original
 * punteada, la transformada y el punto (h, k), imagen del origen de la base.
 * Analytics: grafico_interaccion {grafico: transformaciones, accion: funcion |
 * deslizar}, una vez por acción y visita.
 */
(function () {
  "use strict";
  window.AsoesemGraficos = window.AsoesemGraficos || {};
  var NOMBRE = "transformaciones";
  var CAJA = [-7, 7, 7, -7];

  // Cada función: cómo se calcula y cómo se escribe aplicada a un argumento.
  var FUNCIONES = {
    "cuadrado": { f: function (x) { return x * x; }, texto: function (u, solo) { return solo ? "x²" : "(" + u + ")²"; } },
    "valor-absoluto": { f: Math.abs, texto: function (u) { return "|" + u + "|"; } },
    "cubo": { f: function (x) { return x * x * x; }, texto: function (u, solo) { return solo ? "x³" : "(" + u + ")³"; } },
    "raiz": { f: function (x) { return x >= 0 ? Math.sqrt(x) : NaN; }, texto: function (u, solo) { return solo ? "√x" : "√(" + u + ")"; } },
    "seno": { f: Math.sin, texto: function (u, solo) { return solo ? "sen x" : "sen(" + u + ")"; } }
  };

  window.AsoesemGraficos[NOMBRE] = function (fig) {
    var G = window.AsoesemGraficosComun;
    var sel = fig.querySelector("select");
    var rangos = fig.querySelectorAll('input[type="range"]');
    var par = { a: 1, h: 2, k: 1 };
    var base = "cuadrado";
    var board = null;

    function F() { return FUNCIONES[base]; }
    function g(x) { return par.a * F().f(x - par.h) + par.k; }

    function construir() {
      var C = G.colores(fig);
      board = G.tablero(fig, CAJA);
      G.ejes(board, C, CAJA);
      board.create("functiongraph", [function (x) { return F().f(x); }], { strokeColor: C.c3, strokeWidth: 2, dash: 2, fixed: true, highlight: false });
      board.create("functiongraph", [g], { strokeColor: C.c1, strokeWidth: 3, fixed: true, highlight: false });
      board.create("point", [function () { return par.h; }, function () { return par.k; }], { name: "", size: 4, fixed: true, highlight: false, strokeColor: C.fondo, fillColor: C.texto, showInfobox: false });
      G.texto(board, C, function () { return par.h + 0.25; }, function () { return par.k + 0.45; }, "(h, k)", C.texto, { anchorX: "left" });
      board.update();
    }

    /* ---------- La ecuación y lo que hace cada parámetro ---------- */

    function ecuacion() {
      var a = par.a, h = par.h, k = par.k;
      var u = h === 0 ? "x" : "x " + (h > 0 ? "− " : "+ ") + G.num(Math.abs(h), 1);
      var cuerpo = F().texto(u, h === 0);
      var t;
      if (a === 0) t = "";
      else if (a === 1) t = cuerpo;
      else if (a === -1) t = "−" + cuerpo;
      else t = G.num(a, 1) + (base === "seno" ? " " : "") + cuerpo;
      if (a === 0) return "y = " + G.num(k, 1);
      if (k !== 0) t += (k > 0 ? " + " : " − ") + G.num(Math.abs(k), 1);
      return "y = " + t;
    }

    function efecto() {
      var a = par.a, h = par.h, k = par.k, partes = [];
      if (a === 0) return "Con a = 0 la gráfica se aplana: queda la recta horizontal y = k.";
      if (a < 0) partes.push("se refleja respecto del eje x");
      if (Math.abs(a) > 1) partes.push("se estira verticalmente por un factor de " + G.num(Math.abs(a), 1));
      if (Math.abs(a) < 1) partes.push("se comprime verticalmente por un factor de " + G.num(Math.abs(a), 1));
      if (h !== 0) partes.push("se desplaza " + G.num(Math.abs(h), 1) + (Math.abs(h) === 1 ? " unidad" : " unidades") + (h > 0 ? " a la derecha" : " a la izquierda"));
      if (k !== 0) partes.push("se desplaza " + G.num(Math.abs(k), 1) + (Math.abs(k) === 1 ? " unidad" : " unidades") + (k > 0 ? " hacia arriba" : " hacia abajo"));
      if (!partes.length) return "Sin transformaciones: la gráfica coincide con la original.";
      var t = partes.length === 1 ? partes[0] : partes.slice(0, -1).join(", ") + " y " + partes[partes.length - 1];
      return t.charAt(0).toUpperCase() + t.slice(1) + ".";
    }

    function mostrar() {
      fig.querySelector('[data-valor="original"]').textContent = "y = " + F().texto("x", true);
      fig.querySelector('[data-valor="ecuacion"]').textContent = ecuacion();
      fig.querySelector('[data-valor="efecto"]').textContent = efecto();
      ["a", "h", "k"].forEach(function (p) { fig.querySelector('[data-valor="' + p + '"]').textContent = G.num(par[p], 1); });
      G.anunciar(fig.querySelector('[data-valor="anuncio"]'), ecuacion() + ". " + efecto());
    }

    sel.addEventListener("change", function () {
      base = sel.value;
      board.update();
      mostrar();
      G.evento(NOMBRE, "funcion");
    });
    Array.prototype.forEach.call(rangos, function (r) {
      r.addEventListener("input", function () {
        par[r.getAttribute("data-parametro")] = Number(r.value);
        board.update();
        mostrar();
        G.evento(NOMBRE, "deslizar");
      });
    });
    G.alCambiarTema(function () { JXG.JSXGraph.freeBoard(board); construir(); });

    construir();
    mostrar();
    sel.disabled = false;
    Array.prototype.forEach.call(rangos, function (r) { r.disabled = false; });
    fig.classList.add("is-listo");
  };
})();
