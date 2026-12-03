/*
 * El plano complejo (_includes/graficos/plano-complejo.html): z = a + bi se
 * arrastra (ajustado a enteros) o se escribe; se ven el vector de O a z, las
 * partes real e imaginaria, el módulo r y el argumento θ (de 0° a 360°), y en
 * el panel las formas binómica y polar. El selector agrega el conjugado z̄,
 * la potencia zⁿ (De Moivre: módulo rⁿ, argumento nθ) o las n raíces
 * n-ésimas (módulo ⁿ√r, argumentos (θ + 2kπ)/n: un polígono regular).
 * Analytics: grafico_interaccion {grafico: plano-complejo, accion: arrastrar |
 * escribir | mostrar | deslizar}.
 */
(function () {
  "use strict";
  window.AsoesemGraficos = window.AsoesemGraficos || {};
  var NOMBRE = "plano-complejo";
  var CAJA = [-6, 6, 6, -6];
  var LIM = 5;

  window.AsoesemGraficos[NOMBRE] = function (fig) {
    var G = window.AsoesemGraficosComun;
    var SEN = fig.getAttribute("data-seno") || "sen";
    var cajas = {};
    Array.prototype.forEach.call(fig.querySelectorAll("[data-coord]"), function (c) { cajas[c.getAttribute("data-coord")] = c; });
    var sel = fig.querySelector("select");
    var rango = fig.querySelector('input[type="range"]');
    var pos = { a: -3, b: 4 }, modo = "nada", n = 3;
    var board = null, Z = null;
    var v = function (k) { return fig.querySelector('[data-valor="' + k + '"]'); };

    function limitar(x) { return Math.max(-LIM, Math.min(LIM, Math.round(x))); }
    function modulo() { return Math.hypot(pos.a, pos.b); }
    function argumento() { var t = Math.atan2(pos.b, pos.a); return t < 0 ? t + 2 * Math.PI : t; }
    function grados(t) { return G.num(t * 180 / Math.PI, 1) + "°"; }
    // a + bi con signos y sin términos vacíos: «−3 + 4i», «2i», «−i», «0».
    function binomica(a, b, dec) {
      var A = G.num(a, dec), B = G.num(Math.abs(b), dec);
      if (B === "0") return A;
      var bi = (B === "1" ? "" : B) + "i";
      if (A === "0") return (b < 0 ? "−" : "") + bi;
      return A + (b < 0 ? " − " : " + ") + bi;
    }
    // √(a² + b²) exacta si es entera; si no, √k ≈ …
    function raizDe(k) {
      var r = Math.round(Math.sqrt(k));
      return r * r === k ? String(r) : "√" + k + " ≈ " + G.num(Math.sqrt(k), 2);
    }

    // Las n raíces n-ésimas, o zⁿ, como [x, y].
    function raices() {
      var r = Math.pow(modulo(), 1 / n), t = argumento(), out = [];
      for (var k = 0; k < n; k++) {
        var a = (t + 2 * k * Math.PI) / n;
        out.push([r * Math.cos(a), r * Math.sin(a)]);
      }
      return out;
    }
    function potencia() {
      var r = Math.pow(modulo(), n), t = argumento() * n;
      return [r * Math.cos(t), r * Math.sin(t)];
    }
    function dentro(p) { return Math.abs(p[0]) <= CAJA[2] && Math.abs(p[1]) <= CAJA[1]; }

    function construir() {
      var C = G.colores(fig);
      board = G.tablero(fig, CAJA);
      G.ejes(board, C, CAJA);
      G.texto(board, C, CAJA[2] - 0.5, -0.45, "Re", C.suave, { fontSize: 13 });
      G.texto(board, C, 0.55, CAJA[1] - 0.4, "Im", C.suave, { fontSize: 13 });
      var O = board.create("point", [0, 0], { visible: false, fixed: true });
      Z = board.create("point", [pos.a, pos.b], { name: "", size: 6, snapToGrid: true, snapSizeX: 1, snapSizeY: 1, strokeColor: C.fondo, fillColor: C.texto, highlightFillColor: C.texto, highlightStrokeColor: C.fondo, showInfobox: false });
      G.tactil(Z);
      var noCero = function () { return pos.a !== 0 || pos.b !== 0; };
      // Las partes real e imaginaria, punteadas.
      var aux = { fixed: true, highlight: false, dash: 2, strokeColor: C.c2, strokeWidth: 2, point1: { visible: false }, point2: { visible: false } };
      board.create("segment", [[function () { return Z.X(); }, 0], Z], aux);
      board.create("segment", [[0, function () { return Z.Y(); }], Z], aux);
      G.texto(board, C, function () { return Z.X() / 2; }, function () { return Z.Y() >= 0 ? -0.45 : 0.45; }, function () { return "a = " + G.num(Z.X(), 0); }, C.c2, { visible: function () { return Z.X() !== 0; } });
      G.texto(board, C, function () { return Z.X() >= 0 ? -0.75 : 0.75; }, function () { return Z.Y() / 2; }, function () { return "b = " + G.num(Z.Y(), 0); }, C.c2, { visible: function () { return Z.Y() !== 0; } });
      // El vector de O a z y el argumento θ.
      board.create("arrow", [O, Z], { strokeColor: C.c1, strokeWidth: 3, fixed: true, highlight: false, visible: noCero, lastArrow: { type: 2, size: 5 } });
      var X1 = board.create("point", [1, 0], { visible: false, fixed: true });
      board.create("angle", [X1, O, Z], { radius: 0.7, name: "", fillColor: C.c1, fillOpacity: 0.15, strokeColor: C.c1, strokeWidth: 1.2, fixed: true, highlight: false, visible: function () { return noCero() && !(pos.b === 0 && pos.a > 0); } });
      G.texto(board, C, function () { var t = argumento() / 2; return 1.15 * Math.cos(t); }, function () { var t = argumento() / 2; return 1.15 * Math.sin(t); }, "θ", C.c1, { fontSize: 15, visible: function () { return noCero() && !(pos.b === 0 && pos.a > 0); } });
      G.texto(board, C, function () { return Z.X() + (Z.X() >= 0 ? 0.45 : -0.45); }, function () { return Z.Y() + (Z.Y() >= 0 ? 0.45 : -0.45); }, "z", C.texto, { fontSize: 16 });

      // El conjugado.
      var conj = function () { return modo === "conjugado"; };
      var Zc = board.create("point", [function () { return Z.X(); }, function () { return -Z.Y(); }], { name: "", size: 4, fixed: true, highlight: false, strokeColor: C.c3, fillColor: C.fondo, showInfobox: false, visible: function () { return conj() && pos.b !== 0; } });
      board.create("arrow", [O, Zc], { strokeColor: C.c3, strokeWidth: 2, dash: 2, fixed: true, highlight: false, visible: function () { return conj() && pos.b !== 0; } });
      G.texto(board, C, function () { return Z.X() + (Z.X() >= 0 ? 0.45 : -0.45); }, function () { return -Z.Y() + (Z.Y() >= 0 ? -0.45 : 0.45); }, "z̄", C.c3, { fontSize: 16, visible: function () { return conj() && pos.b !== 0; } });

      // La potencia zⁿ.
      var pot = function () { return modo === "potencia" && noCero() && dentro(potencia()); };
      var Zn = board.create("point", [function () { return potencia()[0]; }, function () { return potencia()[1]; }], { name: "", size: 5, fixed: true, highlight: false, strokeColor: C.fondo, fillColor: C.c3, showInfobox: false, visible: pot });
      board.create("arrow", [O, Zn], { strokeColor: C.c3, strokeWidth: 2, fixed: true, highlight: false, visible: pot });
      G.texto(board, C, function () { var p = potencia(); return p[0] + (p[0] >= 0 ? 0.5 : -0.5); }, function () { var p = potencia(); return p[1] + (p[1] >= 0 ? 0.45 : -0.45); }, function () { return "zⁿ".replace("ⁿ", "⁰¹²³⁴⁵⁶".charAt(n)); }, C.c3, { fontSize: 15, visible: pot });

      // Las raíces: n puntos sobre la circunferencia de radio ⁿ√r.
      var hayRaices = function () { return modo === "raices" && noCero(); };
      board.create("circle", [O, function () { return Math.pow(modulo(), 1 / n); }], { strokeColor: C.c3, strokeWidth: 1, dash: 2, fillOpacity: 0, fixed: true, highlight: false, visible: hayRaices });
      var puntos = [];
      for (var k = 0; k < 6; k++) {
        (function (k) {
          puntos.push(board.create("point", [function () { return k < n ? raices()[k][0] : 0; }, function () { return k < n ? raices()[k][1] : 0; }], { name: "", size: 4, fixed: true, highlight: false, strokeColor: C.fondo, fillColor: C.c3, showInfobox: false, visible: function () { return hayRaices() && k < n; } }));
          G.texto(board, C, function () { var p = raices()[k] || [0, 0], l = Math.hypot(p[0], p[1]) || 1; return p[0] + p[0] / l * 0.45; }, function () { var p = raices()[k] || [0, 0], l = Math.hypot(p[0], p[1]) || 1; return p[1] + p[1] / l * 0.45; }, "w" + "₀₁₂₃₄₅".charAt(k), C.c3, { fontSize: 13, visible: function () { return hayRaices() && k < n; } });
        })(k);
      }
      // El polígono regular que forman (se dibuja por lados, porque n cambia).
      for (var j = 0; j < 6; j++) {
        (function (j) {
          board.create("segment", [[function () { return j < n ? raices()[j][0] : 0; }, function () { return j < n ? raices()[j][1] : 0; }], [function () { return j < n ? raices()[(j + 1) % n][0] : 0; }, function () { return j < n ? raices()[(j + 1) % n][1] : 0; }]],
            { strokeColor: C.c3, strokeWidth: 1.5, fixed: true, highlight: false, visible: function () { return hayRaices() && j < n; }, point1: { visible: false }, point2: { visible: false } });
        })(j);
      }

      Z.on("drag", function () {
        var a = limitar(Z.X()), b = limitar(Z.Y());
        if (a !== Z.X() || b !== Z.Y()) Z.moveTo([a, b]);
        pos.a = a; pos.b = b;
        mostrar(true);
        G.evento(NOMBRE, "arrastrar");
      });
      board.update();
    }

    function mostrar(desdeTablero) {
      var a = pos.a, b = pos.b;
      if (desdeTablero) { cajas.a.value = a; cajas.b.value = b; }
      var r = modulo(), t = argumento(), cero = a === 0 && b === 0;
      v("binomica").textContent = "z = " + binomica(a, b, 0);
      v("modulo").textContent = raizDe(a * a + b * b);
      v("argumento").textContent = cero ? "no está definido (z = 0)" : grados(t) + " ≈ " + G.num(t, 3) + " rad";
      // El módulo exacto: 5, √2…
      var k2 = a * a + b * b, rTxt = Math.round(r) === r ? String(r) : "√" + k2;
      v("polar").textContent = cero ? "0" : (rTxt === "1" ? "" : rTxt) + "(cos " + grados(t) + " + i " + SEN + " " + grados(t) + ")";
      var fila = fig.querySelector("[data-solo-extra]"), nota = "";
      fig.querySelector("[data-solo-n]").hidden = modo !== "potencia" && modo !== "raices";
      v("n").textContent = n;
      fila.hidden = modo === "nada";
      if (modo === "conjugado") {
        v("extra-nombre").textContent = "Conjugado z̄";
        v("extra").textContent = binomica(a, -b, 0);
        nota = "El conjugado es el reflejo de z en el eje real: mismo módulo y argumento opuesto. Además, z · z̄ = " + (a * a + b * b) + " = |z|².";
      } else if (modo === "potencia") {
        var p = potencia();
        v("extra-nombre").textContent = "z" + "⁰¹²³⁴⁵⁶".charAt(n);
        v("extra").textContent = cero ? "0" : binomica(p[0], p[1], 2);
        nota = cero ? "" : "Con De Moivre: el módulo se eleva a la n (" + G.num(Math.pow(r, n), 2) + ") y el argumento se multiplica por n (" + grados(n * t) + (n * t >= 2 * Math.PI ? ", es decir, " + grados(n * t % (2 * Math.PI)) : "") + ")." + (dentro(p) ? "" : " Queda fuera del dibujo.");
      } else if (modo === "raices") {
        v("extra-nombre").textContent = "Raíces " + ["", "", "cuadradas", "cúbicas", "cuartas", "quintas", "sextas"][n];
        // Una raíz por línea.
        v("extra").innerHTML = cero ? "0" : raices().map(function (w, k) { return "w" + "₀₁₂₃₄₅".charAt(k) + " = " + binomica(w[0], w[1], 2); }).join("<br>");
        nota = cero ? "" : "Las " + n + " raíces tienen módulo " + "  ²³⁴⁵⁶".charAt(n) + "√" + (Math.round(r) === r ? String(r) : "(" + rTxt + ")") + " ≈ " + G.num(Math.pow(r, 1 / n), 3) + " y están separadas por 360°/" + n + " = " + G.num(360 / n, 1) + "°: forman un " + ["", "", "segmento", "triángulo equilátero", "cuadrado", "pentágono regular", "hexágono regular"][n] + ".";
      }
      v("nota").textContent = nota;
      G.anunciar(v("anuncio"), "z = " + binomica(a, b, 0) + ". Módulo " + v("modulo").textContent + ". Argumento " + v("argumento").textContent + "." + (fila.hidden ? "" : " " + v("extra-nombre").textContent + ": " + v("extra").textContent + "."));
    }

    Object.keys(cajas).forEach(function (k) {
      cajas[k].addEventListener("input", function () {
        if (cajas[k].value === "" || isNaN(Number(cajas[k].value))) return;
        pos[k] = limitar(Number(cajas[k].value));
        Z.moveTo([pos.a, pos.b]);
        board.update();
        mostrar(false);
        G.evento(NOMBRE, "escribir");
      });
      cajas[k].addEventListener("change", function () { cajas[k].value = pos[k]; });
    });
    sel.addEventListener("change", function () {
      modo = sel.value;
      board.update();
      mostrar(false);
      G.evento(NOMBRE, "mostrar");
    });
    rango.addEventListener("input", function () {
      n = Number(rango.value);
      board.update();
      mostrar(false);
      G.evento(NOMBRE, "deslizar");
    });
    G.alCambiarTema(function () { JXG.JSXGraph.freeBoard(board); construir(); });

    construir();
    mostrar(true);
    Object.keys(cajas).forEach(function (k) { cajas[k].disabled = false; });
    sel.disabled = false;
    rango.disabled = false;
    fig.classList.add("is-listo");
  };
})();
