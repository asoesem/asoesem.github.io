/*
 * Lista de comandos de LaTeX (window.LatexLista): las filas de
 * _includes/latex/fila.html dentro de un [data-latex-lista].
 *
 * - MathJax dibuja el símbolo de cada fila cuando se vuelve visible (como
 *   fórmula centrada: las fórmulas en línea, MathJax 4 las corta en renglones).
 * - «Copiar» copia el código; «Probar» lo abre en el probador (reemplaza lo
 *   que tenga). Ningún otro clic hace nada.
 * - El buscador ([data-latex-buscar]) filtra sin importar tildes, mayúsculas
 *   ni plurales, también por símbolo (∀) o código (\forall), y esconde los
 *   grupos vacíos. Con pocos resultados muestra, aquí mismo, los de otras
 *   áreas (de /latex/comandos.json), con las mismas filas.
 *
 * Atributos del contenedor: data-latex-lista="<contexto para Analytics>".
 * LatexLista.filtrar(raiz, fn) decide qué filas se ven sin búsqueda; cada
 * búsqueda avisa con el evento «latex:lista» {termino, resultados} en raiz.
 * Analytics: latex_copiar {comando, formato, origen: <contexto>},
 * latex_busqueda / latex_sin_resultados {termino, resultados, origen}.
 */
