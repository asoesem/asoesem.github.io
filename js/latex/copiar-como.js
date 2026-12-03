/*
 * «Copiar como» (window.LatexCopiarComo): copiar una fórmula en el formato
 * elegido. Componente reutilizable, en dos variantes:
 *
 * 1. Completo (el probador): un botón que dice el formato («Copiar \(…\)») y,
 *    a su lado, ▾ con el menú de formatos; elegir uno copia de inmediato.
 *
 *      var c = LatexCopiarComo.crear({
 *        tex: function () { return "\\sin x"; },  // el código que se copia
 *        texDibujo: function () { ... },  // opcional: el TeX para SVG y PNG
 *                                         // (p. ej. con «sen»); por omisión, tex
 *        vista: function () { ... },      // opcional: el elemento donde MathJax
 *                                         // la dibujó (para MathML)
 *        evento: function () { return { comando: "...", origen: "..." }; },
 *        alError: function (mensaje) {},  // opcional
 *        principal: true                  // botón oscuro (por omisión, claro)
 *      });
 *      contenedor.appendChild(c.elemento);
 *      c.habilitar(false, "Corrige la fórmula para copiarla");
 *
 * 2. Compacto (listas de fórmulas): con { compacto: true }, solo el ícono de
 *    copiar, discreto, sin ▾. Su nombre y su título dicen el formato
 *    («Copiar como \(…\)») y al copiar muestra un momento «Copiado \(…\)».
 *    El formato se elige una vez para la página con el selector, o se fija
 *    con { formato: "codigo" } (sin selector: siempre ese formato):
 *
 *      contenedor.appendChild(LatexCopiarComo.selector());
 *      // «Copiar en formato: [\(…\) ▾]»; elegir solo cambia el formato.
 *
 * - Los formatos son los de js/latex/formatos.js: el código tal cual (el
 *   predeterminado), \(…\), $…$, \[…\], $$…$$, MathML, SVG e imagen PNG.
 * - El formato elegido es uno para todo el sitio (localStorage
 *   asoesem.latex.probador.formato) y todos los botones y selectores de la
 *   página lo muestran al cambiarlo.
 * - Hay un solo menú en la página: se abre junto al botón que lo pidió
 *   (abajo si cabe, si no arriba), con flechas, Inicio, Fin, Enter y Esc.
 * - Todo lleva mathjax_ignore: si no, el MathJax de la página toma \(…\) o
 *   $$…$$ de los nombres de los formatos por fórmulas.
 * Analytics: latex_copiar {formato, …evento()}.
 * Usa LatexNucleo y LatexFormatos; los íconos de _includes/latex/iconos.html.
 */
