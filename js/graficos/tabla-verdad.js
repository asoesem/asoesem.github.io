/*
 * Tabla de verdad interactiva (_includes/graficos/tabla-verdad.html), sin
 * JSXGraph: lee la proposición del campo de texto (con comun.js: expresion y
 * escribir), con las letras p, q, r y s, las constantes V y F y los conectivos
 * ¬ ∧ ∨ ⊻ → ↔ (o ~ ! & | -> => <-> <=> en el teclado), y dibuja su tabla:
 * una columna por letra, otra por cada parte de la proposición y la última
 * para la proposición entera. Dice si es una tautología, una contradicción o
 * una contingencia. Precedencia: ¬, ∧, luego ∨ y ⊻, →, ↔ (→ asocia por la
 * derecha).
 * Analytics: grafico_interaccion {grafico: tabla-verdad, accion: elegir |
 * escribir}, una vez por acción y visita.
 */
(function () {
  "use strict";
  window.AsoesemGraficos = window.AsoesemGraficos || {};
  var NOMBRE = "tabla-verdad";
  var LETRAS = ["p", "q", "r", "s"];
  var LEXICO = [
    [/^(<->|<=>|↔|⇔)/, "↔"], [/^(->|=>|→|⇒)/, "→"], [/^(~|!|¬)/, "¬"],
    [/^(&|∧)/, "∧"], [/^(\||∨)/, "∨"], [/^(⊻|⊕)/, "⊻"],
    [/^[()]/, null], [/^[pqrs]/, null], [/^[VF]/, null]
  ];
  var OPS = {
    binarios: { "∧": { p: 4 }, "∨": { p: 3 }, "⊻": { p: 3 }, "→": { p: 2, der: true }, "↔": { p: 1 } },
    prefijos: { "¬": 5 }
  };

  function valor(n, asig) {
    if (n.atomo !== undefined) return n.atomo === "V" ? true : n.atomo === "F" ? false : asig[n.atomo];
    var a = valor(n.args[0], asig);
    if (n.op === "¬") return !a;
    var b = valor(n.args[1], asig);
    switch (n.op) {
      case "∧": return a && b;
      case "∨": return a || b;
      case "⊻": return a !== b;
      case "→": return !a || b;
      default: return a === b;
    }
  }

  window.AsoesemGraficos[NOMBRE] = function (fig) {
    var G = window.AsoesemGraficosComun;
    var sel = fig.querySelector("select");
    var entrada = fig.querySelector(".tv__entrada");
    var teclas = fig.querySelectorAll("[data-tecla]");
    var tabla = fig.querySelector("[data-tabla]");
    var v = function (n) { return fig.querySelector('[data-valor="' + n + '"]'); };
    // Dónde estaba el cursor del campo (los botones escriben ahí sin enfocarlo,
    // para no abrir el teclado del teléfono).
    var cursor = { ini: entrada.value.length, fin: entrada.value.length };

    function celda(tag, texto, clase) {
      var c = document.createElement(tag);
      c.textContent = texto;
      if (clase) c.className = clase;
      if (tag === "th") c.scope = "col";
      return c;
    }

    // Las partes de la proposición (sin las letras), de adentro hacia afuera,
    // cada una una sola vez.
    function partes(arbol) {
      var lista = [], vistas = {};
      (function recorrer(n) {
        if (n.atomo !== undefined) return;
        n.args.forEach(recorrer);
        var t = G.escribir(n, OPS);
        if (!vistas[t]) { vistas[t] = true; lista.push({ nodo: n, texto: t }); }
      })(arbol);
      return lista;
    }

    function letras(arbol) {
      var usadas = {};
      (function recorrer(n) {
        if (n.atomo !== undefined) { usadas[n.atomo] = true; return; }
        n.args.forEach(recorrer);
      })(arbol);
      return LETRAS.filter(function (l) { return usadas[l]; });
    }

    function error(msg) {
      v("error").textContent = msg;
      v("error").hidden = false;
      fig.classList.add("is-error");
    }

    function mostrar() {
      var arbol;
      try {
        arbol = G.expresion(entrada.value, LEXICO, OPS);
      } catch (e) {
        error(e.msg + (/símbolo/.test(e.msg) ? " Usa las letras p, q, r y s, V, F y los conectivos." : ""));
        return;
      }
      v("error").hidden = true;
      fig.classList.remove("is-error");
      var ls = letras(arbol), cols = partes(arbol), filas = 1 << ls.length;
      if (!cols.length) cols = [{ nodo: arbol, texto: G.escribir(arbol, OPS) }];

      tabla.textContent = "";
      var thead = document.createElement("thead"), tr = document.createElement("tr");
      ls.forEach(function (l) { tr.appendChild(celda("th", l, "tv__var")); });
      cols.forEach(function (c, i) { tr.appendChild(celda("th", c.texto, i === cols.length - 1 ? "is-resultado" : "")); });
      thead.appendChild(tr);
      tabla.appendChild(thead);

      var tbody = document.createElement("tbody"), verdaderas = 0;
      for (var k = 0; k < filas; k++) {
        // La primera letra cambia más despacio: V V, V F, F V, F F.
        var asig = {};
        ls.forEach(function (l, i) { asig[l] = !((k >> (ls.length - 1 - i)) & 1); });
        var fila = document.createElement("tr");
        ls.forEach(function (l) { fila.appendChild(celda("td", asig[l] ? "V" : "F", "tv__var")); });
        cols.forEach(function (c, i) {
          var x = valor(c.nodo, asig), ultima = i === cols.length - 1;
          if (ultima && x) verdaderas++;
          fila.appendChild(celda("td", x ? "V" : "F", ultima ? "is-resultado" + (x ? "" : " is-falso") : ""));
        });
        tbody.appendChild(fila);
      }
      tabla.appendChild(tbody);

      var tipo, texto = G.escribir(arbol, OPS);
      if (verdaderas === filas) tipo = "Tautología: verdadera en " + (filas === 1 ? "la única fila" : filas === 2 ? "las dos filas" : "las " + filas + " filas");
      else if (verdaderas === 0) tipo = "Contradicción: falsa en " + (filas === 1 ? "la única fila" : "todas las filas");
      else tipo = "Contingencia: verdadera en " + verdaderas + " de " + filas + " filas";
      v("tipo").textContent = tipo;

      // La nota del ejemplo, si no se ha cambiado; si no, qué significa el resultado.
      var opcion = sel.options[sel.selectedIndex];
      var nota = "";
      if (opcion && opcion.value && G.escribir(G.expresion(opcion.value, LEXICO, OPS), OPS) === texto) nota = opcion.getAttribute("data-nota");
      else if (verdaderas === filas && arbol.op === "↔") nota = "Los dos lados son equivalentes: " + lado(arbol.args[0]) + " ≡ " + lado(arbol.args[1]) + ".";
      else if (verdaderas === filas && arbol.op === "→") nota = "La condicional es una tautología: " + lado(arbol.args[0]) + " ⇒ " + lado(arbol.args[1]) + ".";
      else if (arbol.op === "↔") nota = "Los dos lados no son equivalentes: difieren en las filas con F en la última columna.";
      v("nota").textContent = nota;
      v("nota").hidden = !nota;
      G.anunciar(v("anuncio"), texto + ". " + tipo + ".");
    }

    // Un lado de ≡ o ⇒, entre paréntesis si es una condicional o una bicondicional.
    function lado(n) {
      var t = G.escribir(n, OPS);
      return n.op === "→" || n.op === "↔" ? "(" + t + ")" : t;
    }

    function guardarCursor() {
      cursor.ini = entrada.selectionStart;
      cursor.fin = entrada.selectionEnd;
    }
    function propia() {
      // Si el texto ya no es el del ejemplo elegido, el selector dice «Tu proposición».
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
          var txt = /^[∧∨⊻→↔]$/.test(t) ? " " + t + " " : t;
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
