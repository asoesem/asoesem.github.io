/*
 * Diagrama de Venn interactivo (_includes/graficos/diagrama-venn.html), sin
 * JSXGraph: lee la expresión del campo de texto (con comun.js: expresion y
 * escribir), con los conjuntos A, B y C, el universal U, el vacío ∅ y las
 * operaciones ∪ ∩ − △ y ′ (o + | * & - \ ^ ' en el teclado), y sombrea las
 * regiones del resultado: cada región es una combinación de estar o no en
 * cada conjunto, así que la expresión se evalúa como una proposición. Dibuja
 * dos círculos, o tres si aparece C. El panel la traduce a lógica.
 * Precedencia: ′, ∩, luego ∪, − y △ (de izquierda a derecha).
 * Analytics: grafico_interaccion {grafico: diagrama-venn, accion: elegir |
 * escribir}, una vez por acción y visita.
 */
(function () {
  "use strict";
  window.AsoesemGraficos = window.AsoesemGraficos || {};
  var NOMBRE = "diagrama-venn";
  var SVG = "http://www.w3.org/2000/svg";
  var LEXICO = [
    [/^(∪|\+|\|)/, "∪"], [/^(∩|\*|&)/, "∩"], [/^(−|-|\\|∖)/, "−"], [/^(△|Δ|∆|\^)/, "△"],
    [/^('|′|’|ᶜ)/, "′"], [/^[()]/, null], [/^[ABCU∅]/, null],
    [/^a/, "A"], [/^b/, "B"], [/^c/, "C"], [/^Ø/, "∅"]
  ];
  var OPS = {
    binarios: { "∩": { p: 4 }, "∪": { p: 3 }, "−": { p: 3 }, "△": { p: 3 } },
    postfijos: { "′": 6 }
  };
  var OPS_LOGICA = {
    binarios: { "∧": { p: 4 }, "∨": { p: 3 }, "⊻": { p: 3 } },
    prefijos: { "¬": 5 }
  };
  // Los círculos con dos y con tres conjuntos, y dónde va el nombre de cada uno.
  var FORMAS = {
    2: { A: [125, 120, 72, 58, 58], B: [195, 120, 72, 262, 58] },
    3: { A: [130, 95, 60, 64, 44], B: [190, 95, 60, 256, 44], C: [160, 148, 60, 236, 214] }
  };

  function valor(n, en) {
    if (n.atomo !== undefined) return n.atomo === "U" ? true : n.atomo === "∅" ? false : en[n.atomo];
    var a = valor(n.args[0], en);
    if (n.op === "′") return !a;
    var b = valor(n.args[1], en);
    switch (n.op) {
      case "∪": return a || b;
      case "∩": return a && b;
      case "−": return a && !b;
      default: return a !== b;
    }
  }

  // La expresión como proposición sobre x: A ∪ B′ → x ∈ A ∨ x ∉ B.
  function aLogica(n) {
    if (n.atomo !== undefined) return { atomo: n.atomo === "U" ? "x ∈ U" : n.atomo === "∅" ? "x ∈ ∅" : "x ∈ " + n.atomo };
    var a = aLogica(n.args[0]);
    if (n.op === "′") return { op: "¬", args: [a] };
    var b = aLogica(n.args[1]);
    if (n.op === "−") return { op: "∧", args: [a, { op: "¬", args: [b] }] };
    return { op: { "∪": "∨", "∩": "∧", "△": "⊻" }[n.op], args: [a, b] };
  }

  function nodo(tag, attrs, padre) {
    var e = document.createElementNS(SVG, tag);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (padre) padre.appendChild(e);
    return e;
  }

  window.AsoesemGraficos[NOMBRE] = function (fig) {
    var G = window.AsoesemGraficosComun;
    var id = fig.getAttribute("data-id") || "venn";
    var svg = fig.querySelector("[data-venn]");
    var sel = fig.querySelector("select");
    var entrada = fig.querySelector(".venn__entrada");
    var teclas = fig.querySelectorAll("[data-tecla]");
    var v = function (n) { return fig.querySelector('[data-valor="' + n + '"]'); };
    var cursor = { ini: entrada.value.length, fin: entrada.value.length };
    var titulo = svg.querySelector("title");

    function letras(arbol) {
      var usadas = {};
      (function recorrer(n) {
        if (n.atomo !== undefined) { usadas[n.atomo] = true; return; }
        n.args.forEach(recorrer);
      })(arbol);
      return usadas;
    }

    // Dibuja el diagrama con k conjuntos; sombreada(en) dice si se sombrea la
    // región de los elementos que están en los conjuntos marcados en `en`.
    function dibujar(k, sombreada) {
      var forma = FORMAS[k], nombres = Object.keys(forma);
      Array.prototype.slice.call(svg.childNodes).forEach(function (c) { if (c !== titulo) svg.removeChild(c); });
      var defs = nodo("defs", {}, svg);
      nombres.forEach(function (c) {
        var cp = nodo("clipPath", { id: id + "-dentro-" + c }, defs);
        nodo("circle", { cx: forma[c][0], cy: forma[c][1], r: forma[c][2] }, cp);
      });
      nodo("rect", { "class": "venn__universo", x: 6, y: 6, width: 308, height: 228, rx: 8 }, svg);
      var sombreadas = 0;
      for (var m = 0; m < (1 << k); m++) {
        var en = {}, fuera = [];
        nombres.forEach(function (c, i) { en[c] = !!(m & (1 << i)); if (!en[c]) fuera.push(c); });
        if (!sombreada(en)) continue;
        sombreadas++;
        // La región: dentro de los conjuntos de `en` (recortes anidados) y
        // fuera de los demás (una máscara que los tapa).
        var padre = svg;
        nombres.forEach(function (c) { if (en[c]) padre = nodo("g", { "clip-path": "url(#" + id + "-dentro-" + c + ")" }, padre); });
        var attrs = { "class": "venn__region", x: 6, y: 6, width: 308, height: 228, rx: 8 };
        if (fuera.length) {
          var mid = id + "-fuera-" + fuera.join("");
          var mascara = nodo("mask", { id: mid, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 320, height: 240 }, defs);
          nodo("rect", { x: 0, y: 0, width: 320, height: 240, fill: "#fff" }, mascara);
          fuera.forEach(function (c) { nodo("circle", { cx: forma[c][0], cy: forma[c][1], r: forma[c][2], fill: "#000" }, mascara); });
          attrs.mask = "url(#" + mid + ")";
        }
        nodo("rect", attrs, padre);
      }
      nombres.forEach(function (c) {
        nodo("circle", { "class": "venn__borde", cx: forma[c][0], cy: forma[c][1], r: forma[c][2] }, svg);
        nodo("text", { "class": "venn__nombre", x: forma[c][3], y: forma[c][4] }, svg).textContent = c;
      });
      nodo("text", { "class": "venn__nombre venn__nombre--u", x: 20, y: 28 }, svg).textContent = "U";
      return sombreadas;
    }

    function mostrar() {
      var arbol;
      try {
        arbol = G.expresion(entrada.value, LEXICO, OPS);
      } catch (e) {
        v("error").textContent = e.msg + (/símbolo/.test(e.msg) ? " Usa A, B, C, U, ∅ y las operaciones." : "");
        v("error").hidden = false;
        fig.classList.add("is-error");
        return;
      }
      v("error").hidden = true;
      fig.classList.remove("is-error");
      var k = letras(arbol).C ? 3 : 2;
      var sombreadas = dibujar(k, function (en) { return valor(arbol, en); });
      var lectura = G.escribir(arbol, OPS);
      var logica = G.escribir(aLogica(arbol), OPS_LOGICA).replace(/¬x ∈ /g, "x ∉ ");
      v("lectura").textContent = lectura;
      v("logica").textContent = logica;
      v("regiones").textContent = sombreadas + " de " + (1 << k);
      var opcion = sel.options[sel.selectedIndex], nota = "";
      if (opcion && opcion.value && G.escribir(G.expresion(opcion.value, LEXICO, OPS), OPS) === lectura) nota = opcion.getAttribute("data-nota");
      else if (sombreadas === 0) nota = "No se sombrea nada: el resultado es el conjunto vacío.";
      else if (sombreadas === 1 << k) nota = "Se sombrea todo: el resultado es el universal U.";
      v("nota").textContent = nota;
      v("nota").hidden = !nota;
      var desc = "Diagrama de Venn de " + lectura + ", con " + (k === 3 ? "tres" : "dos") + " conjuntos: " + sombreadas + " de " + (1 << k) + " regiones sombreadas (" + logica + ").";
      titulo.textContent = desc;
      G.anunciar(v("anuncio"), desc);
    }

    function guardarCursor() {
      cursor.ini = entrada.selectionStart;
      cursor.fin = entrada.selectionEnd;
    }
    function propia() {
      var opcion = sel.options[sel.selectedIndex];
      if (opcion && opcion.value && opcion.value !== entrada.value) sel.value = "";
    }

    ["keyup", "click", "select", "input"].forEach(function (ev) { entrada.addEventListener(ev, guardarCursor); });
    entrada.addEventListener("input", function () {
      propia();
      mostrar();
      G.evento(NOMBRE, "escribir");
    });
    Array.prototype.forEach.call(teclas, function (b) {
      b.addEventListener("click", function () {
        var t = b.getAttribute("data-tecla"), s = entrada.value;
        var ini = Math.min(cursor.ini, s.length), fin = Math.min(cursor.fin, s.length);
        if (t === "borrar") {
          if (ini === fin && ini > 0) ini--;
          entrada.value = s.slice(0, ini) + s.slice(fin);
          cursor.ini = cursor.fin = ini;
        } else {
          var txt = /^[∪∩−△]$/.test(t) ? " " + t + " " : t;
          entrada.value = s.slice(0, ini) + txt + s.slice(fin);
          cursor.ini = cursor.fin = ini + txt.length;
        }
        propia();
        mostrar();
        G.evento(NOMBRE, "escribir");
      });
    });
    sel.addEventListener("change", function () {
      if (!sel.value) return;
      entrada.value = sel.value;
      cursor.ini = cursor.fin = entrada.value.length;
      mostrar();
      G.evento(NOMBRE, "elegir");
    });

    mostrar();
    sel.disabled = false;
    entrada.disabled = false;
    Array.prototype.forEach.call(teclas, function (b) { b.disabled = false; });
    fig.classList.add("is-listo");
  };
})();
