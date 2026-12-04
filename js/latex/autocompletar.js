/*
 * Sugerencias de comandos mientras se escribe LaTeX (window.LatexAutocompletar),
 * para el editor de Euclidio (js/latex/probador.js) o cualquier otro textarea.
 *
 * Al escribir «\» y las primeras letras de un comando, aparece debajo del
 * cursor una lista de hasta 8 comandos de la referencia (/latex/comandos.json):
 * los comandos que empiezan con esas letras (\fr → \frac), y solo ellos. Si
 * ninguno empieza así, busca por el nombre en español: primero el que se llama
 * exactamente así (\alfa → \alpha), después los que empiezan así en su nombre
 * o un sinónimo (\raiz → \sqrt). Solo sugiere lo que empieza con un
 * comando.
 * Solo «\» muestra los más buscados. Cada sugerencia lleva su símbolo, su
 * código y su nombre.
 *
 * - ↑ ↓ eligen; Enter o Tab insertan; Esc cierra la lista (sin cerrar el
 *   panel); seguir escribiendo la filtra; un clic o un toque inserta.
 * - Insertar reemplaza lo escrito desde «\» por el código del comando y, si
 *   tiene argumentos, selecciona el primero (\frac{a}{b}: queda seleccionada
 *   la «a», para escribir encima). Usa insertText, así Ctrl/⌘ + Z lo deshace.
 * - Accesible: el textarea anuncia la lista (aria-autocomplete, aria-expanded,
 *   aria-activedescendant) y cuántas sugerencias hay.
 *
 * API: conectar(textarea, { contenedor, origen }) → { cerrar() }.
 * contenedor: el elemento (con position: relative) donde va la lista.
 * Analytics: latex_autocompletar { comando, origen }.
 * Usa LatexNucleo (comandos, normalizar, anunciar, evento).
 */
