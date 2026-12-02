/*
 * Referencia de comandos de LaTeX (/comandos-latex/, _pages/latex.html).
 *
 * - Vistas: «Los más buscados» (al abrir la página) o una categoría.
 * - Búsqueda en todos los comandos por nombre, sinónimos, código o símbolo,
 *   sin importar tildes, mayúsculas ni plurales, con los mejores resultados
 *   primero.
 * - MathJax dibuja cada fórmula solo cuando su tarjeta se vuelve visible.
 * - Copiar: el código solo, en línea \(…\) o centrado \[…\] (la preferencia se
 *   recuerda en este navegador). Los entornos se copian siempre tal cual.
 * - Panel de detalles (<dialog>): notas, ejemplo de uso, relacionados y los
 *   tres formatos de copia. #para-todo abre el panel de ese comando, así
 *   que cada comando tiene su propia dirección.
 * - ?cat=logica abre una categoría (también acepta nombres anteriores).
 * - Probador: dibuja la fórmula que escribe el lector, traduce los errores
 *   de MathJax, sugiere el comando correcto (\alfa → \alpha) y avisa qué
 *   paquete hace falta en un documento.
 * - Analytics: latex_copiar, latex_copiar_enlace, latex_detalles,
 *   latex_categoria, latex_busqueda, latex_sin_resultados, latex_probar y
 *   latex_comando_desconocido.
 */
