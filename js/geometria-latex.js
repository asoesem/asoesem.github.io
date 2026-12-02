/*
 * Geometría con LaTeX (/geometria-latex/, _pages/geometria-latex.html).
 *
 * - Galería: búsqueda (título, palabras clave, descripción y comandos, sin
 *   importar tildes, en singular o plural) y botones por sección.
 * - Panel de detalles (<dialog>): el diagrama en grande, su código con
 *   resaltado, «Abrir en Overleaf», copiar, descargar el .tex, los comandos
 *   que usa (cada uno filtra la galería) y otros diagramas de su sección.
 *   #<id> abre el panel de ese diagrama.
 * - Referencia de comandos: «N ejemplos» filtra la galería por ese comando.
 * - Opciones de estilo: un clic copia la opción.
 * - Analytics: geo_ejemplo, geo_overleaf, geo_copiar, geo_descargar_tex,
 *   geo_copiar_enlace, geo_seccion, geo_busqueda, geo_sin_resultados,
 *   geo_comando, geo_opcion, geo_descarga y geo_vista (qué partes de la
 *   página llegó a ver el lector).
 */
(function () {
  "use strict";

  var galeria = document.getElementById("geo-galeria");
  if (!galeria) return;
  var buscador = document.getElementById("geo-buscar");
  var estado = document.getElementById("geo-estado");
  var vacio = document.getElementById("geo-vacio");
  var botones = Array.prototype.slice.call(document.querySelectorAll("[data-seccion].latex-ref__categoria"));
  var secciones = Array.prototype.slice.call(galeria.querySelectorAll(".geo-seccion"));
  var items = Array.prototype.slice.call(galeria.querySelectorAll(".geo-ej"));
  var descripciones = {};
  try { descripciones = JSON.parse(document.getElementById("geo-comandos-datos").textContent); } catch (e) {}

  function evento(nombre, params) {
    if (typeof window.asoesemEvento === "function") window.asoesemEvento(nombre, params);
  }

  function normalizar(s) {
    return (s || "").toString().toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/\s+/g, " ").trim();
  }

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

  var nombresSeccion = {};
  botones.forEach(function (b) { nombresSeccion[b.dataset.seccion] = b.textContent.trim(); });

  var datos = items.map(function (li) {
    return {
      li: li,
      id: li.id,
      seccion: li.dataset.seccion,
      titulo: li.querySelector(".geo-ej__titulo").textContent,
      descripcion: li.querySelector(".geo-ej__descripcion").textContent,
      codigo: li.querySelector(".geo-ej__codigo").textContent,
      imagen: li.querySelector("img").getAttribute("src"),
      archivos: li.dataset.archivos ? li.dataset.archivos.split(" ") : [],
      comandos: li.dataset.comandos ? li.dataset.comandos.split(" ") : [],
      texto: normalizar([li.querySelector(".geo-ej__titulo").textContent,
        li.dataset.palabras.replace(/\|/g, " "),
        li.querySelector(".geo-ej__descripcion").textContent].join(" "))
    };
  });
  datos.forEach(function (d) { d.formas = formasDe(d.texto); });
  var porId = {};
  datos.forEach(function (d) { porId[d.id] = d; });

  /* ---------- Filtrar la galería ---------- */

  var seccionActiva = "todas";

  function mostrar(visibles, mensaje) {
    var n = 0;
    datos.forEach(function (d) {
      var ver = visibles(d);
      d.li.hidden = !ver;
      if (ver) n++;
    });
    secciones.forEach(function (s) {
      s.hidden = !s.querySelector(".geo-ej:not([hidden])");
    });
    vacio.hidden = n > 0;
    estado.textContent = mensaje(n);
    return n;
  }

  function aplicarSeccion() {
    botones.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.seccion === seccionActiva ? "true" : "false"); });
    mostrar(function (d) { return seccionActiva === "todas" || d.seccion === seccionActiva; },
      function (n) {
        return seccionActiva === "todas" ? n + " diagramas." : nombresSeccion[seccionActiva] + ": " + n + (n === 1 ? " diagrama." : " diagramas.");
      });
  }

  function buscar(texto) {
    var original = texto.trim();
    var q = normalizar(original).replace(/^\\/, "");
    var palabras = q.split(" ").filter(Boolean);
    botones.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    // Un nombre de comando (tkzDrawCircle) busca los diagramas que lo usan.
    var comando = /^tkz[a-z]+$/.test(q) ? q : null;
    return mostrar(function (d) {
      if (comando) return d.comandos.some(function (c) { return c.toLowerCase() === comando; }) || d.comandos.some(function (c) { return c.toLowerCase().indexOf(comando) === 0; });
      return contienePalabras(palabras, d.formas);
    }, function (n) {
      return n ? n + (n === 1 ? " diagrama" : " diagramas") + " para «" + original + "»." : "Ningún diagrama para «" + original + "».";
    });
  }

  var esperaEvento = null, ultimo = "";
  buscador.addEventListener("input", function () {
    var texto = buscador.value;
    if (!texto.trim()) { seccionActiva = "todas"; aplicarSeccion(); return; }
    var n = buscar(texto);
    clearTimeout(esperaEvento);
    esperaEvento = setTimeout(function () {
      var termino = normalizar(texto);
      if (termino.length < 2 || termino === ultimo) return;
      ultimo = termino;
      evento("geo_busqueda", { termino: termino, resultados: n });
      if (!n) evento("geo_sin_resultados", { termino: termino });
    }, 1500);
  });
  buscador.addEventListener("keydown", function (e) {
    if (e.key === "Enter") e.preventDefault();
    if (e.key === "Escape" && buscador.value) { buscador.value = ""; seccionActiva = "todas"; aplicarSeccion(); }
  });

  function irASeccion(id) {
    buscador.value = "";
    seccionActiva = id;
    aplicarSeccion();
  }

  botones.forEach(function (b) {
    b.addEventListener("click", function () {
      irASeccion(b.dataset.seccion);
      evento("geo_seccion", { categoria: b.dataset.seccion });
    });
  });

  // Mostrar en la galería los diagramas que usan un comando.
  function filtrarPorComando(nombre) {
    buscador.value = nombre;
    buscar(nombre);
    document.getElementById("galeria").scrollIntoView({ block: "start" });
    evento("geo_comando", { comando: nombre });
  }

  document.addEventListener("click", function (e) {
    var ver = e.target.closest(".geo-comando__ver");
    if (ver) { filtrarPorComando(ver.dataset.comando); return; }
    var ir = e.target.closest("[data-ir-seccion]");
    if (ir) { irASeccion(ir.dataset.irSeccion); }
    var descarga = e.target.closest("[data-descarga]");
    if (descarga) evento("geo_descarga", { archivo: descarga.dataset.descarga });
  });

  /* ---------- Copiar ---------- */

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
      try { document.execCommand("copy") ? resolver() : rechazar(); } catch (err) { rechazar(err); }
      document.body.removeChild(ta);
    });
  }

  function copiarCon(boton, texto) {
    var original = boton._original || (boton._original = boton.innerHTML);
    return copiarTexto(texto).then(function () {
      boton.classList.add("is-copiado");
      boton.textContent = "Copiado";
      clearTimeout(boton._espera);
      boton._espera = setTimeout(function () {
        boton.innerHTML = original;
        boton.classList.remove("is-copiado");
      }, 1600);
    });
  }

  // Opciones de estilo: un clic copia la opción al portapapeles. La opción
  // muestra «✓ Copiado» un momento (solo una a la vez, para que no parezca
  // una selección) y el aviso se anuncia a los lectores de pantalla.
  var avisoOpcion = document.getElementById("geo-aviso");
  var opcionCopiada = null;

  Array.prototype.forEach.call(document.querySelectorAll(".geo-copiable"), function (b) {
    b.title = "Copiar «" + b.dataset.copiar + "» al portapapeles";
    b.setAttribute("aria-label", "Copiar " + b.dataset.copiar);
  });

  function etiquetaDe(b) {
    return b.querySelector("code") || b;
  }

  function restaurarOpcion(b) {
    clearTimeout(b._espera);
    if (b._etiqueta != null) etiquetaDe(b).textContent = b._etiqueta;
    b.classList.remove("is-copiado");
    if (opcionCopiada === b) opcionCopiada = null;
  }

  function copiarOpcion(b) {
    var texto = b.dataset.copiar;
    copiarTexto(texto).then(function () {
      if (opcionCopiada && opcionCopiada !== b) restaurarOpcion(opcionCopiada);
      opcionCopiada = b;
      var etiqueta = etiquetaDe(b);
      if (b._etiqueta == null) b._etiqueta = etiqueta.textContent;
      etiqueta.textContent = "✓ Copiado";
      b.classList.add("is-copiado");
      if (avisoOpcion) avisoOpcion.textContent = "Copiado al portapapeles: " + texto;
      clearTimeout(b._espera);
      b._espera = setTimeout(function () { restaurarOpcion(b); }, 1600);
    }, function () {
      if (avisoOpcion) avisoOpcion.textContent = "No se pudo copiar. Selecciona el código y cópialo a mano.";
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest(".geo-copiable");
    if (!b) return;
    copiarOpcion(b);
    evento("geo_opcion", { comando: b.dataset.copiar });
  });

  /* ---------- Resaltado del código ---------- */

  function escapar(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // Comentarios, comandos y opciones entre corchetes; suficiente para leer
  // el código de tkz-euclide sin cargar una biblioteca.
  function resaltar(codigo) {
    var re = /(%[^\n]*)|(\\[A-Za-z@]+|\\.)|(\[[^\]\n]*\])/g, html = "", i = 0, m;
    while ((m = re.exec(codigo))) {
      // Un % precedido de \ no es comentario (se captura como \%).
      html += escapar(codigo.slice(i, m.index));
      var clase = m[1] ? "tok-comentario" : m[2] ? "tok-comando" : "tok-opcion";
      html += '<span class="' + clase + '">' + escapar(m[0]) + "</span>";
      i = re.lastIndex;
    }
    return html + escapar(codigo.slice(i));
  }

  /* ---------- Panel de detalles ---------- */

  var panel = document.getElementById("geo-panel");
  var actual = null;
  var pasos = 0, porEnlace = false, ignorarHash = false;

  function absoluta(url) {
    return new URL(url, location.href).href;
  }

  function llenarPanel(d) {
    actual = d;
    document.getElementById("geo-panel-titulo").textContent = d.titulo;
    var sec = document.getElementById("geo-panel-seccion");
    sec.textContent = "";
    var a = document.createElement("a");
    a.href = "#galeria";
    a.textContent = nombresSeccion[d.seccion] || d.seccion;
    a.addEventListener("click", function (e) {
      e.preventDefault();
      cerrarPanel();
      irASeccion(d.seccion);
      document.getElementById("galeria").scrollIntoView({ block: "start" });
    });
    sec.appendChild(a);
    var img = document.getElementById("geo-panel-img");
    img.parentElement.hidden = !d.imagen;
    if (d.imagen) {
      img.src = d.imagen;
      img.alt = "Diagrama: " + d.titulo;
    }
    document.getElementById("geo-panel-descripcion").textContent = d.descripcion;
    document.getElementById("geo-panel-codigo").innerHTML = resaltar(d.codigo);
    var nota = document.getElementById("geo-panel-nota");
    nota.hidden = !d.archivos.length;
    if (d.archivos.length) {
      nota.textContent = "Este diagrama usa una imagen (" + d.archivos.map(function (f) { return f.split("/").pop(); }).join(", ") +
        "). «Abrir en Overleaf» la agrega al proyecto; si copias el código, descárgala y ponla junto al archivo .tex.";
    }

    var lista = document.getElementById("geo-panel-comandos");
    lista.textContent = "";
    d.comandos.forEach(function (c) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "geo-panel__comando";
      b.innerHTML = "<code>\\" + c + "</code>";
      b.title = "Ver los diagramas que usan \\" + c;
      b.addEventListener("click", function () { cerrarPanel(); filtrarPorComando(c); });
      li.appendChild(b);
      if (descripciones[c]) li.appendChild(document.createTextNode(" " + descripciones[c]));
      lista.appendChild(li);
    });

    var otros = datos.filter(function (o) { return o.seccion === d.seccion && o !== d; });
    var ul = document.getElementById("geo-panel-otros");
    ul.textContent = "";
    document.getElementById("geo-panel-otros-titulo").hidden = !otros.length;
    otros.slice(0, 6).forEach(function (o) {
      var li = document.createElement("li");
      li.innerHTML = '<a href="#' + o.id + '"><span class="geo-panel__mini">' + (o.imagen ? '<img src="' + o.imagen + '" alt="" loading="lazy">' : "") + "</span><span></span></a>";
      li.querySelector("span:last-child").textContent = o.titulo;
      ul.appendChild(li);
    });
  }

  function abrirPanel(d, origen) {
    llenarPanel(d);
    if (!panel.open) {
      if (typeof panel.showModal === "function") panel.showModal();
      else panel.setAttribute("open", "");
    }
    panel.scrollTop = 0;
    document.getElementById("geo-panel-titulo").focus();
    evento("geo_ejemplo", { ejemplo: d.id, origen: origen });
  }

  function cerrarPanel() {
    if (panel.open) panel.close();
  }

  panel.addEventListener("close", function () {
    var d = actual;
    actual = null;
    if (pasos > 0) {
      var n = pasos;
      pasos = 0;
      ignorarHash = true;
      history.go(-n);
    } else if (location.hash) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    var enlace = d && d.li.querySelector(".geo-ej__enlace");
    if (enlace && !d.li.hidden) enlace.focus({ preventScroll: true });
  });

  document.getElementById("geo-panel-cerrar").addEventListener("click", cerrarPanel);
  panel.addEventListener("click", function (e) {
    if (e.target === panel) cerrarPanel();
    if (e.target.closest("#geo-panel-otros a")) porEnlace = true;
  });

  // Abrir desde la galería: el enlace cambia la dirección (#id) y el panel se
  // abre en hashchange; aquí solo se cuenta la entrada del historial.
  galeria.addEventListener("click", function (e) {
    if (e.target.closest(".geo-ej__enlace")) porEnlace = true;
  });

  document.getElementById("geo-copiar").addEventListener("click", function () {
    if (!actual) return;
    copiarCon(this, actual.codigo);
    evento("geo_copiar", { ejemplo: actual.id });
  });

  document.getElementById("geo-descargar").addEventListener("click", function () {
    if (!actual) return;
    var blob = new Blob([actual.codigo], { type: "application/x-tex" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = actual.id + ".tex";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
    evento("geo_descargar_tex", { ejemplo: actual.id });
  });

  // Overleaf crea un proyecto con el código. Si el diagrama usa archivos
  // (una foto), se envían todos como URL: el .tex como data URL.
  document.getElementById("geo-overleaf").addEventListener("click", function () {
    if (!actual) return;
    var form = document.getElementById("geo-overleaf-form");
    form.textContent = "";
    function campo(nombre, valor) {
      var i = document.createElement("input");
      i.type = "hidden";
      i.name = nombre;
      i.value = valor;
      form.appendChild(i);
    }
    campo("engine", "pdflatex");
    if (actual.archivos.length) {
      var bytes = new TextEncoder().encode(actual.codigo), bin = "";
      bytes.forEach(function (x) { bin += String.fromCharCode(x); });
      var b64 = btoa(bin);
      campo("snip_uri[]", "data:application/x-tex;base64," + b64);
      campo("snip_name[]", "main.tex");
      actual.archivos.forEach(function (f) {
        campo("snip_uri[]", absoluta(f));
        campo("snip_name[]", f.split("/").pop());
      });
    } else {
      campo("encoded_snip", encodeURIComponent(actual.codigo));
      campo("snip_name", actual.titulo);
    }
    form.submit();
    evento("geo_overleaf", { ejemplo: actual.id });
  });

  document.getElementById("geo-panel-enlace").addEventListener("click", function () {
    if (!actual) return;
    copiarCon(this, location.origin + location.pathname + "#" + actual.id);
    evento("geo_copiar_enlace", { ejemplo: actual.id });
  });

  /* ---------- Direcciones: #id ---------- */

  function ejemploDelHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    return id && porId[id] ? porId[id] : null;
  }

  window.addEventListener("hashchange", function () {
    var d = ejemploDelHash();
    if (ignorarHash) {
      ignorarHash = false;
      if (d) history.replaceState(null, "", location.pathname + location.search);
      return;
    }
    if (!d) {
      porEnlace = false;
      pasos = 0;
      cerrarPanel();
      return;
    }
    var origen = panel.open ? "relacionado" : porEnlace ? "galeria" : "enlace";
    if (porEnlace) { pasos++; porEnlace = false; }
    else if (pasos > 0) pasos--;
    abrirPanel(d, origen);
  });

  /* ---------- Hasta dónde llega el lector ---------- */

  // geo_vista se envía una vez por visita cuando cada parte de la página
  // aparece en pantalla: distingue a quien solo mira la galería de quien
  // llega a la referencia de comandos, las opciones o las descargas.
  if ("IntersectionObserver" in window) {
    var vistas = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        vistas.unobserve(e.target);
        evento("geo_vista", { categoria: e.target.id });
      });
    }, { rootMargin: "0px 0px -40% 0px" });   // cuando entra en el 60 % superior de la pantalla
    ["galeria", "comandos", "opciones", "descargas"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) vistas.observe(el);
    });
  }

  var inicial = ejemploDelHash();
  if (inicial) abrirPanel(inicial, "enlace");
})();