(function () {
  "use strict";
  if (window.LatexAutocompletar) return;
  var N = window.LatexNucleo;
  var MAX = 8;
  var contador = 0;

  // Los comandos, preparados para buscar (una sola vez por página).
  var preparados = null;
  function datos() {
    if (!preparados) {
      preparados = N.comandos().then(function (d) {
        var vistos = {};
        return d.lista.filter(function (c) {
          // Solo lo que empieza con un comando (no «A, B, E…» ni «A^{c}»), y
          // una sugerencia por código.
          if (!/^\\[A-Za-z]/.test(c.codigo) || vistos[c.codigo]) return false;
          vistos[c.codigo] = true;
          return true;
        }).map(function (c, i) {
          var cabeza = (c.codigo.match(/^\\([A-Za-z]+)/) || [])[1] || "";
          var nombres = [c.nombre].concat(c.alias || []).map(function (n) {
            return N.normalizar(n).replace(/[^a-z0-9 ]/g, "");
          });
          return {
            c: c, orden: i, cabeza: cabeza.toLowerCase(),
            nombres: nombres,
            palabras: nombres.join(" ").split(" ").filter(Boolean),
            juntos: nombres.map(function (n) { return n.replace(/ /g, ""); })
          };
        });
      }).catch(function () { return []; });
    }
    return preparados;
  }

  function buscar(lista, t) {
    t = N.normalizar(t);
    var res = [];
    lista.forEach(function (x) {
      var r = null;
      if (!t) {
        if (x.c.popular) r = 0;
      } else if (x.cabeza && x.cabeza.indexOf(t) === 0) {
        r = x.cabeza === t ? -1 : 0;
      } else if (t.length >= 2 && x.juntos.indexOf(t) >= 0) {
        r = 0.5;   // se llama así en español: \alfa → \alpha
      } else if (t.length >= 2 && (
        x.juntos.some(function (n) { return n.indexOf(t) === 0; }) ||
        x.palabras.some(function (p) { return p.indexOf(t) === 0; }))) {
        r = 1;
      }
      if (r !== null) res.push({ x: x, r: r });
    });
    // Si algún comando empieza con esas letras, solo esos (\for → \forall);
    // los nombres en español son el respaldo cuando ninguno coincide.
    if (res.some(function (o) { return o.r <= 0; })) res = res.filter(function (o) { return o.r <= 0; });
    res.sort(function (a, b) {
      return a.r - b.r ||
        (a.x.c.popular || 999) - (b.x.c.popular || 999) ||
        a.x.cabeza.length - b.x.cabeza.length ||
        a.x.orden - b.x.orden;
    });
    return res.slice(0, MAX).map(function (o) { return o.x.c; });
  }

  // La palabra que se está escribiendo: «\» y letras justo antes del cursor
  // (no cuenta «\\», el salto de línea).
  function palabra(ta) {
    if (ta.selectionStart !== ta.selectionEnd) return null;
    var antes = ta.value.slice(0, ta.selectionStart);
    var m = antes.match(/(^|[^\\])\\([A-Za-z]*)$/);
    if (!m) return null;
    var despues = (ta.value.slice(ta.selectionStart).match(/^[A-Za-z]*/) || [""])[0];
    return { inicio: ta.selectionStart - m[2].length - 1, fin: ta.selectionStart + despues.length, texto: m[2] };
  }

  // La posición del cursor dentro del textarea, con un espejo invisible.
  var COPIAR = ["boxSizing", "width", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
    "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth", "fontFamily",
    "fontSize", "fontWeight", "fontStyle", "letterSpacing", "lineHeight", "textTransform",
    "wordSpacing", "tabSize", "textIndent"];
  function cursor(ta, pos) {
    var espejo = document.createElement("div"), estilo = getComputedStyle(ta);
    COPIAR.forEach(function (p) { espejo.style[p] = estilo[p]; });
    espejo.style.position = "absolute";
    espejo.style.visibility = "hidden";
    espejo.style.whiteSpace = "pre-wrap";
    espejo.style.overflowWrap = "break-word";
    espejo.style.top = "0";
    espejo.style.left = "-9999px";
    espejo.textContent = ta.value.slice(0, pos);
    var marca = document.createElement("span");
    marca.textContent = "​";
    espejo.appendChild(marca);
    document.body.appendChild(espejo);
    var r = { top: marca.offsetTop - ta.scrollTop, left: marca.offsetLeft - ta.scrollLeft,
      alto: parseFloat(estilo.lineHeight) || 20 };
    document.body.removeChild(espejo);
    return r;
  }

  function escapar(t) {
    return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  function conectar(ta, opciones) {
    opciones = opciones || {};
    var contenedor = opciones.contenedor || ta.parentNode;
    var id = "latex-sugerencias-" + (++contador);
    var caja = document.createElement("ul");
    caja.className = "latex-sugerencias";
    caja.id = id;
    caja.setAttribute("role", "listbox");
    caja.setAttribute("aria-label", "Comandos sugeridos");
    caja.hidden = true;
    contenedor.appendChild(caja);
    ta.setAttribute("aria-autocomplete", "list");
    ta.setAttribute("aria-controls", id);
    ta.setAttribute("aria-expanded", "false");

    var actual = [], activo = 0, rango = null, ultimoAnuncio = "";

    function cerrar() {
      if (caja.hidden) return;
      caja.hidden = true;
      actual = [];
      rango = null;
      ta.setAttribute("aria-expanded", "false");
      ta.removeAttribute("aria-activedescendant");
    }

    function marcar(i) {
      activo = i;
      Array.prototype.forEach.call(caja.children, function (li, j) {
        li.setAttribute("aria-selected", j === i ? "true" : "false");
        li.classList.toggle("is-activo", j === i);
        if (j === i) {
          ta.setAttribute("aria-activedescendant", li.id);
          // Que la elegida se vea, sin mover la página.
          if (li.offsetTop < caja.scrollTop) caja.scrollTop = li.offsetTop;
          else if (li.offsetTop + li.offsetHeight > caja.scrollTop + caja.clientHeight) {
            caja.scrollTop = li.offsetTop + li.offsetHeight - caja.clientHeight;
          }
        }
      });
    }

    function ubicar() {
      var c = cursor(ta, rango.inicio);
      var arriba = ta.offsetTop + c.top + c.alto + 4;
      var izquierda = ta.offsetLeft + c.left;
      caja.style.top = arriba + "px";
      // Que no se salga por la derecha del contenedor.
      var max = contenedor.clientWidth - caja.offsetWidth - 4;
      caja.style.left = Math.max(0, Math.min(izquierda, max)) + "px";
    }

    function mostrar(lista) {
      actual = lista;
      if (!lista.length) { cerrar(); return; }
      caja.innerHTML = lista.map(function (c, i) {
        var codigo = c.codigo.split("\n")[0] + (c.codigo.indexOf("\n") >= 0 ? " …" : "");
        return '<li role="option" id="' + id + '-' + i + '" aria-selected="false">' +
          '<span class="latex-sugerencias__simbolo" aria-hidden="true">' + escapar(c.simbolo || "") + '</span>' +
          '<code class="latex-sugerencias__codigo">' + escapar(codigo) + '</code>' +
          '<span class="latex-sugerencias__nombre">' + escapar(c.nombre) + '</span></li>';
      }).join("");
      var estaba = !caja.hidden;
      caja.hidden = false;
      ta.setAttribute("aria-expanded", "true");
      marcar(0);
      ubicar();
      var anuncio = lista.length + (lista.length === 1 ? " sugerencia" : " sugerencias") +
        (estaba ? "" : ". Elige con las flechas y Enter; Esc cierra.");
      if (anuncio !== ultimoAnuncio) { N.anunciar(anuncio); ultimoAnuncio = anuncio; }
    }

    function revisar() {
      var p = palabra(ta);
      if (!p) { cerrar(); return; }
      rango = p;
      datos().then(function (lista) {
        // El texto pudo cambiar mientras se cargaban los comandos.
        var q = palabra(ta);
        if (!q || q.texto !== p.texto) return;
        rango = q;
        mostrar(buscar(lista, q.texto));
      });
    }

    function insertar(i) {
      var c = actual[i];
      if (!c || !rango) return;
      var inicio = rango.inicio, codigo = c.codigo;
      cerrar();
      ta.focus();
      ta.setSelectionRange(inicio, palabraFin(inicio));
      // insertText conserva Deshacer (Ctrl/⌘ + Z); si no existe, setRangeText.
      var ok = false;
      try { ok = document.execCommand("insertText", false, codigo); } catch (e) { ok = false; }
      if (!ok) {
        ta.setRangeText(codigo, inicio, palabraFin(inicio), "end");
        ta.dispatchEvent(new Event("input", { bubbles: true }));
      }
      // Selecciona el primer argumento ({a} de \frac{a}{b}) para escribir encima;
      // en un entorno, deja el cursor al inicio de su primera línea.
      var desde = inicio, sel = null;
      if (/^\\begin\{/.test(codigo) || codigo.indexOf("\n") >= 0) {
        var salto = codigo.indexOf("\n");
        if (salto >= 0) {
          var sangria = (codigo.slice(salto + 1).match(/^ */) || [""])[0].length;
          sel = [desde + salto + 1 + sangria, desde + salto + 1 + sangria];
        }
      } else {
        var m = codigo.match(/\{([^{}]+)\}/);
        if (m) sel = [desde + m.index + 1, desde + m.index + 1 + m[1].length];
      }
      if (sel) ta.setSelectionRange(sel[0], sel[1]);
      N.evento("latex_autocompletar", { comando: (codigo.match(/^\\[A-Za-z]+/) || [codigo.slice(0, 40)])[0], origen: opciones.origen || "probador" });
    }

    // El final de la palabra que empieza en «inicio» (\ y letras).
    function palabraFin(inicio) {
      var m = ta.value.slice(inicio).match(/^\\[A-Za-z]*/);
      return inicio + (m ? m[0].length : 0);
    }

    ta.addEventListener("input", revisar);
    ta.addEventListener("click", revisar);
    ta.addEventListener("keydown", function (e) {
      if (caja.hidden || !actual.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        var n = actual.length;
        marcar((activo + (e.key === "ArrowDown" ? 1 : -1) + n) % n);
      } else if ((e.key === "Enter" || e.key === "Tab") && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Si ya está escrito completo (\alpha), Enter y Tab hacen lo de siempre.
        if (rango && actual[activo].codigo === "\\" + rango.texto) { cerrar(); return; }
        e.preventDefault();
        insertar(activo);
      } else if (e.key === "Escape") {
        // Esc cierra la lista, no el panel.
        e.preventDefault();
        e.stopPropagation();
        cerrar();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") {
        setTimeout(revisar, 0);
      }
    });
    ta.addEventListener("blur", function () { setTimeout(function () { if (document.activeElement !== ta) cerrar(); }, 150); });
    ta.addEventListener("scroll", function () { if (!caja.hidden && rango) ubicar(); });
    // Un clic o un toque inserta, sin quitarle el foco al editor.
    caja.addEventListener("mousedown", function (e) { e.preventDefault(); });
    caja.addEventListener("click", function (e) {
      var li = e.target.closest("li");
      if (li) insertar(Array.prototype.indexOf.call(caja.children, li));
    });
    caja.addEventListener("mousemove", function (e) {
      var li = e.target.closest("li");
      if (li) {
        var i = Array.prototype.indexOf.call(caja.children, li);
        if (i !== activo) marcar(i);
      }
    });

    // Se cargan los comandos al enfocar el editor, para que la primera lista no espere.
    ta.addEventListener("focus", function () { datos(); }, { once: true });
    return { cerrar: cerrar };
  }

  window.LatexAutocompletar = { conectar: conectar, buscar: function (t) { return datos().then(function (l) { return buscar(l, t); }); } };
})();
