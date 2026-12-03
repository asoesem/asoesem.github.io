/*
 * Un triángulo para las leyes de senos y de cosenos
 * (_includes/graficos/triangulo.html): los vértices A, B y C se arrastran
 * (ajustados a medias unidades) o se escriben. Lados: a = BC, b = CA, c = AB;
 * ángulos: α en A, β en B, γ en C. El panel muestra que a/sen α = b/sen β =
 * c/sen γ (es el diámetro de la circunferencia circunscrita) y que
 * a² = b² + c² − 2bc cos α, y la ley de tangentes,
 * (a + b)/(a − b) = tan ½(α + β)/tan ½(α − β).
 * Analytics: grafico_interaccion {grafico: triangulo, accion: arrastrar | escribir}.
 */
(function () {
  "use strict";
  window.AsoesemGraficos = window.AsoesemGraficos || {};
  var NOMBRE = "triangulo";
  var CAJA = [-6, 6, 6, -6];
  var LIM = 5.5;

  window.AsoesemGraficos[NOMBRE] = function (fig) {
    var G = window.AsoesemGraficosComun;
    var SEN = fig.getAttribute("data-seno") || "sen";
    var cajas = {};
    Array.prototype.forEach.call(fig.querySelectorAll("[data-coord]"), function (c) { cajas[c.getAttribute("data-coord")] = c; });
    var pos = { Ax: -4, Ay: -2, Bx: 4, By: -2, Cx: 1, Cy: 3.5 };
    var board = null, V = {};

    function limitar(v) { return Math.max(-LIM, Math.min(LIM, Math.round(v * 2) / 2)); }
    function dist(P, Q) { return Math.hypot(P.X() - Q.X(), P.Y() - Q.Y()); }
    // Ángulo interior en P, entre los lados hacia Q y R (en radianes).
    function angulo(P, Q, R) {
      var ux = Q.X() - P.X(), uy = Q.Y() - P.Y(), vx = R.X() - P.X(), vy = R.Y() - P.Y();
      return Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy)))));
    }
    function area2() { return Math.abs((V.B.X() - V.A.X()) * (V.C.Y() - V.A.Y()) - (V.C.X() - V.A.X()) * (V.B.Y() - V.A.Y())); }

    function construir() {
      var C = G.colores(fig);
      board = G.tablero(fig, CAJA);
      G.ejes(board, C, CAJA);
      var punto = { name: "", size: 6, snapToGrid: true, snapSizeX: 0.5, snapSizeY: 0.5, strokeColor: C.fondo, fillColor: C.texto, highlightFillColor: C.texto, highlightStrokeColor: C.fondo, showInfobox: false };
      V.A = board.create("point", [pos.Ax, pos.Ay], punto);
      V.B = board.create("point", [pos.Bx, pos.By], punto);
      V.C = board.create("point", [pos.Cx, pos.Cy], punto);
      G.tactil(V.A); G.tactil(V.B); G.tactil(V.C);
      board.create("polygon", [V.A, V.B, V.C], { fillColor: C.c1, fillOpacity: 0.08, highlight: false, fixed: true, vertices: { visible: false }, borders: { strokeColor: C.c2, strokeWidth: 3, highlight: false, fixed: true } });
      // Los ángulos interiores, con su arco.
      [["A", "B", "C", "α"], ["B", "C", "A", "β"], ["C", "A", "B", "γ"]].forEach(function (t) {
        board.create("nonreflexangle", [V[t[1]], V[t[0]], V[t[2]]], { radius: 0.8, name: "", fillColor: C.c1, fillOpacity: 0.18, strokeColor: C.c1, strokeWidth: 1.2, fixed: true, highlight: false });
        // La letra del ángulo, hacia el interior, sobre la bisectriz.
        G.texto(board, C, function () { return bis(t[0], t[1], t[2])[0]; }, function () { return bis(t[0], t[1], t[2])[1]; }, t[3], C.c1, { fontSize: 15 });
      });
      // Los vértices y los lados, hacia afuera.
      var cx = function () { return (V.A.X() + V.B.X() + V.C.X()) / 3; }, cy = function () { return (V.A.Y() + V.B.Y() + V.C.Y()) / 3; };
      ["A", "B", "C"].forEach(function (n) {
        G.texto(board, C, function () { return afuera(V[n].X(), V[n].Y(), cx(), cy(), 0.5)[0]; }, function () { return afuera(V[n].X(), V[n].Y(), cx(), cy(), 0.5)[1]; }, n, C.texto, { fontSize: 16 });
      });
      [["B", "C", "a"], ["C", "A", "b"], ["A", "B", "c"]].forEach(function (t) {
        var mx = function () { return (V[t[0]].X() + V[t[1]].X()) / 2; }, my = function () { return (V[t[0]].Y() + V[t[1]].Y()) / 2; };
        G.texto(board, C, function () { return afuera(mx(), my(), cx(), cy(), 0.4)[0]; }, function () { return afuera(mx(), my(), cx(), cy(), 0.4)[1]; }, t[2], C.c2, { fontSize: 16 });
      });

      ["A", "B", "C"].forEach(function (n) {
        V[n].on("drag", function () {
          var x = limitar(V[n].X()), y = limitar(V[n].Y());
          if (x !== V[n].X() || y !== V[n].Y()) V[n].moveTo([x, y]);
          pos[n + "x"] = x; pos[n + "y"] = y;
          mostrar(true);
          G.evento(NOMBRE, "arrastrar");
        });
      });
      board.update();
    }

    // Un punto a distancia d de (x, y), alejándose del baricentro.
    function afuera(x, y, gx, gy, d) {
      var dx = x - gx, dy = y - gy, l = Math.hypot(dx, dy) || 1;
      return [x + dx / l * d, y + dy / l * d];
    }
    // Un punto sobre la bisectriz del ángulo en P, a 1.25 del vértice.
    function bis(p, q, r) {
      var P = V[p], Q = V[q], R = V[r];
      var ux = Q.X() - P.X(), uy = Q.Y() - P.Y(), vx = R.X() - P.X(), vy = R.Y() - P.Y();
      var lu = Math.hypot(ux, uy) || 1, lv = Math.hypot(vx, vy) || 1;
      var bx = ux / lu + vx / lv, by = uy / lu + vy / lv, lb = Math.hypot(bx, by) || 1;
      return [P.X() + bx / lb * 1.25, P.Y() + by / lb * 1.25];
    }

    function mostrar(desdeTablero) {
      if (desdeTablero) Object.keys(cajas).forEach(function (k) { cajas[k].value = pos[k]; });
      var v = function (n) { return fig.querySelector('[data-valor="' + n + '"]'); };
      var a = dist(V.B, V.C), b = dist(V.C, V.A), c = dist(V.A, V.B);
      var degenerado = area2() < 1e-9;
      v("lados").textContent = G.num(a, 2) + ", " + G.num(b, 2) + ", " + G.num(c, 2);
      if (degenerado) {
        ["angulos", "razon-a", "razon-b", "razon-c", "cosenos", "tangentes"].forEach(function (n) { v(n).textContent = "—"; });
        v("nota").textContent = "Los tres vértices están alineados: no forman un triángulo.";
        G.anunciar(v("anuncio"), v("nota").textContent);
        return;
      }
      var al = angulo(V.A, V.B, V.C), be = angulo(V.B, V.C, V.A), ga = angulo(V.C, V.A, V.B);
      var g = function (x) { return G.num(x * 180 / Math.PI, 1) + "°"; };
      v("angulos").textContent = g(al) + ", " + g(be) + ", " + g(ga);
      v("razon-a").textContent = G.num(a / Math.sin(al), 3);
      v("razon-b").textContent = G.num(b / Math.sin(be), 3);
      v("razon-c").textContent = G.num(c / Math.sin(ga), 3);
      v("cosenos").textContent = G.num(a * a, 2) + " = " + G.num(b * b + c * c - 2 * b * c * Math.cos(al), 2);
      // Ley de tangentes: con a = b (y α = β) los dos cocientes dividen entre 0.
      v("tangentes").textContent = Math.abs(a - b) < 1e-9 ? "a = b: no se aplica" :
        G.num((a + b) / (a - b), 3) + " = " + G.num(Math.tan((al + be) / 2) / Math.tan((al - be) / 2), 3);
      v("nota").textContent = "Los ángulos suman " + G.num((al + be + ga) * 180 / Math.PI, 1) + "°. Las tres razones son el diámetro de la circunferencia que pasa por A, B y C.";
      G.anunciar(v("anuncio"), "Lados " + v("lados").textContent + ". Ángulos " + v("angulos").textContent + ". a entre " + SEN + " alfa: " + v("razon-a").textContent + ".");
    }

    Object.keys(cajas).forEach(function (k) {
      cajas[k].addEventListener("input", function () {
        if (cajas[k].value === "" || isNaN(Number(cajas[k].value))) return;
        pos[k] = limitar(Number(cajas[k].value));
        ["A", "B", "C"].forEach(function (n) { V[n].moveTo([pos[n + "x"], pos[n + "y"]]); });
        board.update();
        mostrar(false);
        G.evento(NOMBRE, "escribir");
      });
      cajas[k].addEventListener("change", function () { cajas[k].value = pos[k]; });
    });
    G.alCambiarTema(function () { JXG.JSXGraph.freeBoard(board); construir(); mostrar(false); });

    construir();
    mostrar(true);
    Object.keys(cajas).forEach(function (k) { cajas[k].disabled = false; });
    fig.classList.add("is-listo");
  };
})();
