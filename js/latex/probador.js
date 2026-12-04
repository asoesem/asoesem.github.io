/*
 * Euclidio, tu ayudante de LaTeX (window.LatexProbador; nació como el probador): un panel acoplado, siempre a
 * mano, para escribir una fórmula, verla dibujada (o saber qué error tiene),
 * guardarla en un historial y copiarla en el formato que haga falta.
 *
 * - Se abre y se cierra con el botón fijo «Euclidio» o con Alt + P
 *   (abierto, su barra dice «Esc», que lo cierra en todos los sistemas, y
 *   tiene el botón de ayuda, que lleva a /latex/euclidio/)
 *   (⌥ + P en Mac, salvo dentro de un campo de texto, donde escribe «π»);
 *   Esc lo cierra. No bloquea la página (en el teléfono ocupa la pantalla
 *   y se ajusta al espacio que deja el teclado). Los elementos [data-latex-atajo]
 *   muestran la combinación del sistema del lector, y los
 *   [data-latex-con-teclado] se esconden en pantallas solo táctiles.
 * - «Probar» (en una lista o un ejemplo) reemplaza lo que hay en
 *   el editor; si eso no estaba guardado, se ofrece «Deshacer». «Copiar»
 *   nunca cambia el editor.
 * - Al escribir «\» y unas letras, sugiere comandos (js/latex/autocompletar.js).
 * - Historial (js/latex/historial.js): Guardar (actualiza la expresión del
 *   historial que se está editando, o crea una), Guardar como (siempre una
 *   nueva), Borrar (la quita del historial si está guardada; si no, limpia el
 *   editor) y « ‹ › » para recorrerlo. Solo se guarda lo que compila: con
 *   errores, Guardar y Guardar como (y sus atajos) quedan desactivados. Ctrl/⌘ + S guarda; con Mayús, como
 *   nueva. El contador («Expresión 3 de 12») abre la lista del historial:
 *   la más reciente primero, dibujada en pequeño, con un buscador por el
 *   código; un clic la carga en el editor.
 * - Guardar, Guardar como y Borrar van debajo del código (actúan sobre él);
 *   Copiar como y Descargar, debajo del dibujo (actúan sobre el resultado).
 * - Copiar como: el componente de js/latex/copiar-como.js (un botón que copia
 *   en el formato elegido y un menú para elegir otro). Descargar baja la
 *   imagen PNG.
 * - Recuerda el texto, la expresión del historial, el formato y si estaba
 *   abierto.
 * - Dibuja con MathJax (el motor de los foros de Moodle), traduce los
 *   errores, sugiere el comando correcto (\alfa → \alpha) y avisa de
 *   paquetes; acepta hasta 3 000 caracteres y 50 niveles anidados.
 *
 * API: abrir(origen), cerrar(), alternar(origen), probar(tex, origen).
 * Analytics: latex_probar {origen}, latex_copiar {comando: probador,
 * formato, origen: probador}, latex_probador {accion, total}.
 * Usa LatexNucleo, LatexHistorial y LatexFormatos.
 */
