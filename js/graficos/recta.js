/*
 * La recta por dos puntos (_includes/graficos/recta.html): P₁ y P₂ se
 * arrastran (ajustados a coordenadas enteras) o se escriben; se ven la recta,
 * Δx y Δy, y en el panel la pendiente, la ecuación (con fracciones
 * simplificadas), la distancia y el punto medio.
 * Analytics: grafico_interaccion {grafico: recta, accion: arrastrar | escribir}.
 */
(function () {
  "use strict";
  window.AsoesemGraficos = window.AsoesemGraficos || {};
  var NOMBRE = "recta";
  var CAJA = [-8, 8, 8, -8];
  var LIM = 7;

  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function menos(t) { return String(t).replace("-", "−"); }
  // p/q simplificada: «2/3», «−4», «0».
  function fraccion(p, q) {
    if (q < 0) { p = -p; q = -q; }
    var d = mcd(p, q); p /= d; q /= d;
    return q === 1 ? menos(p) : menos(p) + "/" + q;
  }

  window.AsoesemGraficos[NOMBRE] = function (fig) {
    var G = window.AsoesemGraficosComun;
    var cajas = {};
    Array.prototype.forEach.call(fig.querySelectorAll("[data-coord]"), function (c) { cajas[c.getAttribute("data-coord")] = c; });
    var pos = { x1: -3, y1: -1, x2: 3, y2: 3 };
    var board = null, P1 = null, P2 = null;

    function limitar(v) { return Math.max(-LIM, Math.min(LIM, Math.round(v))); }

    function construir() {
      var C = G.colores(fig);
      board = G.tablero(fig, CAJA);
      G.ejes(board, C, CAJA);
      var punto = { name: "", size: 6, snapToGrid: true, snapSizeX: 1, snapSizeY: 1, strokeColor: C.fondo, fillColor: C.texto, highlightFillColor: C.texto, highlightStrokeColor: C.fondo, showInfobox: false };
      P1 = board.create("point", [pos.x1, pos.y1], punto);
      P2 = board.create("point", [pos.x2, pos.y2], punto);
      G.tactil(P1); G.tactil(P2);
      var distintos = function () { return P1.X() !== P2.X() || P1.Y() !== P2.Y(); };
      board.create("line", [P1, P2], { strokeColor: C.c1, strokeWidth: 3, fixed: true, highlight: false, visible: distintos });
      // Δx (horizontal) y Δy (vertical), punteados.
      var esquina = [function () { return P2.X(); }, function () { return P1.Y(); }];
      var aux = { fixed: true, highlight: false, dash: 2, strokeColor: C.c2, strokeWidth: 2, point1: { visible: false }, point2: { visible: false } };
      board.create("segment", [P1, esquina], aux);
      board.create("segment", [esquina, P2], aux);
      G.texto(board, C, function () { return (P1.X() + P2.X()) / 2; }, function () { return P1.Y() + (P2.Y() >= P1.Y() ? -0.45 : 0.45); },
        function () { return "Δx = " + menos(P2.X() - P1.X()); }, C.c2, { visible: function () { return P1.X() !== P2.X(); } });
      G.texto(board, C, function () { return P2.X() + (P2.X() >= P1.X() ? 1 : -1); }, function () { return (P1.Y() + P2.Y()) / 2; },
        function () { return "Δy = " + menos(P2.Y() - P1.Y()); }, C.c2, { visible: function () { return P1.Y() !== P2.Y(); } });
      G.texto(board, C, function () { return P1.X() - 0.35; }, function () { return P1.Y() + 0.5; }, "P₁", C.texto);
      G.texto(board, C, function () { return P2.X() - 0.35; }, function () { return P2.Y() + 0.5; }, "P₂", C.texto);
      board.create("point", [function () { return (P1.X() + P2.X()) / 2; }, function () { return (P1.Y() + P2.Y()) / 2; }],
        { name: "", size: 3, fixed: true, highlight: false, strokeColor: C.c1, fillColor: C.fondo, showInfobox: false, visible: distintos });

      [P1, P2].forEach(function (P, i) {
        P.on("drag", function () {
          // Dentro del dibujo y en coordenadas enteras.
          var x = limitar(P.X()), y = limitar(P.Y());
          if (x !== P.X() || y !== P.Y()) P.moveTo([x, y]);
          pos["x" + (i + 1)] = x; pos["y" + (i + 1)] = y;
          mostrar(true);
          G.evento(NOMBRE, "arrastrar");
        });
      });
      board.update();
    }

    function mostrar(desdeTablero) {
      var x1 = pos.x1, y1 = pos.y1, x2 = pos.x2, y2 = pos.y2;
      if (desdeTablero) { cajas.x1.value = x1; cajas.y1.value = y1; cajas.x2.value = x2; cajas.y2.value = y2; }
      var dx = x2 - x1, dy = y2 - y1;
      var v = function (n) { return fig.querySelector('[data-valor="' + n + '"]'); };
      v("deltas").textContent = menos(dx) + ", " + menos(dy);
      var d2 = dx * dx + dy * dy, raiz = Math.round(Math.sqrt(d2));
      v("distancia").textContent = raiz * raiz === d2 ? String(raiz) : "√" + d2 + " ≈ " + G.num(Math.sqrt(d2), 2);
      v("medio").textContent = "(" + fraccion(x1 + x2, 2) + ", " + fraccion(y1 + y2, 2) + ")";
      var pendiente, ecuacion;
      if (dx === 0 && dy === 0) {
        pendiente = "—"; ecuacion = "Los puntos coinciden: hay infinitas rectas";
      } else if (dx === 0) {
        pendiente = "no está definida (Δx = 0)"; ecuacion = "x = " + menos(x1);
      } else {
        var m = fraccion(dy, dx);
        var bruta = menos(dy) + "/" + menos(dx);   // Δy/Δx tal cual
        pendiente = (bruta !== m ? bruta + " = " : "") + m + (m.indexOf("/") > 0 ? " ≈ " + G.num(dy / dx, 3) : "");
        // b = y₁ − m·x₁ = (y₁·Δx − Δy·x₁)/Δx
        var bNum = y1 * dx - dy * x1;
        var b = fraccion(bNum, dx);
        var mx = m === "0" ? "" : m === "1" ? "x" : m === "−1" ? "−x" : (m.indexOf("/") > 0 ? (m.charAt(0) === "−" ? "−(" + m.slice(1) + ")x" : "(" + m + ")x") : m + "x");
        if (!mx) ecuacion = "y = " + b;
        else ecuacion = "y = " + mx + (bNum === 0 ? "" : (b.charAt(0) === "−" ? " − " + b.slice(1) : " + " + b));
      }
      v("pendiente").textContent = pendiente;
      v("ecuacion").textContent = ecuacion;
      G.anunciar(v("anuncio"), "P1 = (" + x1 + ", " + y1 + "), P2 = (" + x2 + ", " + y2 + "). Pendiente " + pendiente + ". " + ecuacion + ".");
    }

    Object.keys(cajas).forEach(function (k) {
      cajas[k].addEventListener("input", function () {
        if (cajas[k].value === "" || isNaN(Number(cajas[k].value))) return;
        pos[k] = limitar(Number(cajas[k].value));
        P1.moveTo([pos.x1, pos.y1]); P2.moveTo([pos.x2, pos.y2]);
        board.update();
        mostrar(false);
        G.evento(NOMBRE, "escribir");
      });
      cajas[k].addEventListener("change", function () { cajas[k].value = pos[k]; });
    });
    G.alCambiarTema(function () { JXG.JSXGraph.freeBoard(board); construir(); });

    construir();
    mostrar(true);
    Object.keys(cajas).forEach(function (k) { cajas[k].disabled = false; });
    fig.classList.add("is-listo");
  };
})();
