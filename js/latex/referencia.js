/*
 * Referencia de comandos de LaTeX (/comandos-latex/, _pages/latex.html).
 * Usa la lista de js/latex/lista.js (búsqueda, Copiar, Probar) y agrega:
 *
 * - Categorías («Por tema» y «Por notación»): sin búsqueda, se ven los
 *   comandos de la categoría elegida; «Los más buscados» los ordena por
 *   `popular`, los temas con guía por los grupos de su área, y en todas,
 *   primero lo que tiene esa categoría como principal. Al escribir, se busca
 *   en todos.
 * - Una línea con la guía por área del tema elegido (data-area).
 * - Direcciones: ?cat=… (y nombres viejos de `antes`) eligen la categoría;
 *   #<comando> lleva a su fila y la resalta.
 * - Atajo: / va al buscador.
 * - Sin resultados para un código (\alfa), sugiere el parecido (\alpha).
 * Analytics: latex_categoria {categoria} (lista.js envía latex_copiar,
 * latex_busqueda y latex_sin_resultados con origen «referencia»).
 */
(function () {
  "use strict";
  var N = window.LatexNucleo;
  var raiz = document.querySelector('[data-latex-lista="referencia"]');
  if (!raiz || !window.LatexLista) return;

  var buscador = raiz.querySelector("[data-latex-buscar]");
  var estado = raiz.querySelector("[data-latex-estado]");
  var titulo = document.getElementById("referencia-titulo");
  var lineaArea = document.getElementById("referencia-area");
  var sugerencia = document.getElementById("referencia-sugerencia");
  var lista = raiz.querySelector(".cmd-lista");
  var botones = Array.prototype.slice.call(raiz.querySelectorAll(".latex-ref__categoria"));
  var filas = Array.prototype.slice.call(lista.querySelectorAll(".cmd-fila"));
  filas.forEach(function (li, i) { li._orden = i; });
  var porId = {};
  filas.forEach(function (li) { porId[li.dataset.id] = li; });

  var vista = "populares";

  function clave(s) { return N.normalizar(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  function boton(v) { return botones.filter(function (b) { return b.dataset.vista === v; })[0]; }

  // El orden de los temas con guía por área (los grupos del área).
  var ordenArea = {};
  try { ordenArea = JSON.parse(document.getElementById("referencia-orden").textContent); } catch (e) {}

  // Posición de una fila en la vista v: en «Los más buscados», por
  // `popular`; en un tema con guía, el orden de su área; después (y en las
  // categorías de notación), primero los comandos cuya categoría principal
  // es v y luego los que la tienen como secundaria, cada uno en el orden de
  // los datos.
  function rango(li, v) {
    if (v === "populares") return (+li.dataset.popular || 999) * 1000 + li._orden;
    var enArea = ordenArea[v] ? ordenArea[v].indexOf(li.dataset.id) : -1;
    if (enArea >= 0) return enArea;
    var principal = li.dataset.temas.split(" ")[0] === v ? 0 : 1;
    return 100000 + principal * 10000 + li._orden;
  }

  function ordenar() {
    filas.slice()
      .sort(function (a, b) { return rango(a, vista) - rango(b, vista); })
      .forEach(function (li) { lista.appendChild(li); });
  }

  function encabezado() {
    var hay = buscador.value.trim();
    var b = boton(vista);
    if (hay) {
      titulo.textContent = "Resultados";
      lineaArea.hidden = true;
      return;
    }
    titulo.textContent = b.textContent.trim();
    var n = filas.filter(function (li) { return !li.hidden; }).length;
    estado.textContent = vista === "populares"
      ? "Los comandos que más se buscan en Google. Escribe arriba para buscar entre todos."
      : n + " comandos. " + (b.dataset.descripcion || "");
    if (b.dataset.area) {
      lineaArea.textContent = "";
      var a = document.createElement("a");
      a.href = b.dataset.area;
      a.textContent = "Ejemplos completos y errores frecuentes de " + b.dataset.areaNombre + " →";
      lineaArea.appendChild(a);
      lineaArea.hidden = false;
    } else {
      lineaArea.hidden = true;
    }
  }

  function elegir(v, registrar) {
    vista = v;
    botones.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.vista === v ? "true" : "false"); });
    ordenar();
    window.LatexLista.filtrar(raiz, v === "populares"
      ? function (li) { return !!li.dataset.popular; }
      : function (li) { return (" " + li.dataset.temas + " ").indexOf(" " + v + " ") >= 0; });
    encabezado();
    if (registrar) N.evento("latex_categoria", { categoria: v });
  }

  botones.forEach(function (b) {
    b.addEventListener("click", function () {
      if (buscador.value) buscador.value = "";
      elegir(b.dataset.vista, true);
    });
  });

  /* ---------- Búsqueda: encabezado y sugerencia ---------- */

  function distancia(a, b) {
    var f = [], i, j;
    for (i = 0; i <= a.length; i++) f[i] = [i];
    for (j = 0; j <= b.length; j++) f[0][j] = j;
    for (i = 1; i <= a.length; i++) {
      for (j = 1; j <= b.length; j++) {
        f[i][j] = Math.min(f[i - 1][j] + 1, f[i][j - 1] + 1, f[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return f[a.length][b.length];
  }

  // Para «\alfa» o «alfa»: el comando de la lista más parecido, por su
  // código o por su nombre.
  function sugerir(termino) {
    var q = termino.trim().replace(/^\\/, "");
    if (q.length < 3 || /\s/.test(q)) return null;
    var k = N.normalizar(q), mejor = null, dist = q.length > 4 ? 3 : 2;
    filas.forEach(function (li) {
      var cod = (li.querySelector(".cmd-fila__codigo").textContent.match(/\\([A-Za-z]+)/) || [])[1];
      var nombre = N.normalizar(li.querySelector(".cmd-fila__titulo").textContent);
      [cod, nombre].forEach(function (c) {
        if (!c) return;
        var d = distancia(k, N.normalizar(c));
        if (d < dist) { dist = d; mejor = { li: li, codigo: cod ? "\\" + cod : "", nombre: li.querySelector(".cmd-fila__titulo").textContent }; }
      });
    });
    return mejor;
  }

  raiz.addEventListener("latex:lista", function (e) {
    var termino = e.detail.termino;
    if (!termino) { encabezado(); sugerencia.hidden = true; return; }
    titulo.textContent = "Resultados";
    lineaArea.hidden = true;
    if (e.detail.resultados) { sugerencia.hidden = true; return; }
    var s = sugerir(termino);
    sugerencia.textContent = "";
    if (!s) { sugerencia.hidden = true; return; }
    sugerencia.appendChild(document.createTextNode("¿Quisiste decir "));
    var b = document.createElement("button");
    b.type = "button";
    b.className = "latex-referencia__sugerido";
    var c = document.createElement("code");
    c.textContent = s.codigo || s.nombre;
    b.appendChild(c);
    if (s.codigo) b.appendChild(document.createTextNode(" (" + s.nombre.toLowerCase() + ")"));
    b.addEventListener("click", function () {
      buscador.value = s.nombre;
      buscador.dispatchEvent(new Event("input"));
      buscador.focus();
    });
    sugerencia.appendChild(b);
    sugerencia.appendChild(document.createTextNode("?"));
    sugerencia.hidden = false;
  });

  /* ---------- Atajo / ---------- */

  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault();
    buscador.focus();
    buscador.select();
  });

  /* ---------- Direcciones: ?cat=… y #comando ---------- */

  function vistaDesdeParametros() {
    var buscados = [];
    new URLSearchParams(location.search).forEach(function (valor, nombre) {
      var k = clave(nombre);
      if (k === "cat" || k === "category" || k === "categoria") buscados.push(clave(valor));
      else buscados.push(k);
    });
    for (var i = 0; i < buscados.length; i++) {
      var b = botones.filter(function (x) {
        return x.dataset.vista === buscados[i] || clave(x.textContent) === buscados[i] ||
          (x.dataset.antes || "").split(" ").indexOf(buscados[i]) >= 0;
      })[0];
      if (b) return b.dataset.vista;
    }
    return null;
  }

  // #norma: muestra la categoría del comando, lleva a su fila y la resalta.
  function irAlComando() {
    var id = decodeURIComponent(location.hash.slice(1)).replace(/^cmd-/, "");
    var li = porId[id];
    if (!li) return;
    if (buscador.value) buscador.value = "";
    if (!(vista === "populares" && li.dataset.popular) && (" " + li.dataset.temas + " ").indexOf(" " + vista + " ") < 0) {
      elegir(li.dataset.popular ? "populares" : li.dataset.temas.split(" ")[0], false);
    }
    li.scrollIntoView({ block: "center" });
    li.classList.add("is-destacada");
    setTimeout(function () { li.classList.remove("is-destacada"); }, 2500);
  }

  elegir(vistaDesdeParametros() || "populares", false);
  irAlComando();
  window.addEventListener("hashchange", irAlComando);
})();