(function () {
  "use strict";
  if (window.LatexProbador) return;
  var N = window.LatexNucleo, H = window.LatexHistorial, F = window.LatexFormatos;

  var CLAVE_TEXTO = "asoesem.latex.probador";
  var CLAVE_ABIERTO = "asoesem.latex.probador.abierto";
  var CLAVE_ACTUAL = "asoesem.latex.probador.actual";
  var LIMITE = 3000;
  var MAX_NIVELES = 50;
  var ENTORNO = F.ENTORNO;
  var esMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  var ATAJO = esMac ? "⌥P" : "Alt+P";
  var TECLA = esMac ? "⌘" : "Ctrl+";
  var AYUDA = "/latex/euclidio/";   // _pages/euclidio.html

  function leer(clave, porOmision) {
    try { var v = localStorage.getItem(clave); return v == null ? porOmision : v; } catch (e) { return porOmision; }
  }
  function guardarLocal(clave, valor) {
    try {
      if (valor == null) localStorage.removeItem(clave); else localStorage.setItem(clave, valor);
    } catch (e) {}
  }

  // El retrato de Euclidio (a color, latex/iconos.html), en su botón y en su panel.
  function retrato(tam) {
    return '<svg class="euclidio-retrato" width="' + tam + '" height="' + tam + '" aria-hidden="true" focusable="false"><use href="#latex-icono-euclidio"></use></svg>';
  }
  function icono(nombre, tam) {
    return '<svg class="icon" width="' + (tam || 16) + '" height="' + (tam || 16) + '" aria-hidden="true" focusable="false"><use href="#latex-icono-' + nombre + '"></use></svg>';
  }
  function botonIcono(clase, nombre, etiqueta) {
    return '<button type="button" class="cmd-icono ' + clase + '" aria-label="' + etiqueta + '" title="' + etiqueta + '">' + icono(nombre, 18) + '</button>';
  }
  function botonTexto(clase, nombre, etiqueta, titulo) {
    return '<button type="button" class="cmd-accion ' + clase + '"' + (titulo ? ' title="' + titulo + '"' : '') + '>' + icono(nombre) + '<span class="etiqueta">' + etiqueta + '</span></button>';
  }
  function escapar(t) {
    return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------- El botón fijo ---------- */

  var boton = document.createElement("button");
  boton.type = "button";
  boton.className = "probador-boton";
  boton.setAttribute("aria-expanded", "false");
  boton.setAttribute("aria-controls", "probador-latex");
  boton.innerHTML = retrato(30) + '<span>Euclidio</span><kbd>' + ATAJO + '</kbd>';
  boton.title = "Abre Euclidio, tu ayudante de LaTeX (" + (esMac ? "Opción + P" : "Alt + P") + ")";
  boton.setAttribute("aria-label", "Euclidio, tu ayudante de LaTeX");
  boton.addEventListener("click", function () { alternar("boton"); });

  /* ---------- El panel (se construye la primera vez) ---------- */

  var panel = null, texto, vista, avisos, estado, deshacerBtn;
  var editor, lista, listaBuscar, listaItems, listaEstado;
  var copiar, descargarBtn, guardarBtn, guardarComoBtn;
  var actualId = null;     // la expresión del historial que se está editando
  var previo = null;       // lo que «Deshacer» recupera
  var sugerencias = null;  // las sugerencias de comandos (js/latex/autocompletar.js)
  var tecleando = false;   // el último cambio lo escribió el lector (no «Probar» ni el historial)
  var compila = false;     // la última fórmula se dibujó sin errores
  var vacioHTML = '<p class="probador__vacio">Escribe LaTeX arriba o pulsa «Probar» en cualquier comando, ejemplo o fórmula del sitio.</p>';

  function construir() {
    panel = document.createElement("section");
    panel.className = "probador";
    panel.id = "probador-latex";
    panel.setAttribute("aria-label", "Euclidio, tu ayudante de LaTeX");
    panel.hidden = true;
    panel.innerHTML =
      '<header class="probador__cabecera">' +
        '<h2 class="probador__titulo">' + retrato(40) + '<span class="probador__nombre">Euclidio <span class="probador__subtitulo">tu ayudante de LaTeX</span></span></h2>' +
        // Abierto, se cierra con Esc (en Mac, ⌥ + P escribe «π» dentro del editor).
        '<span class="probador__atajo" title="Euclidio se cierra con Esc">Esc</span>' +
        '<a class="cmd-icono probador__ayuda" href="' + AYUDA + '" aria-label="Ayuda: cómo usar Euclidio" title="Ayuda: cómo usar Euclidio">' + icono("ayuda", 18) + '</a>' +
        botonIcono("probador__cerrar", "cerrar", "Cerrar Euclidio (Esc). Lo que escribiste se conserva.") +
      '</header>' +
      '<div class="probador__cuerpo">' +
        '<nav class="probador__historial" aria-label="Historial de expresiones">' +
          botonIcono("probador__nav", "primero", "Primera expresión guardada").replace('class="cmd-icono', 'data-ir="primero" class="cmd-icono') +
          botonIcono("probador__nav", "anterior", "Expresión anterior").replace('class="cmd-icono', 'data-ir="anterior" class="cmd-icono') +
          '<button type="button" class="probador__estado" aria-haspopup="true" aria-expanded="false" aria-controls="probador-lista" title="Ver y buscar en el historial"><span></span>' + icono("desplegar") + '</button>' +
          botonIcono("probador__nav", "siguiente", "Expresión siguiente").replace('class="cmd-icono', 'data-ir="siguiente" class="cmd-icono') +
          botonIcono("probador__nav", "ultimo", "Última expresión guardada").replace('class="cmd-icono', 'data-ir="ultimo" class="cmd-icono') +
        '</nav>' +
        '<div class="probador__editor">' +
        '<label class="screen-reader-text" for="probador-texto">Fórmula en LaTeX</label>' +
        '<textarea id="probador-texto" class="probador__texto" rows="5" maxlength="' + LIMITE + '" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="Escribe o pega LaTeX, por ejemplo: \\forall x \\in A"></textarea>' +
        // Lo que actúa sobre el código, junto al código.
        '<div class="probador__acciones">' +
          botonTexto("probador__guardar", "guardar", "Guardar", "Guardar el código en el historial (" + TECLA + "S)") +
          botonTexto("probador__guardar-como", "guardar-como", "Guardar como", "Guardar el código como una expresión nueva (" + TECLA + (esMac ? "⇧S" : "Mayús+S") + ")") +
          botonTexto("probador__borrar", "borrar", "Borrar") +
          botonTexto("probador__deshacer", "deshacer", "Deshacer") +
        '</div>' +
        '<div class="probador__vista" aria-hidden="true">' + vacioHTML + '</div>' +
        // Lo que Euclidio te dice: su retrato y sus mensajes, como un diálogo.
        '<div class="probador__dialogo">' + retrato(32) +
          '<ul class="probador__avisos" aria-live="polite" aria-label="Euclidio te dice"></ul>' +
        '</div>' +
        // Lo que actúa sobre el resultado, debajo del dibujo.
        // mathjax_ignore: que el MathJax de la página no tome \(…\) o $$…$$
        // de los nombres de los formatos por fórmulas.
        '<div class="probador__salida mathjax_ignore tex2jax_ignore">' +
          '<span class="probador__copiar-sitio"></span>' +
          botonTexto("probador__descargar", "descargar", "Descargar", "Descargar la fórmula como imagen PNG") +
        '</div>' +
        '</div>' +
        // La lista del historial: reemplaza al editor mientras está abierta.
        '<section class="probador__lista" id="probador-lista" aria-label="Historial de expresiones" hidden>' +
          '<div class="probador__lista-cabecera">' +
            botonTexto("probador__lista-volver", "volver", "Volver al editor") +
            botonTexto("probador__deshacer", "deshacer", "Deshacer") +
          '</div>' +
          '<label class="screen-reader-text" for="probador-lista-buscar">Buscar en el historial</label>' +
          '<input type="search" id="probador-lista-buscar" class="probador__lista-buscar" autocomplete="off" spellcheck="false" placeholder="Buscar en el código, por ejemplo: frac, sum">' +
          '<p class="probador__lista-estado" aria-live="polite"></p>' +
          '<ul class="probador__lista-items"></ul>' +
        '</section>' +
      '</div>';
    document.body.appendChild(panel);

    texto = panel.querySelector(".probador__texto");
    vista = panel.querySelector(".probador__vista");
    avisos = panel.querySelector(".probador__avisos");
    estado = panel.querySelector(".probador__estado");
    deshacerBtn = panel.querySelectorAll(".probador__deshacer");
    mostrarDeshacer(false);
    editor = panel.querySelector(".probador__editor");
    // Sugerencias de comandos al escribir «\» (js/latex/autocompletar.js).
    if (window.LatexAutocompletar) sugerencias = window.LatexAutocompletar.conectar(texto, { contenedor: editor, origen: "probador" });
    lista = panel.querySelector(".probador__lista");
    listaBuscar = panel.querySelector(".probador__lista-buscar");
    listaItems = panel.querySelector(".probador__lista-items");
    listaEstado = panel.querySelector(".probador__lista-estado");
    guardarBtn = panel.querySelector(".probador__guardar");
    guardarComoBtn = panel.querySelector(".probador__guardar-como");
    descargarBtn = panel.querySelector(".probador__descargar");
    // «Copiar como» (js/latex/copiar-como.js), el mismo de todo el sitio.
    copiar = window.LatexCopiarComo.crear({
      principal: true,
      tex: function () { return actual(); },
      vista: function () { return vista; },
      evento: function () { return { comando: "probador", origen: "probador" }; },
      alError: function (m) { aviso(m, "error"); }
    });
    panel.querySelector(".probador__copiar-sitio").replaceWith(copiar.elemento);

    texto.value = leer(CLAVE_TEXTO, "").slice(0, LIMITE);
    actualId = leer(CLAVE_ACTUAL, null);
    if (actualId && !H.buscar(actualId)) actualId = null;

    var espera = null, usado = false;
    texto.addEventListener("input", function () {
      tecleando = true;
      guardarLocal(CLAVE_TEXTO, texto.value);
      // Hasta que se vuelva a dibujar, no se sabe si compila: no se guarda.
      compila = false;
      alDibujar();
      clearTimeout(espera);
      espera = setTimeout(dibujar, 300);
      mostrarEstado();
      if (!usado && texto.value.trim()) { usado = true; N.evento("latex_probar", { origen: "escribir" }); }
    });
    texto.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        guardar(e.shiftKey);
      }
    });

    panel.querySelector(".probador__cerrar").addEventListener("click", cerrar);
    panel.querySelector(".probador__guardar").addEventListener("click", function () { guardar(false); });
    panel.querySelector(".probador__guardar-como").addEventListener("click", function () { guardar(true); });
    panel.querySelector(".probador__borrar").addEventListener("click", borrar);
    Array.prototype.forEach.call(deshacerBtn, function (b) { b.addEventListener("click", deshacer); });
    estado.addEventListener("click", function () { lista.hidden ? abrirLista() : cerrarLista(); });
    panel.querySelector(".probador__lista-volver").addEventListener("click", function () { cerrarLista(); });
    listaBuscar.addEventListener("input", filtrarLista);
    listaItems.addEventListener("click", function (e) {
      var b = e.target.closest("[data-borrar]");
      if (b) { borrarDeLista(b.dataset.borrar); return; }
      var c = e.target.closest("[data-cargar]");
      if (c) cargarDeLista(c.dataset.cargar);
    });
    lista.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();   // cierra la lista, no el probador
        if (listaBuscar.value && document.activeElement === listaBuscar) { listaBuscar.value = ""; filtrarLista(); }
        else cerrarLista();
      } else if (e.key === "ArrowDown" && document.activeElement === listaBuscar) {
        var primero = listaItems.querySelector("li:not([hidden]) [data-cargar]");
        if (primero) { e.preventDefault(); primero.focus(); }
      }
    });
    panel.querySelector(".probador__historial").addEventListener("click", function (e) {
      var b = e.target.closest("[data-ir]");
      if (b && !b.disabled) ir(b.dataset.ir);
    });
    descargarBtn.addEventListener("click", descargar);
    panel.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); cerrar(); }
    });
    document.addEventListener("latex:historial", function () {
      mostrarEstado();
      if (!lista.hidden) llenarLista();
    });

    mostrarEstado();
    alDibujar();
    if (texto.value) dibujar();
  }

  /* ---------- Historial ---------- */

  function sinGuardar() {
    var t = texto.value.trim();
    if (!t) return false;
    var e = actualId && H.buscar(actualId);
    return !e || e.entrada.tex !== texto.value;
  }

  function mostrarEstado() {
    if (!panel) return;
    var lista = H.lista();
    var pos = actualId ? H.buscar(actualId) : null;
    if (!pos) actualId = null;
    var n = lista.length;
    var msj;
    if (pos) {
      msj = "Expresión " + (pos.indice + 1) + " de " + n + (texto.value !== pos.entrada.tex ? " · con cambios" : "");
    } else if (texto.value.trim()) {
      msj = "Nueva · sin guardar" + (n ? " · " + n + " en el historial" : "");
    } else {
      msj = n ? n + (n === 1 ? " expresión guardada" : " expresiones guardadas") : "Historial vacío";
    }
    estado.querySelector("span").textContent = msj;
    estado.disabled = !n;
    var i = pos ? pos.indice : n;   // una nueva va después de la última
    var nav = panel.querySelectorAll("[data-ir]");
    nav[0].disabled = !n || i === 0;
    nav[1].disabled = !n || i === 0;
    nav[2].disabled = !pos || i >= n - 1;
    nav[3].disabled = !pos || i >= n - 1;
  }

  function ir(adonde) {
    var lista = H.lista();
    if (!lista.length) return;
    var pos = actualId ? H.buscar(actualId) : null;
    var i = pos ? pos.indice : lista.length;
    var j = adonde === "primero" ? 0 : adonde === "anterior" ? i - 1 : adonde === "siguiente" ? i + 1 : lista.length - 1;
    j = Math.max(0, Math.min(lista.length - 1, j));
    reemplazar(lista[j].tex, lista[j].id);
    N.evento("latex_probador", { accion: "historial", total: lista.length });
  }

  // Pone tex en el editor. Si lo que había no estaba guardado, «Deshacer»
  // lo recupera.
  function reemplazar(tex, id) {
    if (sugerencias) sugerencias.cerrar();
    tecleando = false;
    if (sinGuardar() && texto.value !== tex) ofrecerDeshacer({ texto: texto.value, id: actualId });
    else ocultarDeshacer();
    texto.value = tex.slice(0, LIMITE);
    actualId = id || null;
    persistir();
    texto.setSelectionRange(texto.value.length, texto.value.length);
    dibujar();
  }

  function persistir() {
    guardarLocal(CLAVE_TEXTO, texto.value);
    guardarLocal(CLAVE_ACTUAL, actualId);
    mostrarEstado();
  }

  // Solo se guarda lo que compila y se dibuja bien.
  function guardar(comoNueva) {
    var t = texto.value;
    if (!t.trim()) { texto.focus(); return; }
    if (!compila) { N.anunciar("Corrige la fórmula para guardarla."); return; }
    var accion, btn = panel.querySelector(comoNueva ? ".probador__guardar-como" : ".probador__guardar");
    if (!comoNueva && actualId && H.buscar(actualId)) {
      if (!H.actualizar(actualId, t)) return avisoGuardar();
      accion = "guardar";
    } else {
      var r = H.agregar(t);
      if (!r) return avisoGuardar();
      actualId = r.entrada.id;
      accion = comoNueva ? "guardar_como" : "guardar";
      if (r.quitadas) N.anunciar("Se borró la expresión más antigua: el historial guarda hasta " + H.MAX + ".");
    }
    ocultarDeshacer();
    persistir();
    N.marcarCopiado(btn, "Guardada");
    N.evento("latex_probador", { accion: accion, total: H.lista().length });
  }

  function avisoGuardar() {
    avisos.textContent = "";
    aviso("No se pudo guardar: el navegador no permite guardar datos en este sitio (¿ventana privada?).", "error");
  }

  function borrar() {
    var pos = actualId ? H.buscar(actualId) : null;
    if (pos) {
      H.borrar(actualId);
      ofrecerDeshacer({ texto: texto.value, id: null, entrada: pos.entrada, indice: pos.indice });
      N.anunciar("Expresión borrada del historial.");
      N.evento("latex_probador", { accion: "borrar", total: H.lista().length });
    } else if (texto.value.trim()) {
      ofrecerDeshacer({ texto: texto.value, id: null });
    }
    texto.value = "";
    actualId = null;
    persistir();
    dibujar();
    texto.focus();
  }

  var esperaDeshacer = null;

  function ofrecerDeshacer(estadoPrevio) {
    previo = estadoPrevio;
    mostrarDeshacer(true);
    clearTimeout(esperaDeshacer);
    esperaDeshacer = setTimeout(ocultarDeshacer, 15000);
  }

  function ocultarDeshacer() {
    previo = null;
    if (deshacerBtn) mostrarDeshacer(false);
  }

  function mostrarDeshacer(ver) {
    Array.prototype.forEach.call(deshacerBtn, function (b) { b.hidden = !ver; });
  }

  function deshacer() {
    if (!previo) return;
    var p = previo;
    ocultarDeshacer();
    if (p.soloEntrada) {
      // Borrada desde la lista: vuelve al historial; el editor no cambia.
      H.restaurar(p.entrada, p.indice);
      if (p.eraActual) actualId = p.entrada.id;
      persistir();
      llenarLista();
      listaBuscar.focus();
      return;
    }
    if (p.entrada) { H.restaurar(p.entrada, p.indice); p.id = p.entrada.id; }
    texto.value = p.texto;
    actualId = p.id;
    persistir();
    dibujar();
    texto.focus();
  }

  /* ---------- Copiar como ---------- */

  function actual() {
    return sinDelimitadores(texto.value.slice(0, LIMITE));
  }

  // Copiar y Descargar solo se activan si la fórmula se dibuja sin errores.
  function alDibujar() {
    if (!panel) return;
    var ok = !!actual() && compila;
    descargarBtn.disabled = !ok;
    guardarBtn.disabled = guardarComoBtn.disabled = !ok;
    guardarBtn.title = ok ? "Guardar el código en el historial (" + TECLA + "S)"
      : actual() ? "Corrige la fórmula para guardarla" : "Escribe una fórmula para guardarla";
    guardarComoBtn.title = ok ? "Guardar el código como una expresión nueva (" + TECLA + (esMac ? "⇧S" : "Mayús+S") + ")" : guardarBtn.title;
    var t = ok ? "" : actual() ? "Corrige la fórmula para copiarla" : "Escribe una fórmula para copiarla";
    copiar.habilitar(ok, t);
    descargarBtn.title = t || "Descargar la fórmula como imagen PNG";
  }

  /* ---------- Lista del historial, con buscador ---------- */

  function abrirLista() {
    if (!H.lista().length) return;
    window.LatexCopiarComo.cerrarMenu();
    editor.hidden = true;
    lista.hidden = false;
    panel.classList.add("is-lista");
    estado.setAttribute("aria-expanded", "true");
    listaBuscar.value = "";
    llenarLista();
    listaBuscar.focus();
    N.evento("latex_probador", { accion: "lista", total: H.lista().length });
  }

  function cerrarLista(sinFoco) {
    if (!lista || lista.hidden) return;
    lista.hidden = true;
    editor.hidden = false;
    panel.classList.remove("is-lista");
    estado.setAttribute("aria-expanded", "false");
    if (!sinFoco) texto.focus({ preventScroll: true });
  }

  // La más reciente primero; cada una dibujada en pequeño (al volverse
  // visible) y con el comienzo de su código.
  var observaLista = null;
  function llenarLista() {
    var todas = H.lista();
    listaItems.textContent = "";
    if (observaLista) observaLista.disconnect();
    observaLista = "IntersectionObserver" in window ? new IntersectionObserver(function (entradas) {
      var lote = [];
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        observaLista.unobserve(en.target);
        var v = en.target.querySelector(".probador__item-vista");
        v.textContent = "\\[" + v.dataset.tex + "\\]";
        lote.push(v);
      });
      if (lote.length) N.dibujar(lote, { sinEnriquecer: true }).then(function () { lote.forEach(sinDibujo); });
    }, { root: panel.querySelector(".probador__cuerpo"), rootMargin: "200px 0px" }) : null;
    for (var i = todas.length - 1; i >= 0; i--) {
      var e = todas[i];
      var li = document.createElement("li");
      li.className = "probador__item" + (e.id === actualId ? " is-actual" : "");
      li.dataset.buscar = e.tex.toLowerCase();
      li.innerHTML =
        '<button type="button" class="probador__item-cargar" data-cargar="' + e.id + '">' +
          '<span class="probador__item-num">' + (i + 1) + '</span>' +
          '<span class="probador__item-vista" aria-hidden="true"></span>' +
          '<code class="probador__item-codigo"></code>' +
        '</button>' +
        botonIcono("probador__item-borrar", "borrar", "Borrar del historial").replace('class="cmd-icono', 'data-borrar="' + e.id + '" class="cmd-icono');
      li.querySelector(".probador__item-vista").dataset.tex = e.tex;
      var cod = li.querySelector(".probador__item-codigo");
      cod.textContent = e.tex.replace(/\s+/g, " ").slice(0, 120);
      li.querySelector(".probador__item-cargar").setAttribute("aria-label", "Expresión " + (i + 1) + ": " + cod.textContent);
      listaItems.appendChild(li);
      if (observaLista) observaLista.observe(li);
      else { var v = li.querySelector(".probador__item-vista"); v.textContent = "\\[" + e.tex + "\\]"; N.dibujar([v], { sinEnriquecer: true }); }
    }
    filtrarLista();
  }

  // Si MathJax no pudo dibujarla (una expresión guardada con errores).
  function sinDibujo(v) {
    if (!v.querySelector("mjx-container")) {
      v.textContent = "No se puede dibujar: tiene un error";
      v.classList.add("is-error");
    }
  }

  // Filtra por el código: «frac» encuentra \frac; varias palabras, todas.
  function filtrarLista() {
    var q = listaBuscar.value.toLowerCase().replace(/\\/g, " ").split(/\s+/).filter(Boolean);
    var items = listaItems.querySelectorAll(".probador__item"), n = 0;
    Array.prototype.forEach.call(items, function (li) {
      var ver = q.every(function (p) { return li.dataset.buscar.indexOf(p) >= 0; });
      li.hidden = !ver;
      if (ver) n++;
    });
    listaEstado.textContent = !items.length ? "El historial está vacío."
      : q.length ? (n ? n + (n === 1 ? " expresión" : " expresiones") + " con «" + listaBuscar.value.trim() + "»." : "Ninguna expresión tiene «" + listaBuscar.value.trim() + "».")
      : items.length + (items.length === 1 ? " expresión guardada" : " expresiones guardadas") + " (máximo " + H.MAX + "), la más reciente primero.";
  }

  function cargarDeLista(id) {
    var pos = H.buscar(id);
    if (!pos) return;
    cerrarLista(true);
    reemplazar(pos.entrada.tex, id);
    texto.focus({ preventScroll: true });
    N.evento("latex_probador", { accion: "lista_cargar", total: H.lista().length });
  }

  function borrarDeLista(id) {
    var r = H.borrar(id);
    if (!r) return;
    var eraActual = id === actualId;
    if (eraActual) actualId = null;   // el editor conserva el texto, ya sin guardar
    ofrecerDeshacer({ soloEntrada: true, entrada: r.entrada, indice: r.indice, eraActual: eraActual });
    persistir();
    llenarLista();
    N.anunciar("Expresión borrada del historial.");
    N.evento("latex_probador", { accion: "borrar", total: H.lista().length });
    if (!H.lista().length) cerrarLista();
    else listaBuscar.focus();
  }

  /* ---------- Descargar (Copiar como está en js/latex/copiar-como.js) ---------- */

  function descargar() {
    var tex = actual();
    if (!tex || !compila) return;
    descargarBtn.classList.add("is-trabajando");
    F.descargarPNG(tex).then(function () {
      descargarBtn.classList.remove("is-trabajando");
      N.marcarCopiado(descargarBtn, "Descargada");
      N.evento("latex_copiar", { comando: "probador", formato: "descargar_png", origen: "probador" });
    }, function () {
      descargarBtn.classList.remove("is-trabajando");
      aviso("No se pudo generar la imagen. Inténtalo de nuevo.", "error");
    });
  }

  /* ---------- Abrir y cerrar ---------- */

  // En pantallas táctiles, «Probar» no enfoca el cuadro: abriría el teclado.
  var tactil = window.matchMedia && matchMedia("(pointer: coarse)").matches;
  var anterior = null;

  function abrir(origen, sinFoco) {
    if (!panel) construir();
    if (panel.hidden) {
      anterior = document.activeElement;
      panel.hidden = false;
      boton.hidden = true;
      boton.setAttribute("aria-expanded", "true");
      guardarLocal(CLAVE_ABIERTO, "1");
      mostrarEstado();
      if (origen) N.evento("latex_probar", { origen: origen });
    }
    espacio();
    if (!sinFoco) texto.focus({ preventScroll: true });
  }

  // Mientras está abierto, la página gana espacio abajo para que nada quede
  // escondido detrás del panel.
  // En el teléfono el probador ocupa toda la pantalla (el fondo no se
  // desplaza); en pantallas más anchas, la página gana espacio abajo.
  var enTelefono = window.matchMedia ? matchMedia("(max-width: 576px)") : { matches: false };

  function espacio() {
    var abierto = !!panel && !panel.hidden;
    var raiz = document.documentElement;
    raiz.classList.toggle("probador-pantalla", abierto && enTelefono.matches);
    raiz.classList.toggle("probador-abierto", abierto && !enTelefono.matches);
    raiz.style.setProperty("--probador-alto", abierto && !enTelefono.matches ? Math.min(panel.offsetHeight, window.innerHeight * .6) + 24 + "px" : "0px");
    ajustarAlTeclado();
  }

  // Con el teclado abierto, el espacio visible es menor que la pantalla: el
  // probador se ajusta a él para que su encabezado y lo que se escribe se
  // sigan viendo.
  function ajustarAlTeclado() {
    if (!panel) return;
    var vv = window.visualViewport;
    if (panel.hidden || !enTelefono.matches || !vv) {
      panel.style.height = "";
      panel.style.top = "";
      return;
    }
    panel.style.height = vv.height + "px";
    panel.style.top = vv.offsetTop + "px";
  }
  if (window.visualViewport) {
    visualViewport.addEventListener("resize", ajustarAlTeclado);
    visualViewport.addEventListener("scroll", ajustarAlTeclado);
  }
  if (enTelefono.addEventListener) enTelefono.addEventListener("change", espacio);

  function cerrar() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    boton.hidden = false;
    boton.setAttribute("aria-expanded", "false");
    guardarLocal(CLAVE_ABIERTO, "0");
    espacio();
    var volver = anterior && document.body.contains(anterior) && !panel.contains(anterior) ? anterior : boton;
    volver.focus({ preventScroll: true });
  }

  function alternar(origen) {
    if (panel && !panel.hidden) cerrar(); else abrir(origen);
  }

  // Reemplaza lo que hay en el editor (con «Deshacer» si no estaba guardado).
  function probar(tex, origen) {
    abrir(null, tactil);
    cerrarLista(true);
    reemplazar(tex, null);
    N.evento("latex_probar", { origen: origen || "probar" });
  }

  /* ---------- Dibujar y revisar ---------- */

  function sinDelimitadores(t) {
    t = t.trim();
    var pares = [["$$", "$$"], ["\\[", "\\]"], ["\\(", "\\)"], ["$", "$"]];
    for (var i = 0; i < pares.length; i++) {
      var a = pares[i][0], b = pares[i][1];
      if (t.length >= a.length + b.length && t.indexOf(a) === 0 && t.slice(-b.length) === b) {
        return t.slice(a.length, t.length - b.length).trim();
      }
    }
    return t;
  }

  // Niveles de llaves o \left anidados. Con ~100 fracciones anidadas el
  // navegador no puede pintar el resultado y la pestaña se cae.
  function niveles(tex) {
    var n = 0, max = 0, i = 0;
    while (i < tex.length) {
      var c = tex[i];
      if (c === "\\") {
        if (tex.indexOf("left", i + 1) === i + 1) { n++; i += 5; }
        else if (tex.indexOf("right", i + 1) === i + 1) { n--; i += 6; }
        else i += 2;
      } else {
        if (c === "{") n++;
        else if (c === "}") n--;
        i++;
      }
      if (n > max) max = n;
    }
    return max;
  }

  // Un mensaje de Euclidio: un globo del diálogo bajo el dibujo; el primero
  // empieza con su nombre («Euclidio: Tienes un error en \\alfa: …»).
  function aviso(mensaje, clase) {
    var li = document.createElement("li");
    li.className = "probador__aviso" + (clase ? " probador__aviso--" + clase : "");
    if (!avisos.firstChild) {
      var quien = document.createElement("strong");
      quien.className = "probador__quien";
      quien.textContent = "Euclidio: ";
      li.appendChild(quien);
    }
    mensaje.split(/(\\[A-Za-z]+(?:\{[^}]*\})?|\\[^A-Za-z\s])/).forEach(function (parte, i) {
      if (i % 2) { var c = document.createElement("code"); c.textContent = parte; li.appendChild(c); }
      else if (parte) li.appendChild(document.createTextNode(parte));
    });
    avisos.appendChild(li);
  }

  var dibujando = false, otraVez = false;
  // El comando a medio escribir justo antes del cursor (sin «\»), o null.
  function escribiendo() {
    if (!tecleando || document.activeElement !== texto || texto.selectionStart !== texto.selectionEnd) return null;
    var m = texto.value.slice(0, texto.selectionStart).match(/(^|[^\\])\\([A-Za-z]+)$/);
    if (!m || /^[A-Za-z]/.test(texto.value.slice(texto.selectionStart))) return null;
    return m[2];
  }

  function dibujar() {
    if (!panel) return;
    if (dibujando) { otraVez = true; return; }
    dibujando = true;
    var tex = sinDelimitadores(texto.value.slice(0, LIMITE));
    avisos.textContent = "";
    compila = false;
    var listo;
    if (!tex) {
      vista.innerHTML = vacioHTML;
      listo = Promise.resolve();
    } else if (niveles(tex) > MAX_NIVELES) {
      vista.innerHTML = vacioHTML;
      aviso("Tienes un error en las llaves: la fórmula tiene " + niveles(tex) + " niveles anidados y el máximo es " + MAX_NIVELES +
        ". Así de profunda, el navegador no puede dibujarla: revisa las llaves o divídela en partes.", "error");
      listo = Promise.resolve();
    } else {
      vista.textContent = ENTORNO.test(tex) ? tex : "\\[" + tex + "\\]";
      listo = N.dibujar([vista], { sinEnriquecer: true }).then(function () { return revisar(tex); });
    }
    listo.then(function () {
      dibujando = false;
      alDibujar();
      if (otraVez) { otraVez = false; dibujar(); }
    });
  }

  // Los errores de MathJax, dichos por Euclidio: «Tienes un error en …: …».
  var ERRORES = [
    [/^Undefined control sequence (\\\S+)/, function (m) { return "Tienes un error en " + m[1] + ": ese comando no existe."; }],
    [/^Missing argument for (\\\S+)/, function (m) { return "Tienes un error en " + m[1] + ": le falta un argumento. Revisa que tenga todas sus llaves, por ejemplo \\frac{a}{b}."; }],
    [/^Extra open brace or missing close brace/, function () { return "Tienes un error en las llaves: falta cerrar una }."; }],
    [/^Missing close brace/, function () { return "Tienes un error en las llaves: falta cerrar una }."; }],
    [/^Extra close brace or missing open brace/, function () { return "Tienes un error en las llaves: sobra una } o falta abrir una {."; }],
    [/^Missing (\\right|\\left)|^Extra (\\right|\\left)|\\left.*\\right/, function () { return "Tienes un error en \\left y \\right: cada \\left necesita su \\right (usa \\right. si no quieres dibujar nada)."; }],
    [/^Misplaced &/, function () { return "Tienes un error en el símbolo &: solo se usa dentro de entornos como aligned, cases o una matriz."; }],
    [/^Double exponent/, function () { return "Tienes un error en un exponente: hay dos seguidos. Usa llaves, por ejemplo x^{a^{b}}."; }],
    [/^Double subscripts/, function () { return "Tienes un error en un subíndice: hay dos seguidos. Usa llaves, por ejemplo x_{i_{j}}."; }],
    [/^Unknown environment '([^']+)'/, function (m) { return "Tienes un error en el entorno " + m[1] + ": ese entorno no existe."; }],
    [/^\\begin\{([^}]+)\} ended with \\end\{([^}]+)\}/, function (m) { return "Tienes un error en el entorno " + m[1] + ": se cierra con \\end{" + m[2] + "}, y los nombres deben coincidir."; }],
    [/^Missing \\end\{([^}]+)\}|^Missing \\end/, function (m) { return m[1] ? "Tienes un error en el entorno " + m[1] + ": falta \\end{" + m[1] + "}." : "Tienes un error en un entorno: falta su \\end{…}."; }],
    [/^Extra \\end/, function () { return "Tienes un error en un \\end{…}: sobra, porque no tiene su \\begin{…}."; }],
    [/^Erroneous nesting|can't be used in|not allowed in/, function () { return "Tienes un error en un entorno: no puede ir aquí. Dentro de una fórmula, usa aligned en lugar de align."; }]
  ];


  function traducir(msj) {
    for (var i = 0; i < ERRORES.length; i++) {
      var m = msj.match(ERRORES[i][0]);
      if (m) return ERRORES[i][1](m);
    }
    return "Tienes un error en la fórmula, y MathJax no pudo dibujarla: " + msj;
  }

  // Lo que se sabe de los comandos (de comandos.json), para sugerir y avisar.
  var saber = null;
  function conocimiento() {
    if (!saber) {
      saber = N.comandos().then(function (datos) {
        var conocidos = {}, porNombre = {}, paquetes = {}, sinMathJax = {};
        datos.lista.forEach(function (c) {
          var principal = (c.codigo.match(/\\([A-Za-z]+)/) || [])[1];
          (c.codigo.match(/\\[A-Za-z]+/g) || []).forEach(function (x) { conocidos[x.slice(1)] = true; });
          c.sugerencia = { codigo: principal ? "\\" + principal : c.codigo.split("\n")[0], nombre: c.nombre };
          if (principal && c.paquete) paquetes[principal] = c.paquete;
          if (principal && !c.mathjax) sinMathJax[principal] = c.paquete || "";
        });
        // Primero los nombres, después los sinónimos.
        datos.lista.forEach(function (c) {
          var k = N.normalizar(c.nombre).replace(/[^a-z0-9]/g, "");
          if (k && !porNombre[k]) porNombre[k] = c.sugerencia;
        });
        datos.lista.forEach(function (c) {
          c.alias.forEach(function (n) {
            var k = N.normalizar(n).replace(/[^a-z0-9]/g, "");
            if (k && !porNombre[k]) porNombre[k] = c.sugerencia;
          });
        });
        return { conocidos: conocidos, porNombre: porNombre, paquetes: paquetes, sinMathJax: sinMathJax };
      }).catch(function () { return { conocidos: {}, porNombre: {}, paquetes: {}, sinMathJax: {} }; });
    }
    return saber;
  }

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

  function sugerir(cmd, s) {
    var k = N.normalizar(cmd).replace(/[^a-z0-9]/g, "");
    if (s.porNombre[k]) return s.porNombre[k];
    var mejor = null, dist = 3;
    Object.keys(s.conocidos).forEach(function (c) {
      if (Math.abs(c.length - cmd.length) > 2) return;
      var dd = distancia(cmd, c);
      if (dd < dist) { dist = dd; mejor = c; }
    });
    return mejor && dist <= (cmd.length > 4 ? 2 : 1) ? { codigo: "\\" + mejor } : null;
  }

  var desconocidosEnviados = {};
  function revisar(tex) {
    return Promise.all([N.mathjax(), conocimiento()]).then(function (r) {
      var mj = r[0], s = r[1];
      var largo = texto.value.length;
      if (largo >= LIMITE) aviso("Llegaste al límite de 3 000 caracteres. Para fórmulas más largas, divídelas en varias.", "info");
      else if (largo > LIMITE - 500) aviso("Te quedan " + (LIMITE - largo) + " caracteres.", "info");
      if (!vista.querySelector("mjx-container")) {
        vista.innerHTML = '<p class="probador__vacio">No se puede dibujar: revisa el error.</p>';
        var abiertas = (tex.match(/(^|[^\\])\{/g) || []).length, cerradas = (tex.match(/(^|[^\\])\}/g) || []).length;
        aviso(abiertas > cerradas ? "Tienes un error en las llaves: falta cerrar una }." : "Tienes un error en la fórmula: MathJax no pudo dibujarla. Revisa las llaves y los delimitadores.", "error");
        return;
      }
      var mml = mj.startup.document.getMathItemsWithin(vista)
        .map(function (it) { return mj.startup.toMML(it.root); }).join("");
      var hayError = false;
      var err = mml.match(/<merror[^>]*data-mjx-error="([^"]*)"/) || mml.match(/<merror[\s\S]*?<mtext[^>]*>([^<]*)</);
      if (err) {
        hayError = true;
        aviso(traducir(err[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")), "error");
      }
      var vistos = {};
      (mml.match(/<mtext[^>]*mathcolor="red"[^>]*>\\([A-Za-z]+)</g) || []).forEach(function (m) {
        var cmd = m.match(/\\([A-Za-z]+)</)[1];
        if (vistos[cmd]) return;
        vistos[cmd] = true;
        // El comando que se está escribiendo (\fr de \frac) todavía no es un error:
        // no se avisa ni se cuenta como desconocido; las sugerencias ayudan.
        if (cmd === escribiendo()) { hayError = true; return; }
        hayError = true;
        if (cmd in s.sinMathJax) {
          aviso("Tienes un error en \\" + cmd + ": no funciona en foros con MathJax" +
            (s.sinMathJax[cmd] ? "; en un documento, carga \\usepackage{" + s.sinMathJax[cmd] + "}." : "."), "error");
          return;
        }
        var sug = sugerir(cmd, s);
        aviso("Tienes un error en \\" + cmd + ": ese comando no existe." +
          (sug ? " ¿Quisiste decir " + sug.codigo + (sug.nombre ? " (" + sug.nombre.toLowerCase() + ")" : "") + "?" : ""), "error");
        if (!desconocidosEnviados[cmd]) {
          desconocidosEnviados[cmd] = true;
          N.evento("latex_comando_desconocido", { comando: "\\" + cmd });
        }
      });
      var avisados = {};
      (tex.match(/\\[A-Za-z]+/g) || []).forEach(function (c) {
        c = c.slice(1);
        if (s.paquetes[c] && !(c in s.sinMathJax) && !avisados[s.paquetes[c]]) {
          avisados[s.paquetes[c]] = true;
          aviso("Un consejo: en un documento, \\" + c + " necesita \\usepackage{" + s.paquetes[c] + "}.", "info");
        }
      });
      compila = !hayError;
      if (!hayError) aviso("¡Se ve bien! Así aparecerá en un foro con MathJax.", "ok");
    });
  }

  /* ---------- Atajo de teclado y arranque ---------- */

  document.addEventListener("keydown", function (e) {
    // Alt + P (⌥ + P en Mac). e.code no depende de la distribución ni de la
    // letra que Opción produce en Mac (π).
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.code === "KeyP") {
      // En Mac, ⌥ + P escribe «π»: dentro de un campo de texto se respeta.
      if (esMac && esEditable(e.target)) return;
      e.preventDefault();
      alternar("atajo");
    }
  });

  function esEditable(el) {
    return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  }

  function iniciar() {
    // Las leyendas del atajo dicen la combinación de este sistema.
    Array.prototype.forEach.call(document.querySelectorAll("[data-latex-atajo]"), function (k) {
      k.textContent = esMac ? "⌥ Opción + P" : "Alt + P";
    });
    // Sin teclado ni ratón (un teléfono), el atajo no sirve: solo el botón.
    if (window.matchMedia && !matchMedia("(any-pointer: fine)").matches) {
      Array.prototype.forEach.call(document.querySelectorAll("[data-latex-con-teclado]"), function (e) { e.hidden = true; });
    }
    // Los íconos (_includes/latex/iconos.html) deben estar en la página.
    document.body.appendChild(boton);
    if (leer(CLAVE_ABIERTO, "0") === "1") {
      construir();
      panel.hidden = false;
      boton.hidden = true;
      boton.setAttribute("aria-expanded", "true");
      espacio();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();

  window.LatexProbador = {
    abrir: abrir, cerrar: cerrar, alternar: alternar, probar: probar,
    cargar: probar
  };
})();