(function () {
  "use strict";
  var N = window.LatexNucleo;

  function iniciar(raiz) {
    var contexto = raiz.getAttribute("data-latex-lista") || "lista";
    var buscador = raiz.querySelector("[data-latex-buscar]");
    var estado = raiz.querySelector("[data-latex-estado]");
    var vacio = raiz.querySelector("[data-latex-vacio]");
    var otras = raiz.querySelector("[data-latex-otras]");
    var otrasLista = otras && otras.querySelector("ul");
    var grupos = Array.prototype.slice.call(raiz.querySelectorAll("[data-latex-grupo]"));
    var filas = Array.prototype.slice.call(raiz.querySelectorAll(".cmd-fila"));
    var propios = {};

    // Un filtro externo decide qué filas se ven cuando no hay búsqueda (la
    // referencia lo usa para sus categorías); al escribir se busca en todas.
    raiz._filtro = null;

    var datos = filas.map(function (li) {
      propios[li.dataset.id] = true;
      return preparar(li);
    });

    function preparar(li) {
      var nombre = li.querySelector(".cmd-fila__titulo").textContent;
      var codigo = li.querySelector(".cmd-fila__codigo").textContent;
      return {
        li: li,
        simbolo: (li.dataset.simbolo || "").trim(),
        codigo: N.normalizar(codigo),
        formas: N.formasDe(nombre + " " + (li.dataset.alias || "").replace(/\|/g, " ") + " " + codigo.replace(/\\/g, " "))
      };
    }

    /* ---------- Dibujar al volverse visible ---------- */

    var observador = "IntersectionObserver" in window ? new IntersectionObserver(function (entradas) {
      var lote = [];
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        observador.unobserve(e.target);
        var v = e.target.querySelector(".cmd-fila__simbolo");
        if (v && !v.dataset.dibujada) {
          v.dataset.dibujada = "1";
          v.textContent = "\\[" + v.dataset.tex + "\\]";
          lote.push(v);
        }
      });
      if (lote.length) N.dibujar(lote).then(function () { lote.forEach(ajustar); });
    }, { rootMargin: "300px 0px" }) : null;

    // Un símbolo más ancho que su celda se achica (hasta 55 %) en vez de cortarse.
    function ajustar(v) {
      var c = v.querySelector("mjx-container");
      if (!c || !v.clientWidth) return;
      c.style.fontSize = "";
      if (c.scrollWidth > v.clientWidth) {
        c.style.fontSize = Math.max(55, Math.floor(v.clientWidth / c.scrollWidth * 100)) + "%";
      }
    }

    function observar(li) {
      if (observador) { observador.observe(li); return; }
      var v = li.querySelector(".cmd-fila__simbolo");
      v.textContent = "\\[" + v.dataset.tex + "\\]";
      N.dibujar([v]).then(function () { ajustar(v); });
    }
    filas.forEach(observar);

    /* ---------- Copiar y probar ---------- */

    raiz.addEventListener("click", function (e) {
      var b = e.target.closest(".cmd-accion[data-accion]");
      var li = b && b.closest(".cmd-fila");
      if (!li) return;
      var codigo = li.querySelector(".cmd-fila__codigo").textContent;
      if (b.dataset.accion === "copiar") {
        N.copiar(codigo).then(function () {
          N.marcarCopiado(b);
          N.evento("latex_copiar", { comando: li.dataset.id, formato: "codigo", origen: contexto });
        });
      } else if (b.dataset.accion === "probar" && window.LatexProbador) {
        window.LatexProbador.probar(codigo, contexto);
      }
    });

    /* ---------- Buscar ---------- */

    if (!buscador) return;

    function coincideCon(d, original, q, palabras) {
      return !q || (d.simbolo && d.simbolo.indexOf(original) >= 0) ||
        (q.length > 1 && d.codigo.indexOf(q) >= 0) || N.coincide(palabras, d.formas);
    }

    var espera = null, ultimo = "";
    function buscar() {
      var original = buscador.value.trim();
      var q = N.normalizar(original);
      var palabras = q.replace(/\\/g, " ").split(" ").filter(Boolean);
      var n = 0;
      datos.forEach(function (d) {
        var ver = q ? coincideCon(d, original, q, palabras) : (!raiz._filtro || raiz._filtro(d.li));
        d.li.hidden = !ver;
        if (ver) n++;
      });
      grupos.forEach(function (g) {
        g.hidden = !g.querySelector(".cmd-fila:not([hidden])");
      });
      if (vacio) vacio.hidden = n > 0;
      if (estado) estado.textContent = q ? n + (n === 1 ? " comando" : " comandos") + " para «" + original + "»." : "";
      buscarEnOtras(original, q, palabras, n);
      raiz.dispatchEvent(new CustomEvent("latex:lista", { detail: { termino: original, resultados: n } }));
      clearTimeout(espera);
      espera = setTimeout(function () {
        if (q.length < 2 || q === ultimo) return;
        ultimo = q;
        N.evento("latex_busqueda", { termino: q, resultados: n, origen: contexto });
        if (!n) N.evento("latex_sin_resultados", { termino: q, origen: contexto });
      }, 1500);
    }

    // Los de otras áreas: hasta 8, con las mismas filas.
    var MAX_OTRAS = 8;
    function buscarEnOtras(original, q, palabras, n) {
      if (!otras) return;
      if (!q || q.length < 2 || n >= 6) { otras.hidden = true; return; }
      N.comandos().then(function (todos) {
        if (buscador.value.trim() !== original) return;
        var hallados = todos.lista.filter(function (c) {
          if (propios[c.id]) return false;
          if (!c._d) c._d = {
            simbolo: c.simbolo, codigo: N.normalizar(c.codigo),
            formas: N.formasDe(c.nombre + " " + c.alias.join(" ") + " " + c.codigo.replace(/\\/g, " "))
          };
          return coincideCon(c._d, original, q, palabras);
        }).slice(0, MAX_OTRAS);
        otrasLista.textContent = "";
        hallados.forEach(function (c) {
          var li = fila(c);
          otrasLista.appendChild(li);
          observar(li);
        });
        otras.hidden = !hallados.length;
        if (hallados.length && vacio) vacio.hidden = true;
      });
    }

    raiz._buscar = buscar;
    buscador.addEventListener("input", buscar);
    buscador.addEventListener("keydown", function (e) {
      if (e.key === "Enter") e.preventDefault();
      if (e.key === "Escape" && buscador.value) { e.stopPropagation(); buscador.value = ""; buscar(); }
    });
    if (buscador.value) buscar();
  }

  /* ---------- Una fila desde los datos (igual que fila.html) ---------- */

  function el(etiqueta, clase, texto) {
    var e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }

  function icono(nombre, tam) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("width", tam || 16);
    svg.setAttribute("height", tam || 16);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var use = document.createElementNS(ns, "use");
    use.setAttribute("href", "#latex-icono-" + nombre);
    svg.appendChild(use);
    return svg;
  }

  // Un botón de ícono (como en _includes/latex/fila.html): su nombre va en
  // aria-label y title; la etiqueta solo se ve al confirmar («Copiado»).
  function accion(nombre, icon, aria, titulo, etiqueta) {
    var b = el("button", "cmd-accion cmd-accion--icono");
    b.type = "button";
    b.dataset.accion = nombre;
    b.setAttribute("aria-label", aria);
    b.title = titulo;
    b.appendChild(icono(icon));
    if (etiqueta) {
      var e = el("span", "etiqueta", etiqueta);
      e.setAttribute("aria-hidden", "true");
      b.appendChild(e);
    }
    return b;
  }

  function fila(c) {
    var li = el("li", "cmd-fila" + (c.bloque ? " cmd-fila--bloque" : ""));
    li.dataset.id = c.id;
    li.dataset.alias = c.alias.join("|");
    li.dataset.simbolo = c.simbolo || "";
    var sim = el("div", "cmd-fila__simbolo");
    sim.dataset.tex = c.ejemplo;
    sim.setAttribute("aria-hidden", "true");
    li.appendChild(sim);
    var nom = el("div", "cmd-fila__nombre");
    nom.appendChild(el("span", "cmd-fila__titulo", c.nombre));
    if (c.alias.length) nom.appendChild(el("span", "cmd-fila__alias", c.alias.slice(0, 3).join(" · ")));
    if (c.paquete) {
      var a = el("span", "cmd-fila__aviso", "Requiere ");
      a.appendChild(el("code", null, "\\usepackage{" + c.paquete + "}"));
      nom.appendChild(a);
    }
    if (!c.mathjax) nom.appendChild(el("span", "cmd-fila__aviso", "No funciona en foros con MathJax"));
    if (c.nota) {
      var nota = el("span", "cmd-fila__nota");
      nota.innerHTML = c.nota;   // HTML generado por el sitio (comandos.json)
      nom.appendChild(nota);
    }
    li.appendChild(nom);
    var pre = el("pre", "cmd-fila__codigo");
    pre.appendChild(el("code", null, c.codigo));
    li.appendChild(pre);
    var acc = el("div", "cmd-fila__acciones");
    acc.appendChild(accion("copiar", "copiar", "Copiar " + c.nombre, "Copiar el código", "Copiar"));
    acc.appendChild(accion("probar", "probar", "Probar " + c.nombre + " en Euclidio", "Probar en Euclidio"));
    li.appendChild(acc);
    return li;
  }

  function iniciarTodas() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-latex-lista]"), iniciar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciarTodas);
  else iniciarTodas();

  // Aplica un filtro (función de la fila → booleano) a una lista y la redibuja.
  function filtrar(raiz, fn) {
    raiz._filtro = fn;
    if (raiz._buscar) raiz._buscar();
  }

  window.LatexLista = { fila: fila, icono: icono, filtrar: filtrar };
})();