(function () {
  "use strict";
  if (window.LatexCopiarComo) return;
  var N = window.LatexNucleo, F = window.LatexFormatos;

  var CLAVE = "asoesem.latex.probador.formato";
  var instancias = [];     // todo lo que muestra el formato: botones y selectores
  var menu = null, abiertoPor = null, abiertoEn = 0;

  function leer() {
    var f;
    try { f = localStorage.getItem(CLAVE); } catch (e) {}
    return F.LISTA.some(function (x) { return x.id === f; }) ? f : "codigo";   // por omisión, el código tal cual
  }
  var formato = leer();

  function escapar(t) {
    return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function icono(nombre) {
    return '<svg class="icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="#latex-icono-' + nombre + '"></use></svg>';
  }
  function datos(id) {
    return F.LISTA.filter(function (f) { return f.id === id; })[0];
  }
  // «En línea \(…\)» → «En línea <code>\(…\)</code>».
  function nombreHTML(f) {
    if (f.id === "codigo" || f.id === "png") return escapar(f.nombre);
    var i = f.nombre.indexOf(f.corto);
    return i > 0 ? escapar(f.nombre.slice(0, i)) + "<code>" + escapar(f.corto) + "</code>" : escapar(f.nombre);
  }
  // «\(…\)» como código, o «código» e «imagen» como texto.
  function cortoHTML(f) {
    return f.id === "codigo" || f.id === "png" ? escapar(f.corto) : "<code>" + escapar(f.corto) + "</code>";
  }
  function actualizarTodas() {
    instancias.forEach(function (inst) { inst.actualizar(); });
  }

  /* ---------- El menú (uno por página) ---------- */

  function construirMenu() {
    menu = document.createElement("ul");
    menu.className = "copiar-como__menu mathjax_ignore tex2jax_ignore";
    menu.id = "copiar-como-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Copiar como");
    menu.hidden = true;
    menu.innerHTML = F.LISTA.map(function (f) {
      // El código solo, arriba; luego los formatos con delimitadores; la imagen, aparte.
      return '<li role="none"' + (f.id === "png" || f.id === "linea" ? ' class="copiar-como__separado"' : '') + '>' +
        '<button type="button" role="menuitemradio" aria-checked="false" data-formato="' + f.id + '" tabindex="-1">' +
          icono("hecho") + '<span><strong>' + nombreHTML(f) + '</strong><small>' + escapar(f.nota) + '</small></span>' +
        '</button></li>';
    }).join("");
    document.body.appendChild(menu);

    menu.addEventListener("click", function (e) {
      var b = e.target.closest("[data-formato]");
      if (!b || !abiertoPor) return;
      var quien = abiertoPor;
      elegir(b.dataset.formato);
      cerrarMenu(true);
      if (quien.alElegir) quien.alElegir(formato);
    });
    menu.addEventListener("keydown", function (e) {
      var items = opciones(), i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus();
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        items[e.key === "Home" ? 0 : items.length - 1].focus();
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();   // cierra el menú, no lo que lo contiene
        cerrarMenu(true);
      } else if (e.key === "Tab") {
        cerrarMenu();
      }
    });
    document.addEventListener("click", function (e) {
      if (!menu.hidden && !e.target.closest(".copiar-como, .copiar-como-selector") && !menu.contains(e.target)) cerrarMenu();
    });
    // Un desplazamiento (de la página o de un panel) lo cierra; si llega justo
    // al abrirlo (la inercia de un desplazamiento anterior), solo lo reubica.
    document.addEventListener("scroll", function (e) {
      if (menu.hidden || menu.contains(e.target)) return;
      if (Date.now() - abiertoEn < 300 && abiertoPor) ubicar(abiertoPor.ancla);
      else cerrarMenu();
    }, true);
    window.addEventListener("resize", function () { cerrarMenu(); });
  }

  function opciones() {
    return Array.prototype.slice.call(menu.querySelectorAll("[data-formato]"));
  }

  // quien: { elegirBtn (el que abre y recibe el foco), ancla (junto a qué
  // se ubica), alElegir(formato) (opcional) }.
  function abrirMenu(quien, foco) {
    if (!menu) construirMenu();
    if (quien.elegirBtn.disabled) return;
    if (abiertoPor && abiertoPor !== quien) cerrarMenu();
    abiertoPor = quien;
    abiertoEn = Date.now();
    opciones().forEach(function (b) { b.setAttribute("aria-checked", b.dataset.formato === formato ? "true" : "false"); });
    menu.hidden = false;
    quien.elegirBtn.setAttribute("aria-expanded", "true");
    ubicar(quien.ancla);
    var items = opciones();
    var i = foco === -1 ? items.length - 1 : Math.max(0, items.findIndex(function (b) { return b.dataset.formato === formato; }));
    items[i].focus({ preventScroll: true });
  }

  // Flota sobre todo (position: fixed), pegado al botón: abajo si cabe, si no arriba.
  function ubicar(ancla) {
    var r = ancla.getBoundingClientRect();
    var alto = menu.offsetHeight, ancho = menu.offsetWidth, margen = 8;
    var abajo = window.innerHeight - r.bottom - margen;
    var top = abajo >= alto + 6 || abajo > r.top ? r.bottom + 6 : r.top - alto - 6;
    menu.style.top = Math.max(margen, top) + "px";
    menu.style.left = Math.max(margen, Math.min(r.left, window.innerWidth - ancho - margen)) + "px";
  }

  function cerrarMenu(enfocar) {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    var quien = abiertoPor;
    abiertoPor = null;
    if (quien) {
      quien.elegirBtn.setAttribute("aria-expanded", "false");
      if (enfocar) quien.elegirBtn.focus();
    }
  }

  function conectarMenu(quien) {
    quien.elegirBtn.addEventListener("click", function () {
      if (menu && !menu.hidden && abiertoPor === quien) cerrarMenu(); else abrirMenu(quien, 0);
    });
    quien.elegirBtn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); abrirMenu(quien, e.key === "ArrowUp" ? -1 : 0); }
    });
  }

  /* ---------- El formato elegido (uno para todo el sitio) ---------- */

  function elegir(id) {
    formato = id;
    try { localStorage.setItem(CLAVE, id); } catch (e) {}
    actualizarTodas();
  }

  window.addEventListener("storage", function (e) {
    if (e.key === CLAVE) { formato = leer(); actualizarTodas(); }
  });

  /* ---------- Copiar ---------- */

  function copiar(inst, id) {
    var o = inst.opciones;
    var tex = o.tex();
    if (!tex || inst.copiarBtn.disabled) return;
    var dibujo = o.texDibujo ? o.texDibujo() : tex;
    // El compacto no dice el formato: lo confirma al copiar.
    var copiado = o.compacto ? (id === "codigo" ? "Copiado" : "Copiado " + datos(id).corto) : "Copiado";
    var b = inst.copiarBtn, listo;
    if (id === "png") {
      listo = F.copiarPNG(dibujo).then(function (r) { return r === "copiado" ? "Imagen copiada" : "Descargada"; });
    } else if (id === "svg") {
      listo = F.svg(dibujo).then(N.copiar).then(function () { return copiado; });
    } else {
      listo = N.copiar(F.texto(id, tex, o.vista ? o.vista() : null)).then(function () { return copiado; });
    }
    b.classList.add("is-trabajando");
    listo.then(function (msj) {
      b.classList.remove("is-trabajando");
      N.marcarCopiado(b, msj);
      N.evento("latex_copiar", Object.assign({ formato: id }, o.evento ? o.evento() : {}));
    }, function () {
      b.classList.remove("is-trabajando");
      N.anunciar("No se pudo copiar.");
      if (o.alError) o.alError("No se pudo " + (id === "png" ? "generar la imagen" : "copiar") + ". Inténtalo de nuevo.");
    });
  }

  // Si aún dice «Copiado» (LatexNucleo.marcarCopiado), se cancela: la
  // etiqueta nueva reemplaza a la que iba a volver.
  function cancelarCopiado(b) {
    if (!b._estado) return;
    clearTimeout(b._espera);
    if (b._estado.icono) b.querySelector("use").setAttribute("href", b._estado.icono);
    b.classList.remove("is-copiado");
    b.style.minWidth = "";
    b._estado = null;
  }

  /* ---------- Un botón de copiar ---------- */

  function crear(opciones) {
    var el = document.createElement("span");
    el.className = "copiar-como mathjax_ignore tex2jax_ignore" + (opciones.compacto ? " copiar-como--compacto" : "");
    if (opciones.compacto) {
      // La etiqueta solo se ve al confirmar («Copiado \(…\)»), flotando.
      el.innerHTML = '<button type="button" class="copiar-como__copiar">' + icono("copiar") + '<span class="etiqueta" aria-hidden="true"></span></button>';
    } else {
      var clase = "cmd-accion" + (opciones.principal ? " cmd-accion--principal" : "");
      el.innerHTML =
        '<button type="button" class="' + clase + ' copiar-como__copiar">' + icono("copiar") + '<span class="etiqueta"></span></button>' +
        '<button type="button" class="' + clase + ' copiar-como__elegir" aria-haspopup="menu" aria-expanded="false" aria-controls="copiar-como-menu"' +
          ' aria-label="Elegir cómo copiar" title="Elegir cómo copiar">' + icono("desplegar") + '</button>';
    }
    var inst = {
      elemento: el,
      opciones: opciones,
      copiarBtn: el.querySelector(".copiar-como__copiar"),
      elegirBtn: el.querySelector(".copiar-como__elegir"),
      motivo: "",
      actualizar: function () {
        var b = inst.copiarBtn, f = datos(opciones.formato || formato);
        cancelarCopiado(b);
        var nombre = f.id === "codigo" ? "Copiar el código LaTeX" : "Copiar como " + f.nombre;
        if (opciones.compacto) {
          b.querySelector(".etiqueta").textContent = "";
          b.setAttribute("aria-label", (opciones.nombre ? opciones.nombre() + ": " + nombre.charAt(0).toLowerCase() + nombre.slice(1) : nombre));
        } else {
          b.querySelector(".etiqueta").innerHTML = "Copiar " + cortoHTML(f);
        }
        b.title = inst.motivo || nombre;
      },
      habilitar: function (si, motivo) {
        inst.copiarBtn.disabled = !si;
        if (inst.elegirBtn) inst.elegirBtn.disabled = !si;
        inst.motivo = si ? "" : (motivo || "");
        if (!si && abiertoPor === inst) cerrarMenu();
        inst.actualizar();
      }
    };
    inst.copiarBtn.addEventListener("click", function () { copiar(inst, opciones.formato || formato); });
    if (inst.elegirBtn) {
      inst.ancla = inst.copiarBtn;
      inst.alElegir = function (id) { copiar(inst, id); };   // elegir también copia
      conectarMenu(inst);
    }
    inst.actualizar();
    instancias.push(inst);
    return inst;
  }

  /* ---------- El selector de formato de la página ---------- */

  function selector() {
    var el = document.createElement("div");
    el.className = "copiar-como-selector mathjax_ignore tex2jax_ignore";
    el.innerHTML =
      '<span class="copiar-como-selector__texto" id="copiar-como-selector-texto">Copiar en formato:</span>' +
      '<button type="button" class="cmd-accion copiar-como-selector__boton" aria-haspopup="menu" aria-expanded="false" aria-controls="copiar-como-menu"' +
        ' aria-describedby="copiar-como-selector-texto">' +
        '<span class="etiqueta"></span>' + icono("desplegar") + '</button>';
    var b = el.querySelector("button");
    var sel = {
      elegirBtn: b,
      ancla: b,
      actualizar: function () {
        var f = datos(formato);
        b.querySelector(".etiqueta").innerHTML = cortoHTML(f);
        b.setAttribute("aria-label", "Formato para copiar: " + f.nombre);
        b.title = f.nombre + ": " + f.nota;
      }
    };
    conectarMenu(sel);
    sel.actualizar();
    instancias.push(sel);
    return el;
  }

  window.LatexCopiarComo = { crear: crear, selector: selector, cerrarMenu: cerrarMenu, formato: function () { return formato; } };
})();