(function () {
  "use strict";

  var lista = document.getElementById("latex-lista");
  if (!lista) return;
  var buscador = document.getElementById("latex-buscar");
  var titulo = document.getElementById("latex-titulo");
  var estado = document.getElementById("latex-estado");
  var vacio = document.getElementById("latex-vacio");
  var botones = Array.prototype.slice.call(document.querySelectorAll(".latex-ref__categoria"));
  var tarjetas = Array.prototype.slice.call(lista.querySelectorAll(".latex-cmd"));
  var CLAVE_FORMATO = "asoesem.latex.formato";

  function evento(nombre, params) {
    if (typeof window.asoesemEvento === "function") window.asoesemEvento(nombre, params);
  }

  function normalizar(s) {
    return (s || "").toString().toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/\s+/g, " ").trim();
  }

  // Datos de búsqueda de cada tarjeta.
  var datos = tarjetas.map(function (li, orden) {
    var codigo = li.querySelector(".latex-cmd__codigo").textContent;
    return {
      li: li,
      orden: orden,
      id: li.id,
      temas: li.dataset.temas.split(" "),
      popular: li.dataset.popular ? parseInt(li.dataset.popular, 10) : 0,
      nombre: normalizar(li.querySelector(".latex-cmd__nombre").textContent),
      alias: li.dataset.alias ? li.dataset.alias.split("|").map(normalizar) : [],
      codigo: normalizar(codigo),
      // El código sin barras invertidas: «forall» encuentra \forall.
      codigoPlano: normalizar(codigo).replace(/\\/g, ""),
      simbolo: (li.dataset.simbolo || "").trim()
    };
  });

  // Singular y plural: «triángulos» encuentra «triángulo» y al revés. Cada
  // palabra se compara con sus formas sin la terminación de plural (-s,
  // -es, -ces → -z, como matrices → matriz) y por su comienzo, así también
  // sirven las palabras a medio escribir («triang»).
  function formas(palabra) {
    var f = [palabra];
    if (palabra.length > 3 && /s$/.test(palabra)) f.push(palabra.slice(0, -1));
    if (palabra.length > 4 && /[^aeiou]es$/.test(palabra)) f.push(palabra.slice(0, -2));
    if (palabra.length > 4 && /ces$/.test(palabra)) f.push(palabra.slice(0, -3) + "z");
    return f;
  }

  // Todas las formas de las palabras de un texto ya normalizado.
  function formasDe(texto) {
    var todas = [];
    texto.split(/[^a-z0-9ñ]+/).forEach(function (p) { if (p) todas.push.apply(todas, formas(p)); });
    return todas;
  }

  // ¿Aparece cada palabra buscada, en singular o plural, en el texto?
  function contienePalabras(palabras, formasTexto) {
    return palabras.length > 0 && palabras.every(function (p) {
      var buscadas = formas(p);
      return formasTexto.some(function (t) {
        return buscadas.some(function (b) { return t.indexOf(b) === 0; });
      });
    });
  }

  /* ---------- Dibujar con MathJax al volverse visible ---------- */

  var NIVEL = /^\s*\\begin\{(equation\*?|align\*?|gather\*?)\}/;
  var pendientes = [];
  var programado = false;

  // Todo lo que dibuja MathJax en la página pasa por esta cola: así el
  // probador puede apagar el enriquecimiento mientras dibuja sin afectar a
  // las tarjetas.
  var colaMJ = Promise.resolve();
  function enCola(tarea) {
    colaMJ = colaMJ.then(tarea).catch(function () {});
    return colaMJ;
  }

  function dibujarPendientes() {
    programado = false;
    var mj = window.MathJax;
    if (!mj || !mj.typesetPromise || !mj.startup || !mj.startup.promise) {
      // MathJax todavía no carga: se vuelve a intentar en un momento.
      setTimeout(programar, 200);
      return;
    }
    var lote = pendientes.splice(0);
    if (!lote.length) return;
    lote.forEach(function (el) {
      var tex = el.dataset.tex;
      el.textContent = NIVEL.test(tex) ? tex : "\\[" + tex + "\\]";
    });
    enCola(function () {
      return mj.startup.promise.then(function () { return mj.typesetPromise(lote); });
    });
  }

  function programar() {
    if (!programado) { programado = true; requestAnimationFrame(dibujarPendientes); }
  }

  var observador = "IntersectionObserver" in window ? new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return;
      var vista = e.target.querySelector(".latex-cmd__vista");
      observador.unobserve(e.target);
      if (vista && !vista.dataset.dibujada) {
        vista.dataset.dibujada = "1";
        pendientes.push(vista);
      }
    });
    if (pendientes.length) programar();
  }, { rootMargin: "300px 0px" }) : null;

  function observar(d) {
    var vista = d.li.querySelector(".latex-cmd__vista");
    if (vista.dataset.dibujada) return;
    if (observador) observador.observe(d.li);
    else { vista.dataset.dibujada = "1"; pendientes.push(vista); programar(); }
  }

  /* ---------- Vistas y búsqueda ---------- */

  var vistaActiva = "populares";

  function mostrar(seleccion) {
    // Ordena en el DOM y muestra solo la selección.
    var visibles = new Set(seleccion);
    seleccion.forEach(function (d) { lista.appendChild(d.li); });
    datos.forEach(function (d) {
      var ver = visibles.has(d);
      d.li.hidden = !ver;
      if (ver) observar(d);
    });
    vacio.hidden = seleccion.length > 0;
  }

  function nombreDe(boton) {
    return boton.textContent.trim();
  }

  function aplicarVista() {
    var boton = botones.filter(function (b) { return b.dataset.vista === vistaActiva; })[0];
    botones.forEach(function (b) { b.setAttribute("aria-pressed", b === boton ? "true" : "false"); });
    var seleccion;
    if (vistaActiva === "populares") {
      seleccion = datos.filter(function (d) { return d.popular; })
        .sort(function (a, b) { return a.popular - b.popular; });
      estado.textContent = "Los comandos que más se buscan en Google. Escribe arriba para buscar entre todos.";
    } else {
      // Primero los de esta categoría principal; después los que también le pertenecen.
      seleccion = datos.filter(function (d) { return d.temas.indexOf(vistaActiva) >= 0; })
        .sort(function (a, b) {
          var pa = a.temas[0] === vistaActiva ? 0 : 1, pb = b.temas[0] === vistaActiva ? 0 : 1;
          return pa - pb || a.orden - b.orden;
        });
      estado.textContent = boton.dataset.descripcion + " " + seleccion.length + " comandos.";
    }
    titulo.textContent = nombreDe(boton);
    mostrar(seleccion);
    // En el teléfono las categorías son una fila deslizable: que se vea la activa.
    var fila = boton.parentElement;
    if (fila.scrollWidth > fila.clientWidth) {
      fila.scrollLeft = boton.offsetLeft - fila.offsetLeft - 16;
    }
  }

  datos.forEach(function (d) { d.formas = formasDe([d.nombre].concat(d.alias).join(" ")); });

  // Puntaje de una tarjeta para el texto buscado (0 = no coincide).
  function puntaje(d, q, palabras, original) {
    if (d.simbolo && original && d.simbolo.indexOf(original) >= 0) return 100;
    if (d.nombre === q) return 95;
    if (d.alias.indexOf(q) >= 0) return 85;
    if (d.codigo === q || d.codigoPlano === q.replace(/\\/g, "")) return 80;
    if (d.nombre.indexOf(q) === 0) return 70;
    if ((" " + d.nombre).indexOf(" " + q) >= 0) return 60;
    if (d.alias.some(function (a) { return a.indexOf(q) === 0; })) return 55;
    if (d.nombre.indexOf(q) >= 0) return 45;
    if (d.alias.some(function (a) { return a.indexOf(q) >= 0; })) return 40;
    // En plural o a medio escribir: «matrices» encuentra «Matriz…».
    if (contienePalabras(palabras, d.formas)) return 35;
    if (q.length >= 2 && (d.codigo.indexOf(q) >= 0 || d.codigoPlano.indexOf(q.replace(/\\/g, "")) >= 0)) return 30;
    // Varias palabras: todas deben aparecer en alguna parte.
    if (palabras.length > 1) {
      var todo = [d.nombre, d.codigo, d.codigoPlano].concat(d.alias).join(" ");
      if (palabras.every(function (p) { return todo.indexOf(p) >= 0; })) return 20;
    }
    return 0;
  }

  function buscar(texto) {
    var original = texto.trim();
    var q = normalizar(original);
    var palabras = q.split(" ").filter(Boolean);
    var resultados = datos.map(function (d) { return { d: d, p: puntaje(d, q, palabras, original) }; })
      .filter(function (r) { return r.p > 0; })
      .sort(function (a, b) { return b.p - a.p || (a.d.popular || 999) - (b.d.popular || 999) || a.d.orden - b.d.orden; })
      .map(function (r) { return r.d; });
    botones.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    titulo.textContent = "Resultados de la búsqueda";
    estado.textContent = resultados.length
      ? resultados.length + (resultados.length === 1 ? " comando" : " comandos") + " para «" + original + "»."
      : "Ningún comando para «" + original + "».";
    mostrar(resultados);
    return resultados.length;
  }

  var esperaEvento = null, ultimoTermino = "";
  buscador.addEventListener("input", function () {
    var texto = buscador.value;
    if (!texto.trim()) { aplicarVista(); return; }
    var n = buscar(texto);
    clearTimeout(esperaEvento);
    esperaEvento = setTimeout(function () {
      var termino = normalizar(texto);
      if (termino.length < 2 || termino === ultimoTermino) return;
      ultimoTermino = termino;
      evento("latex_busqueda", { termino: termino, resultados: n });
      if (!n) evento("latex_sin_resultados", { termino: termino });
    }, 1500);
  });
  buscador.addEventListener("keydown", function (e) {
    if (e.key === "Enter") e.preventDefault();
    if (e.key === "Escape" && buscador.value) { buscador.value = ""; aplicarVista(); }
  });

  botones.forEach(function (b) {
    b.addEventListener("click", function () {
      buscador.value = "";
      vistaActiva = b.dataset.vista;
      aplicarVista();
      evento("latex_categoria", { categoria: vistaActiva });
    });
  });

  /* ---------- Copiar ---------- */

  var radios = Array.prototype.slice.call(document.querySelectorAll('input[name="latex-formato"]'));
  try {
    var guardado = localStorage.getItem(CLAVE_FORMATO);
    if (guardado === "dolar") guardado = "linea";   // antes se copiaba $…$
    radios.forEach(function (r) { if (r.value === guardado) r.checked = true; });
  } catch (e) {}
  radios.forEach(function (r) {
    r.addEventListener("change", function () {
      try { localStorage.setItem(CLAVE_FORMATO, r.value); } catch (e) {}
    });
  });

  function formatoElegido() {
    var r = radios.filter(function (x) { return x.checked; })[0];
    return r ? r.value : "codigo";
  }

  function codigoDe(li) {
    return li.querySelector(".latex-cmd__codigo").textContent;
  }

  // Los entornos (bloque) se copian siempre tal cual.
  function conFormato(li, f) {
    var codigo = codigoDe(li);
    if (li.dataset.bloque === "true") return codigo;
    // \\(…\\) y no $…$: en los foros con MathJax (Moodle) el $…$ no funciona.
    if (f === "linea") return "\\(" + codigo + "\\)";
    if (f === "display") return "\\[" + codigo + "\\]";
    return codigo;
  }

  function copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texto);
    return new Promise(function (resolver, rechazar) {
      var ta = document.createElement("textarea");
      ta.value = texto;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolver() : rechazar(); } catch (e) { rechazar(e); }
      document.body.removeChild(ta);
    });
  }

  // Copia y muestra «Copiado» en el botón durante un momento.
  function copiarCon(boton, texto, alTerminar) {
    var etiqueta = boton.querySelector(".latex-cmd__copiar-texto") || boton;
    var original = boton._original || (boton._original = etiqueta.innerHTML);
    return copiarTexto(texto).then(function () {
      etiqueta.textContent = "Copiado";
      boton.classList.add("is-copiado");
      estado.textContent = "Copiado: " + texto;
      clearTimeout(boton._espera);
      boton._espera = setTimeout(function () {
        etiqueta.innerHTML = original;
        boton.classList.remove("is-copiado");
        if (alTerminar) alTerminar();
      }, 1600);
    }, function () {
      estado.textContent = "No se pudo copiar. Selecciona el código y cópialo a mano.";
    });
  }

  function copiarTarjeta(li) {
    var f = li.dataset.bloque === "true" ? "bloque" : formatoElegido();
    li.classList.add("is-copiado");
    copiarCon(li.querySelector(".latex-cmd__copiar"), conFormato(li, f), function () {
      li.classList.remove("is-copiado");
    }).then(function () {
      evento("latex_copiar", { comando: li.id, formato: f, origen: "tarjeta" });
    });
  }

  // Un clic en cualquier parte de la tarjeta copia, salvo en el botón de
  // detalles o si el lector está seleccionando texto.
  lista.addEventListener("click", function (e) {
    var li = e.target.closest(".latex-cmd");
    if (!li) return;
    if (e.target.closest(".latex-cmd__info")) { abrirDesdeTarjeta(li); return; }
    if (!e.target.closest(".latex-cmd__copiar")) {
      var sel = window.getSelection && window.getSelection();
      if (sel && sel.toString()) return;
    }
    copiarTarjeta(li);
  });

  /* ---------- Panel de detalles ---------- */

  var panel = document.getElementById("latex-panel");
  var pTitulo = document.getElementById("latex-panel-titulo");
  var pTemas = document.getElementById("latex-panel-temas");
  var pVista = document.getElementById("latex-panel-vista");
  var pCodigo = document.getElementById("latex-panel-codigo");
  var pBotones = document.getElementById("latex-panel-botones");
  var pAvisos = document.getElementById("latex-panel-avisos");
  var pDetalles = document.getElementById("latex-panel-detalles");
  var nombresTema = {};
  botones.forEach(function (b) { nombresTema[b.dataset.vista] = b.textContent.trim(); });
  var actual = null;
  // Entradas que el panel agregó al historial (al abrirlo y al seguir
  // «Relacionados»), para que cerrar vuelva a la dirección de antes.
  var pasos = 0, porEnlace = false, ignorarHash = false;

  function llenarPanel(li) {
    actual = li;
    // Que MathJax olvide las fórmulas del comando anterior.
    if (window.MathJax && MathJax.typesetClear) MathJax.typesetClear([panel]);
    var d = datos.filter(function (x) { return x.li === li; })[0];
    pTitulo.textContent = li.querySelector(".latex-cmd__nombre").textContent;
    pTemas.textContent = "";
    d.temas.forEach(function (t, i) {
      var a = document.createElement("a");
      a.href = "?cat=" + t;
      a.textContent = nombresTema[t] || t;
      a.addEventListener("click", function (e) {
        e.preventDefault();
        cerrarPanel();
        buscador.value = "";
        vistaActiva = t;
        aplicarVista();
      });
      if (i) pTemas.appendChild(document.createTextNode(" · "));
      pTemas.appendChild(a);
    });
    pVista.removeAttribute("data-dibujada");
    pVista.dataset.tex = li.querySelector(".latex-cmd__vista").dataset.tex;
    pVista.textContent = "";
    pCodigo.textContent = codigoDe(li);
    var bloque = li.dataset.bloque === "true";
    Array.prototype.forEach.call(pBotones.querySelectorAll("button"), function (b) {
      if (b.hasAttribute("data-probar")) return;
      b.hidden = bloque ? b.dataset.formato !== "bloque" : b.dataset.formato === "bloque";
    });
    pAvisos.textContent = "";
    Array.prototype.forEach.call(li.querySelectorAll(".latex-cmd__aviso"), function (a) {
      pAvisos.appendChild(a.cloneNode(true));
    });
    pDetalles.textContent = "";
    var det = li.querySelector(".latex-cmd__detalles");
    if (det) {
      Array.prototype.forEach.call(det.children, function (n) { pDetalles.appendChild(n.cloneNode(true)); });
    }
    pendientes.push(pVista);
    Array.prototype.forEach.call(pDetalles.querySelectorAll(".latex-det__vista"), function (v) { pendientes.push(v); });
    programar();
  }

  function abrirPanel(li, origen) {
    // Que la tarjeta esté visible detrás del panel.
    if (li.hidden) {
      var d = datos.filter(function (x) { return x.li === li; })[0];
      buscador.value = "";
      vistaActiva = d.temas[0];
      aplicarVista();
    }
    llenarPanel(li);
    if (!panel.open) {
      if (typeof panel.showModal === "function") panel.showModal();
      else panel.setAttribute("open", "");
    }
    panel.scrollTop = 0;
    pTitulo.focus();
    evento("latex_detalles", { comando: li.id, origen: origen });
  }

  function abrirDesdeTarjeta(li) {
    if (location.hash !== "#" + li.id) {
      history.pushState(null, "", "#" + li.id);
      pasos++;
    }
    abrirPanel(li, "tarjeta");
  }

  function cerrarPanel() {
    if (panel.open) panel.close();
  }

  panel.addEventListener("close", function () {
    var li = actual;
    actual = null;
    if (pasos > 0) {
      var n = pasos;
      pasos = 0;
      ignorarHash = true;
      history.go(-n);
    } else if (location.hash) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    // El foco vuelve al botón de la tarjeta.
    var info = li && li.querySelector(".latex-cmd__info");
    if (info && !li.hidden) info.focus();
  });

  document.getElementById("latex-panel-cerrar").addEventListener("click", cerrarPanel);

  // Un clic en el fondo oscuro (fuera del panel) lo cierra.
  panel.addEventListener("click", function (e) {
    if (e.target === panel) cerrarPanel();
    if (e.target.closest(".latex-det__relacionados a")) porEnlace = true;
  });

  pBotones.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || !actual) return;
    if (b.hasAttribute("data-probar")) { probarComando(actual); return; }
    var f = b.dataset.formato;
    copiarCon(b, conFormato(actual, f));
    evento("latex_copiar", { comando: actual.id, formato: f, origen: "panel" });
  });

  pDetalles.addEventListener("click", function (e) {
    var pre = e.target.closest(".latex-det__codigo");
    if (!pre || !actual) return;
    var sel = window.getSelection && window.getSelection();
    if (sel && sel.toString()) return;
    copiarTexto(pre.textContent).then(function () {
      pre.classList.add("is-copiado");
      estado.textContent = "Copiado: " + pre.textContent;
      setTimeout(function () { pre.classList.remove("is-copiado"); }, 1600);
      evento("latex_copiar", { comando: actual.id, formato: "ejemplo", origen: "panel" });
    });
  });

  document.getElementById("latex-panel-enlace").addEventListener("click", function () {
    if (!actual) return;
    copiarCon(this, location.origin + location.pathname + "#" + actual.id);
    evento("latex_copiar_enlace", { comando: actual.id });
  });

  /* ---------- Probador de fórmulas ---------- */

  var pTexto = document.getElementById("latex-probador-texto");
  var pVistaP = document.getElementById("latex-probador-vista");
  var pAvisosP = document.getElementById("latex-probador-avisos");
  var modos = Array.prototype.slice.call(document.querySelectorAll('input[name="latex-probador-modo"]'));
  var CLAVE_PROBADOR = "asoesem.latex.probador";
  var vacioHTML = pVistaP.innerHTML;

  // Lo que sabemos de cada comando, a partir de las tarjetas: nombres y
  // sinónimos (para sugerir), paquete y si MathJax lo reconoce.
  var conocidos = {};       // "forall" -> true
  var porNombre = {};       // "alfa" -> {codigo, nombre}
  var paquetes = {};        // "mathscr" -> "mathrsfs"
  var sinMathJax = {};      // "coloneqq" -> "mathtools"
  datos.forEach(function (d) {
    var codigo = codigoDe(d.li);
    var nombre = d.li.querySelector(".latex-cmd__nombre").textContent;
    var principal = (codigo.match(/\\([A-Za-z]+)/) || [])[1];
    (codigo.match(/\\[A-Za-z]+/g) || []).forEach(function (c) { conocidos[c.slice(1)] = true; });
    d.sugerencia = { codigo: principal ? "\\" + principal : codigo.split("\n")[0], nombre: nombre };
    if (principal && d.li.dataset.paquete) paquetes[principal] = d.li.dataset.paquete;
    if (principal && d.li.dataset.mathjax === "no") sinMathJax[principal] = d.li.dataset.paquete || "";
  });

  // Primero los nombres y después los sinónimos, para que \\infinito sugiera
  // «Infinito» y no otro comando que lo tenga como sinónimo.
  datos.forEach(function (d) {
    var k = d.nombre.replace(/[^a-z0-9]/g, "");
    if (k && !porNombre[k]) porNombre[k] = d.sugerencia;
  });
  datos.forEach(function (d) {
    d.alias.forEach(function (n) {
      var k = n.replace(/[^a-z0-9]/g, "");
      if (k && !porNombre[k]) porNombre[k] = d.sugerencia;
    });
  });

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

  // Para un comando desconocido: por nombre o sinónimo (\alfa, \vardelta,
  // \infinito) o por parecido (\lamda, \sqr).
  function sugerir(cmd) {
    var k = normalizar(cmd).replace(/[^a-z0-9]/g, "");
    if (porNombre[k]) return porNombre[k];
    var mejor = null, dist = 3;
    Object.keys(conocidos).forEach(function (c) {
      if (Math.abs(c.length - cmd.length) > 2) return;
      var dd = distancia(cmd, c);
      if (dd < dist) { dist = dd; mejor = c; }
    });
    return mejor && dist <= (cmd.length > 4 ? 2 : 1) ? { codigo: "\\" + mejor } : null;
  }

  // Errores de MathJax, en español.
  var ERRORES = [
    [/^Undefined control sequence (\\\S+)/, function (m) { return "No existe el comando " + m[1] + "."; }],
    [/^Missing argument for (\\\S+)/, function (m) { return "Falta un argumento para " + m[1] + ": revisa que tenga todas sus llaves, por ejemplo \\frac{a}{b}."; }],
    [/^Extra open brace or missing close brace/, function () { return "Falta cerrar una llave }."; }],
    [/^Missing close brace/, function () { return "Falta cerrar una llave }."; }],
    [/^Extra close brace or missing open brace/, function () { return "Sobra una llave } o falta abrir una {."; }],
    [/^Missing (\\right|\\left)|^Extra (\\right|\\left)|\\left.*\\right/, function () { return "Cada \\left necesita su \\right (usa \\right. si no quieres dibujar nada)."; }],
    [/^Misplaced &/, function () { return "El símbolo & solo se usa dentro de entornos como aligned, cases o una matriz."; }],
    [/^Double exponent/, function () { return "Exponente doble: usa llaves, por ejemplo x^{a^{b}}."; }],
    [/^Double subscripts/, function () { return "Subíndice doble: usa llaves, por ejemplo x_{i_{j}}."; }],
    [/^Unknown environment '([^']+)'/, function (m) { return "No existe el entorno " + m[1] + "."; }],
    [/^\\begin\{([^}]+)\} ended with \\end\{([^}]+)\}/, function (m) { return "El entorno " + m[1] + " se cierra con \\end{" + m[2] + "}: los nombres deben coincidir."; }],
    [/^Missing \\end\{([^}]+)\}|^Missing \\end/, function (m) { return "Falta \\end{" + (m[1] || "…") + "}."; }],
    [/^Extra \\end/, function () { return "Sobra un \\end{…} sin su \\begin{…}."; }],
    [/^Erroneous nesting|can't be used in|not allowed in/, function () { return "Ese entorno no puede ir aquí: dentro de una fórmula usa aligned en lugar de align."; }]
  ];

  function traducir(msj) {
    for (var i = 0; i < ERRORES.length; i++) {
      var m = msj.match(ERRORES[i][0]);
      if (m) return ERRORES[i][1](m);
    }
    return "MathJax no pudo dibujar la fórmula: " + msj;
  }

  // Quita los delimitadores con que se suele pegar una fórmula.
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

  function modo() {
    var r = modos.filter(function (x) { return x.checked; })[0];
    return r ? r.value : "display";
  }

  function aviso(texto, clase) {
    var li = document.createElement("li");
    li.className = "latex-probador__aviso" + (clase ? " latex-probador__aviso--" + clase : "");
    // Los comandos (\algo) en letra de código.
    texto.split(/(\\[A-Za-z]+(?:\{[^}]*\})?|\\[^A-Za-z\s])/).forEach(function (parte, i) {
      if (i % 2) { var c = document.createElement("code"); c.textContent = parte; li.appendChild(c); }
      else if (parte) li.appendChild(document.createTextNode(parte));
    });
    pAvisosP.appendChild(li);
  }

  // Más allá de esto, MathJax tarda; ninguna fórmula de un foro se acerca.
  var LIMITE = 3000;
  // Niveles de llaves o \\left anidados. Con ~100 fracciones anidadas el
  // navegador no puede pintar el resultado y la pestaña se cae; ninguna
  // fórmula real pasa de unos 10 niveles.
  var MAX_NIVELES = 50;

  function niveles(tex) {
    var n = 0, max = 0, i = 0;
    while (i < tex.length) {
      var c = tex[i];
      if (c === "\\") {
        if (tex.indexOf("left", i + 1) === i + 1) { n++; i += 5; }
        else if (tex.indexOf("right", i + 1) === i + 1) { n--; i += 6; }
        else i += 2;                  // \\{, \\} y otros escapes no agrupan
      } else {
        if (c === "{") n++;
        else if (c === "}") n--;
        i++;
      }
      if (n > max) max = n;
    }
    return max;
  }
  var ultimoDesconocido = {};
  var dibujando = false, otraVez = false;

  // Dibuja solo la versión más reciente: si el lector sigue escribiendo
  // mientras se dibuja, al terminar se dibuja el texto actual, no cada tecla.
  function dibujarProbador() {
    try { localStorage.setItem(CLAVE_PROBADOR, pTexto.value); } catch (e) {}
    if (dibujando) { otraVez = true; return; }
    var mj = window.MathJax;
    if (!mj || !mj.typesetPromise || !mj.startup || !mj.startup.promise) {
      setTimeout(dibujarProbador, 300);
      return;
    }
    dibujando = true;
    var tex = sinDelimitadores(pTexto.value.slice(0, LIMITE));
    enCola(function () {
      return mj.startup.promise.then(function () {
        mj.typesetClear([pVistaP]);
        pAvisosP.textContent = "";
        if (!tex) { pVistaP.innerHTML = vacioHTML; return; }
        var prof = niveles(tex);
        if (prof > MAX_NIVELES) {
          pVistaP.innerHTML = vacioHTML;
          aviso("La fórmula tiene " + prof + " niveles anidados y el máximo es " + MAX_NIVELES +
            ": así de profunda, el navegador no puede dibujarla. Revisa las llaves o divídela en partes.", "error");
          return;
        }
        pVistaP.textContent = NIVEL.test(tex) ? tex
          : modo() === "inline" ? "\\(" + tex + "\\)" : "\\[" + tex + "\\]";
        // Sin el análisis para lectores de pantalla («enriquecimiento»): con
        // fórmulas grandes o muy anidadas tarda segundos y puede tumbar la
        // pestaña. Quien usa un lector de pantalla tiene el código en el cuadro.
        var doc = mj.startup.document, antes = doc.options.enableEnrichment;
        doc.options.enableEnrichment = false;
        return mj.typesetPromise([pVistaP])
          .then(function () { revisar(tex); })
          .then(function () { doc.options.enableEnrichment = antes; },
                function () { doc.options.enableEnrichment = antes; });
      });
    }).then(function () {
      dibujando = false;
      if (otraVez) { otraVez = false; dibujarProbador(); }
    });
  }

  function revisar(tex) {
    var mj = window.MathJax;
    var largo = pTexto.value.length;
    if (largo >= LIMITE) aviso("Llegaste al límite de 3 000 caracteres. Para fórmulas más largas, divídelas en varias.", "info");
    else if (largo > LIMITE - 500) aviso("Quedan " + (LIMITE - largo) + " caracteres.", "info");
    var mml = mj.startup.document.getMathItemsWithin(pVistaP)
      .map(function (it) { return mj.startup.toMML(it.root); }).join("");
    var hayError = false;
    // MathJax no encontró la fórmula: casi siempre, una llave sin cerrar que
    // se tragó el delimitador final.
    if (!pVistaP.querySelector("mjx-container")) {
      var abiertas = (tex.match(/(^|[^\\])\{/g) || []).length, cerradas = (tex.match(/(^|[^\\])\}/g) || []).length;
      aviso(abiertas > cerradas ? "Falta cerrar una llave }." : "MathJax no pudo dibujar la fórmula: revisa las llaves y los delimitadores.", "error");
      return;
    }
    // Errores de sintaxis (merror).
    var err = mml.match(/<merror[^>]*data-mjx-error="([^"]*)"/) || mml.match(/<merror[\s\S]*?<mtext[^>]*>([^<]*)</);
    if (err) {
      hayError = true;
      aviso(traducir(err[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")), "error");
    }
    // Comandos que MathJax no conoce (los dibuja en rojo).
    var vistos = {};
    (mml.match(/<mtext[^>]*mathcolor="red"[^>]*>\\([A-Za-z]+)</g) || []).forEach(function (m) {
      var cmd = m.match(/\\([A-Za-z]+)</)[1];
      if (vistos[cmd]) return;
      vistos[cmd] = true;
      hayError = true;
      if (cmd in sinMathJax) {
        aviso("\\" + cmd + " no funciona en foros con MathJax" +
          (sinMathJax[cmd] ? "; en un documento, carga \\usepackage{" + sinMathJax[cmd] + "}." : "."), "error");
        return;
      }
      var s = sugerir(cmd);
      aviso("No existe el comando \\" + cmd + "." +
        (s ? " ¿Quisiste decir " + s.codigo + (s.nombre ? " (" + s.nombre.toLowerCase() + ")" : "") + "?" : ""), "error");
      if (!ultimoDesconocido[cmd]) {
        ultimoDesconocido[cmd] = true;
        evento("latex_comando_desconocido", { comando: "\\" + cmd });
      }
    });
    // Paquetes que hacen falta en un documento.
    var avisados = {};
    (tex.match(/\\[A-Za-z]+/g) || []).forEach(function (c) {
      c = c.slice(1);
      if (paquetes[c] && !(c in sinMathJax) && !avisados[paquetes[c]]) {
        avisados[paquetes[c]] = true;
        aviso("En un documento, \\" + c + " necesita \\usepackage{" + paquetes[c] + "}.", "info");
      }
    });
    if (!hayError) aviso("Se ve bien: así aparecerá en un foro con MathJax.", "ok");
  }

  var esperaProbador = null, probado = false;
  pTexto.addEventListener("input", function () {
    clearTimeout(esperaProbador);
    esperaProbador = setTimeout(dibujarProbador, 350);
    if (!probado && pTexto.value.trim()) {
      probado = true;
      evento("latex_probar", { origen: "escribir" });
    }
  });
  modos.forEach(function (r) { r.addEventListener("change", dibujarProbador); });

  document.getElementById("latex-probador-limpiar").addEventListener("click", function () {
    pTexto.value = "";
    dibujarProbador();
    pTexto.focus();
  });

  // Copia con los delimitadores del modo elegido en el probador: en línea
  // \\(…\\), centrada \\[…\\]. Los entornos (align...) van tal cual.
  document.getElementById("latex-probador-copiar").addEventListener("click", function () {
    var tex = sinDelimitadores(pTexto.value);
    if (!tex) { pTexto.focus(); return; }
    var f = NIVEL.test(tex) ? "bloque" : modo() === "inline" ? "linea" : "display";
    var texto = f === "linea" ? "\\(" + tex + "\\)" : f === "display" ? "\\[" + tex + "\\]" : tex;
    copiarCon(this, texto);
    evento("latex_copiar", { comando: "probador", formato: f, origen: "probador" });
  });

  // «Probar en el editor», desde el panel: el ejemplo de uso o el del comando.
  function probarComando(li) {
    var uso = li.querySelector(".latex-det__codigo");
    pTexto.value = uso ? uso.textContent : li.querySelector(".latex-cmd__vista").dataset.tex;
    cerrarPanel();
    pTexto.closest(".latex-probador").scrollIntoView({ block: "start" });
    dibujarProbador();
    // Después de que el panel devuelva el foco a la tarjeta.
    setTimeout(function () { pTexto.focus(); }, 60);
    evento("latex_probar", { origen: "panel", comando: li.id });
  }

  try {
    var anterior = localStorage.getItem(CLAVE_PROBADOR);
    if (anterior) { pTexto.value = anterior.slice(0, LIMITE); dibujarProbador(); }
  } catch (e) {}

  /* ---------- Direcciones: #comando y ?cat= ---------- */

  function clave(s) { return normalizar(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  function vistaDesdeParametros() {
    var params = new URLSearchParams(location.search);
    var buscados = [];
    params.forEach(function (valor, nombre) {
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

  function tarjetaDelHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    return id ? document.getElementById(id) : null;
  }

  window.addEventListener("hashchange", function () {
    var li = tarjetaDelHash();
    if (ignorarHash) {
      // Volvimos atrás al cerrar el panel: no se reabre.
      ignorarHash = false;
      if (li) history.replaceState(null, "", location.pathname + location.search);
      return;
    }
    if (!li || !li.classList.contains("latex-cmd")) {
      // Atrás hasta la página sin comando: se cierra el panel.
      pasos = 0;
      cerrarPanel();
      return;
    }
    if (porEnlace) { pasos++; porEnlace = false; }
    else if (panel.open && pasos > 0) pasos--;
    abrirPanel(li, panel.open ? "relacionado" : "enlace");
  });

  var inicial = vistaDesdeParametros();
  if (inicial) vistaActiva = inicial;
  aplicarVista();
  var desdeEnlace = tarjetaDelHash();
  if (desdeEnlace && desdeEnlace.classList.contains("latex-cmd")) abrirPanel(desdeEnlace, "enlace");
})();
