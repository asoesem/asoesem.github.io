/*
 * Círculo trigonométrico interactivo (_includes/graficos/circulo-trigonometrico.html),
 * con JSXGraph; lo carga js/graficos.js.
 *
 * - El lector arrastra P sobre el círculo o usa el deslizador (teclado y
 *   lectores de pantalla). Al arrastrar, el ángulo se ajusta a grados enteros
 *   y, cerca de un múltiplo de 15°, a ese ángulo notable.
 * - Se ven el radio, el coseno (horizontal) y el seno (vertical), el cuadrante
 *   resaltado y, al lado, los valores, sus signos y sen² θ + cos² θ = 1.
 * - «Mostrar −θ» dibuja el ángulo opuesto (paridad): mismo coseno, seno opuesto.
 * - Colores del sitio (claro y oscuro: se redibuja al cambiar el tema).
 * - Analytics: grafico_interaccion {grafico, accion: arrastrar | deslizar |
 *   opuesto}, una vez por acción y visita.
 */
(function () {
  "use strict";
  window.AsoesemGraficos = window.AsoesemGraficos || {};
  var NOMBRE = "circulo-trigonometrico";
  var ROMANOS = ["", "I", "II", "III", "IV"];

  window.AsoesemGraficos[NOMBRE] = function (fig) {
    var tablero = fig.querySelector(".grafico-circulo__tablero");
    var rango = fig.querySelector('input[type="range"]');
    var opuestoBtn = fig.querySelector(".grafico-circulo__opuesto");
    var anuncio = fig.querySelector('[data-valor="anuncio"]');
    var ang = Number(rango.value) || 0;   // en grados, de 0 a 360
    var opuesto = false;
    var board = null, P = null, delOpuesto = [];
    // Opciones del include: la tangente (O, Q, R, T y RT = tan θ), el nombre
    // del ángulo y cómo se escribe el seno.
    var TAN = fig.getAttribute("data-tangente") === "true";
    var T = fig.getAttribute("data-simbolo") || "θ";
    var SEN = fig.getAttribute("data-seno") || "sen";

    function rad() { return ang * Math.PI / 180; }
    function c() { return Math.cos(rad()); }
    function s() { return Math.sin(rad()); }
    // 0 si el lado terminal está sobre un eje.
    function cuadrante() {
      var a = ((ang % 360) + 360) % 360;
      return a % 90 === 0 ? 0 : Math.floor(a / 90) + 1;
    }

    function colores() {
      var cs = getComputedStyle(fig);
      function v(n) { return cs.getPropertyValue(n).trim(); }
      return {
        texto: v("--heading-font-color"), suave: v("--text-alt-color"),
        seno: v("--grafico-seno"), coseno: v("--grafico-coseno"),
        cuadrante: v("--grafico-cuadrante"), fondo: v("--background-color")
      };
    }

    function construir() {
      var C = colores();
      board = JXG.JSXGraph.initBoard(tablero.id, {
        boundingbox: [-1.5, 1.4, 1.5, -1.4], keepaspectratio: true, axis: false,
        showCopyright: false, showNavigation: false, showInfobox: false,
        pan: { enabled: false }, zoom: { enabled: false, wheel: false },
        browserPan: true,   // en el teléfono, deslizar fuera de P desplaza la página
        keyboard: { enabled: false }
      });
      var fijo = { fixed: true, highlight: false, point1: { visible: false }, point2: { visible: false } };
      function att(o) { var r = {}; Object.keys(fijo).forEach(function (k) { r[k] = fijo[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }
      function texto(x, y, t, color, extra) {
        // Con un halo del color del fondo, el texto se lee aunque cruce una línea.
        var o = { fixed: true, highlight: false, display: "internal", fontSize: 15, strokeColor: color,
          anchorX: "middle", anchorY: "middle",
          cssStyle: "font-family: inherit; paint-order: stroke; stroke: " + C.fondo + "; stroke-width: 4px; stroke-linejoin: round" };
        if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
        return board.create("text", [x, y, t], o);
      }

      // El cuadrante del ángulo, resaltado.
      function sx() { var q = cuadrante(); return q === 0 ? 0 : (q === 1 || q === 4 ? 1 : -1); }
      function sy() { var q = cuadrante(); return q === 0 ? 0 : (q <= 2 ? 1 : -1); }
      board.create("polygon", [[0, 0], [function () { return 1.45 * sx(); }, 0],
        [function () { return 1.45 * sx(); }, function () { return 1.35 * sy(); }], [0, function () { return 1.35 * sy(); }]],
        { fixed: true, highlight: false, fillColor: C.cuadrante, fillOpacity: 1, vertices: { visible: false }, borders: { visible: false } });

      // Ejes y círculo unitario.
      board.create("arrow", [[-1.45, 0], [1.45, 0]], att({ strokeColor: C.suave, strokeWidth: 1 }));
      board.create("arrow", [[0, -1.35], [0, 1.35]], att({ strokeColor: C.suave, strokeWidth: 1 }));
      texto(1.4, -0.09, "x", C.suave, { fontSize: 13 });
      texto(0.08, 1.3, "y", C.suave, { fontSize: 13 });
      // Las marcas de los ejes se ocultan cuando P (o P′, si se ve −θ) pasa encima.
      function dist(a, g) { return Math.abs(((a - g) % 360 + 540) % 360 - 180); }
      function lejos(g) { return function () { return dist(ang, g) > 20 && (!opuesto || dist(-ang, g) > 20); }; }
      if (!TAN) texto(1.1, -0.1, "1", C.suave, { fontSize: 13, visible: lejos(0) });
      texto(-1.12, -0.1, "−1", C.suave, { fontSize: 13, visible: lejos(180) });
      texto(0.1, 1.1, "1", C.suave, { fontSize: 13, visible: lejos(90) });
      texto(0.14, -1.1, "−1", C.suave, { fontSize: 13, visible: lejos(270) });
      var O = board.create("point", [0, 0], { visible: false, fixed: true });
      var circulo = board.create("circle", [O, 1], { fixed: true, highlight: false, strokeColor: C.texto, strokeWidth: 1.5, hasInnerPoints: false });

      // La tangente: T es donde la recta OP corta a la tangente al círculo en
      // R = (1, 0), así que RT = tan θ. Solo si cabe en el dibujo.
      if (TAN) {
        // tan θ existe salvo en 90° y 270°. Si T cae fuera del dibujo, RT llega
        // hasta el borde con una flecha (la recta sigue) y OT, hasta el borde
        // en su dirección; T y su etiqueta solo se ven si caben.
        var BORDE = 1.3;
        var existe = function () { return Math.abs(c()) > 1e-9; };
        var tanv = function () { return existe() ? s() / c() : 0; };
        var cabe = function () { return existe() && Math.abs(tanv()) <= BORDE; };
        var sale = function () { return existe() && !cabe(); };
        var tn = function () { var t = tanv(); return Math.max(-BORDE, Math.min(BORDE, t)); };   // hasta el borde
        var arriba = function () { return tn() >= 0 ? 1 : -1; };
        // OT: de O hacia T; si T se sale, hasta donde la recta cruza el borde.
        var otX = function () { var t = Math.abs(tanv()); return cabe() || t < 1e-9 ? 1 : BORDE / t; };
        var otY = function () { return cabe() ? tanv() : arriba() * BORDE; };
        board.create("segment", [[0, 0], [otX, otY]], att({ strokeColor: C.suave, strokeWidth: 1, dash: 2, visible: existe }));
        board.create("segment", [[1, 0], [1, tn]], att({ strokeColor: C.suave, strokeWidth: 3, visible: cabe }));
        board.create("segment", [[1, 0], [1, tn]], att({ strokeColor: C.suave, strokeWidth: 3, lastArrow: { type: 2, size: 5 }, visible: sale }));
        board.create("point", [1, tn], { fixed: true, highlight: false, size: 3, name: "", strokeColor: C.suave, fillColor: C.suave, showInfobox: false, visible: cabe });
        // En ángulos pequeños, las etiquetas junto a R se encimarían: solo quedan P y R.
        texto(1.08, function () { return tn() + 0.09 * arriba(); }, "T", C.texto, { visible: function () { return cabe() && Math.abs(tn()) > 0.15; } });
        texto(1.06, function () { return tn() / 2; }, "tan " + T, C.suave, { anchorX: "left", visible: function () { return existe() && Math.abs(tn()) > 0.25; } });
        texto(1.08, function () { return -0.1 * arriba(); }, "R", C.texto, { visible: function () { return !(opuesto && Math.abs(s()) < 0.25); } });
        texto(-0.08, function () { return s() >= 0 ? -0.1 : 0.1; }, "O", C.texto);
        texto(function () { return c() - (c() >= 0 ? 0.06 : -0.06); }, function () { return s() >= 0 ? -0.1 : 0.1; }, "Q", C.texto,
          { visible: function () { return Math.abs(c()) > 0.15 && Math.abs(s()) > 0.15; } });
      }

      // −θ: el ángulo opuesto (paridad), punteado.
      var punteado = { dash: 2, strokeWidth: 2 };
      delOpuesto = [
        board.create("curve", [function (t) { return 0.2 * Math.cos(t); }, function (t) { return 0.2 * Math.sin(t); }, function () { return -rad(); }, 0],
          { strokeColor: C.suave, strokeWidth: 1.5, dash: 2, fixed: true, highlight: false }),
        board.create("segment", [[0, 0], [c, function () { return -s(); }]], att({ strokeColor: C.texto, dash: 2, strokeWidth: 1.5 })),
        board.create("segment", [[c, 0], [c, function () { return -s(); }]], att({ strokeColor: C.seno, dash: punteado.dash, strokeWidth: 3 })),
        board.create("point", [c, function () { return -s(); }], { fixed: true, highlight: false, size: 4, name: "", strokeColor: C.suave, fillColor: C.fondo, showInfobox: false }),
        texto(function () { return 1.14 * c(); }, function () { return -1.14 * s(); }, "P′", C.suave)
      ];

      // θ, el radio, el coseno y el seno.
      board.create("curve", [function (t) { return 0.22 * Math.cos(t); }, function (t) { return 0.22 * Math.sin(t); }, 0, rad],
        { strokeColor: C.texto, strokeWidth: 1.5, fixed: true, highlight: false });
      texto(function () { return 0.34 * Math.cos(rad() / 2); }, function () { return 0.34 * Math.sin(rad() / 2); }, T, C.texto, { visible: function () { return ang >= 12; } });
      board.create("segment", [[0, 0], [c, s]], att({ strokeColor: C.texto, strokeWidth: 1.5 }));
      board.create("segment", [[0, 0], [c, 0]], att({ strokeColor: C.coseno, strokeWidth: 4 }));
      board.create("segment", [[c, 0], [c, s]], att({ strokeColor: C.seno, strokeWidth: 4 }));
      var bajo = TAN ? 0.25 : 0.11;   // con la tangente, debajo de O, Q y R
      texto(function () { return c() / 2; }, function () { return s() >= 0 ? -bajo : bajo; }, "cos " + T, C.coseno, { visible: function () { return Math.abs(c()) > 0.2; } });
      // Con la tangente, el seno va por dentro del triángulo (afuera chocaría
      // con «tan θ» o con P).
      texto(function () { return TAN ? c() - (c() >= 0 ? 0.2 : -0.2) : c() + (c() >= 0 ? 0.26 : -0.26); }, function () { return s() / 2; }, SEN + " " + T, C.seno, { visible: function () { return Math.abs(s()) > 0.2; } });
      // Con la tangente, si P está a la derecha, la recta OT pasa por P: su
      // etiqueta se corre hacia el eje y, lejos de RT.
      function giroP() { return TAN && c() > 0 ? (s() >= 0 ? 0.2 : -0.2) : 0; }
      texto(function () { return 1.14 * Math.cos(rad() + giroP()); }, function () { return 1.14 * Math.sin(rad() + giroP()); }, "P", C.texto);

      // P: se arrastra sobre el círculo.
      P = board.create("glider", [c(), s(), circulo], {
        name: "", size: 7, strokeColor: C.fondo, strokeWidth: 2, fillColor: C.texto,
        highlightFillColor: C.texto, highlightStrokeColor: C.fondo, showInfobox: false
      });
      // Se arrastra con el dedo aunque el tablero deje desplazar la página
      // (touch-action: pan-y en _circulo.scss).
      if (P.rendNode) P.rendNode.style.touchAction = "none";
      P.on("drag", function () {
        var a = Math.atan2(P.Y(), P.X()) * 180 / Math.PI;
        if (a < 0) a += 360;
        var notable = Math.round(a / 15) * 15;
        a = Math.abs(a - notable) <= 3 ? notable : Math.round(a);
        if (a === 360) a = 0;
        poner(a, "arrastrar", true);
      });
      P.on("up", function () { P.moveTo([c(), s()]); });

      mostrarOpuesto();
      board.update();
    }

    /* ---------- Los valores, al lado ---------- */

    function redondear(x) { var r = Math.round(x * 1000) / 1000; return Math.abs(r) < 1e-9 ? 0 : r; }
    function num(x) { var r = redondear(x); return (r < 0 ? "−" : "") + String(Math.abs(r)); }
    function signo(x) { var r = redondear(x); return r > 0 ? "+" : r < 0 ? "−" : "0"; }
    function mcd(a, b) { return b ? mcd(b, a % b) : a; }
    function radianes() {
      if (ang % 15 !== 0) return "≈ " + num(rad()) + " rad";
      if (ang === 0) return "= 0 rad";
      var d = mcd(ang, 180), n = ang / d, m = 180 / d;
      return "= " + (n === 1 ? "" : n) + "π" + (m === 1 ? "" : "/" + m) + " rad";
    }
    function escribir(texto, nombre, valor) {
      var e = fig.querySelector('[data-' + nombre + '="' + texto + '"]');
      if (e) e.textContent = valor;
    }

    var espera = null;
    function mostrarValores() {
      var cs = c(), sn = s(), q = cuadrante();
      var tanDef = Math.abs(redondear(cs)) !== 0;
      escribir("angulo", "valor", ang + "° " + radianes());
      escribir("cuadrante", "valor", q ? ROMANOS[q] : "Sobre un eje");
      escribir("sen", "valor", num(sn));
      escribir("cos", "valor", num(cs));
      escribir("tan", "valor", tanDef ? num(sn / cs) : "no está definida");
      escribir("sen", "signo", signo(sn));
      escribir("cos", "signo", signo(cs));
      escribir("tan", "signo", tanDef ? signo(sn / cs) : "");
      escribir("pitagoras", "valor", num(sn * sn) + " + " + num(cs * cs) + " = 1");
      var nota = fig.querySelector('[data-valor="opuesto"]');
      nota.hidden = !opuesto;
      if (opuesto) {
        nota.textContent = "−" + T + " = −" + ang + "°: cos(−" + T + ") = " + num(cs) + " = cos " + T + " y " + SEN + "(−" + T + ") = " + num(-sn) + " = −" + SEN + " " + T + ". El coseno es par; el seno, impar.";
      }
      rango.setAttribute("aria-valuetext", ang + " grados");
      clearTimeout(espera);
      espera = setTimeout(function () {
        var pal = function (x) { var g = signo(x); return g === "+" ? "positivo" : g === "−" ? "negativo" : "cero"; };
        anuncio.textContent = T + " = " + ang + " grados, " + (q ? "cuadrante " + ROMANOS[q] : "sobre un eje") +
          ": seno " + pal(sn) + ", coseno " + pal(cs) + (tanDef ? ", tangente " + (signo(sn / cs) === "+" ? "positiva" : signo(sn / cs) === "−" ? "negativa" : "cero") : ", tangente no definida") + ".";
      }, 600);
    }

    // Un nuevo ángulo, desde el arrastre o el deslizador.
    var usado = {};
    function evento(accion) {
      if (usado[accion]) return;
      usado[accion] = true;
      if (typeof window.asoesemEvento === "function") window.asoesemEvento("grafico_interaccion", { grafico: NOMBRE, accion: accion });
    }
    function poner(a, accion, desdeP) {
      ang = a;
      if (!desdeP && P) P.moveTo([c(), s()]);
      rango.value = String(ang);
      if (board) board.update();
      mostrarValores();
      if (accion) evento(accion);
    }

    function mostrarOpuesto() {
      delOpuesto.forEach(function (el) { el.setAttribute({ visible: opuesto }); });
    }

    rango.addEventListener("input", function () { poner(Number(rango.value), "deslizar"); });
    opuestoBtn.addEventListener("click", function () {
      opuesto = !opuesto;
      opuestoBtn.setAttribute("aria-pressed", String(opuesto));
      opuestoBtn.innerHTML = (opuesto ? "Ocultar" : "Mostrar") + " −<i>" + T + "</i>";
      mostrarOpuesto();
      board.update();
      mostrarValores();
      if (opuesto) evento("opuesto");
    });

    // El tema claro u oscuro: se redibuja con los colores nuevos.
    new MutationObserver(function () {
      JXG.JSXGraph.freeBoard(board);
      construir();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    construir();
    mostrarValores();
    rango.disabled = opuestoBtn.disabled = false;
    fig.classList.add("is-listo");
  };
})();
