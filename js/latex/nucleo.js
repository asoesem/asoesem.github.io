/*
 * Núcleo de los componentes de LaTeX (window.LatexNucleo): lo que comparten
 * la lista de comandos, los ejemplos y el probador.
 *
 * - normalizar(texto): minúsculas, sin tildes ni espacios de más.
 * - coincide(palabras, formas): búsqueda en singular o plural y por el
 *   comienzo de cada palabra («triángulos» encuentra «triángulo», «triang»
 *   también); formasDe(texto) prepara el texto donde se busca.
 * - copiar(texto): al portapapeles (con alternativa sin la API moderna).
 * - marcarCopiado(boton, texto): ✓ y «Copiado» (o texto) un momento en el botón.
 * - anunciar(texto): lo dice a los lectores de pantalla.
 * - evento(nombre, params): a Google Analytics, si está cargado.
 * - mathjax(): promesa con MathJax listo (lo carga si la página no lo trae).
 * - dibujar(elementos, opciones): dibuja con MathJax, en una sola cola para
 *   toda la página; { sinEnriquecer: true } apaga el análisis para lectores
 *   de pantalla (lo usa el probador: con fórmulas grandes tarda segundos).
 * - comandos(): promesa con /latex/comandos.json: { lista, porId, categorias }.
 */
(function () {
  "use strict";
  if (window.LatexNucleo) return;

  function normalizar(s) {
    return (s || "").toString().toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/\s+/g, " ").trim();
  }

  function formas(palabra) {
    var f = [palabra];
    if (palabra.length > 3 && /s$/.test(palabra)) f.push(palabra.slice(0, -1));
    if (palabra.length > 4 && /[^aeiou]es$/.test(palabra)) f.push(palabra.slice(0, -2));
    if (palabra.length > 4 && /ces$/.test(palabra)) f.push(palabra.slice(0, -3) + "z");
    return f;
  }

  function formasDe(texto) {
    var todas = [];
    normalizar(texto).split(/[^a-z0-9ñ]+/).forEach(function (p) {
      if (p) todas.push.apply(todas, formas(p));
    });
    return todas;
  }

  function coincide(palabras, formasTexto) {
    return palabras.length > 0 && palabras.every(function (p) {
      var buscadas = formas(p);
      return formasTexto.some(function (t) {
        return buscadas.some(function (b) { return t.indexOf(b) === 0; });
      });
    });
  }

  function copiar(texto) {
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

  // Confirma una acción en el botón: el ícono pasa a ✓ y la etiqueta (si
  // tiene) a «Copiado»; vuelve a su estado después de un momento. También lo
  // anuncia a los lectores de pantalla.
  function marcarCopiado(boton, texto) {
    texto = texto || "Copiado";
    var etiqueta = boton.querySelector(".etiqueta");
    var uso = boton.querySelector("use");
    // Mientras confirma, el botón no se encoge: lo que lo rodea no se mueve.
    if (!boton.classList.contains("is-copiado")) boton.style.minWidth = boton.offsetWidth + "px";
    if (!boton._estado) {
      boton._estado = {
        texto: etiqueta ? etiqueta.innerHTML : null,
        icono: uso ? uso.getAttribute("href") : null
      };
    }
    if (etiqueta) etiqueta.textContent = texto;
    else if (!uso) boton.textContent = texto;
    if (uso) uso.setAttribute("href", "#latex-icono-hecho");
    boton.classList.add("is-copiado");
    anunciar(texto + ".");
    clearTimeout(boton._espera);
    boton._espera = setTimeout(function () {
      var e = boton._estado;
      if (etiqueta) etiqueta.innerHTML = e.texto;
      else if (!uso && e.texto) boton.textContent = e.texto;
      if (uso) uso.setAttribute("href", e.icono);
      boton.classList.remove("is-copiado");
      boton.style.minWidth = "";
    }, 1600);
  }

  // Una región aria-live para avisar lo que no se ve (copiado, guardado…).
  var avisador = null;
  function anunciar(texto) {
    if (!avisador) {
      avisador = document.createElement("div");
      avisador.className = "screen-reader-text";
      avisador.setAttribute("aria-live", "polite");
      document.body.appendChild(avisador);
    }
    avisador.textContent = "";
    setTimeout(function () { avisador.textContent = texto; }, 30);
  }

  function evento(nombre, params) {
    if (typeof window.asoesemEvento === "function") window.asoesemEvento(nombre, params);
  }

  // MathJax: el de la página, o uno que se carga la primera vez que hace falta.
  var cargaMathJax = null;
  function mathjax() {
    if (window.MathJax && window.MathJax.startup && window.MathJax.startup.promise) {
      return window.MathJax.startup.promise.then(function () { return window.MathJax; });
    }
    if (!cargaMathJax) {
      cargaMathJax = new Promise(function (resolver) {
        var listo = function () { resolver(window.MathJax); };
        if (!document.querySelector('script[src*="mathjax"]')) {
          // La página no lo carga: misma configuración que el layout.
          window.MathJax = { tex: { tags: "ams" },
            options: { menuOptions: { settings: { enrich: false, speech: false, braille: false, assistiveMml: true } } },
            startup: { typeset: false, ready: function () {
            window.MathJax.startup.defaultReady();
            window.MathJax.startup.promise.then(listo);
          } } };
          var s = document.createElement("script");
          s.src = "https://cdn.jsdelivr.net/npm/mathjax@4/tex-mml-chtml.js";
          s.async = true;
          document.head.appendChild(s);
        } else {
          // Ya hay un script de MathJax cargándose: esperar a que termine.
          var intervalo = setInterval(function () {
            if (window.MathJax.startup && window.MathJax.startup.promise) {
              clearInterval(intervalo);
              window.MathJax.startup.promise.then(listo);
            }
          }, 100);
        }
      });
    }
    return cargaMathJax;
  }

  var cola = Promise.resolve();
  function dibujar(elementos, opciones) {
    opciones = opciones || {};
    var lote = Array.prototype.slice.call(elementos);
    cola = cola.then(function () {
      return mathjax().then(function (mj) {
        if (!lote.length) return;
        var doc = mj.startup.document, antes = doc.options.enableEnrichment;
        if (opciones.sinEnriquecer) doc.options.enableEnrichment = false;
        mj.typesetClear(lote);
        return mj.typesetPromise(lote).then(function () {
          doc.options.enableEnrichment = antes;
        }, function () {
          doc.options.enableEnrichment = antes;
        });
      });
    }).catch(function () {});
    return cola;
  }

  var cargaComandos = null;
  function comandos() {
    if (!cargaComandos) {
      var raiz = document.documentElement.getAttribute("data-baseurl") || "";
      cargaComandos = fetch(raiz + "/latex/comandos.json").then(function (r) { return r.json(); })
        .then(function (json) {
          var lista = json.comandos, porId = {};
          lista.forEach(function (c) {
            if (!Array.isArray(c.alias)) c.alias = [];
            porId[c.id] = c;
            c.formas = formasDe([c.nombre].concat(c.alias || []).join(" "));
          });
          return { lista: lista, porId: porId, categorias: json.categorias };
        });
    }
    return cargaComandos;
  }

  window.LatexNucleo = {
    normalizar: normalizar, formas: formas, formasDe: formasDe, coincide: coincide,
    copiar: copiar, marcarCopiado: marcarCopiado, anunciar: anunciar, evento: evento,
    mathjax: mathjax, dibujar: dibujar, comandos: comandos
  };
})();
