/*
 * Formatos de copia de una fórmula (window.LatexFormatos), para el probador.
 *
 * - LISTA: los formatos, en el orden en que se muestran: id, nombre, nota.
 * - texto(id, tex, vista): el texto a copiar (los delimitadores; MathML sale
 *   de lo que MathJax dibujó en `vista`). SVG y PNG no son texto: svg(tex) y
 *   png(tex) devuelven promesas.
 * - svg(tex): el SVG de la fórmula, autocontenido (sin fuentes externas).
 *   Lo genera un MathJax con salida SVG en un iframe oculto, que se carga la
 *   primera vez: así no cambia el MathJax de la página.
 * - png(tex): un Blob PNG, negro sobre blanco, al doble de resolución.
 * - copiarPNG(tex), descargarPNG(tex): con alternativa si el navegador no
 *   deja copiar imágenes (se descarga).
 */
(function () {
  "use strict";
  if (window.LatexFormatos) return;
  // Entornos que ya son fórmulas centradas: no llevan delimitadores.
  var ENTORNO = /^\s*\\begin\{(equation\*?|align\*?|gather\*?|multline\*?)\}/;

  // corto: lo que dice el botón «Copiar …» cuando ese formato es el elegido.
  var LISTA = [
    { id: "codigo", nombre: "Solo el código", corto: "código", nota: "El LaTeX tal cual, sin delimitadores" },
    { id: "linea", nombre: "En línea \\(…\\)", corto: "\\(…\\)", nota: "Moodle (UNED) y documentos LaTeX" },
    { id: "dolar", nombre: "En línea $…$", corto: "$…$", nota: "Overleaf, Markdown. No funciona en Moodle" },
    { id: "display", nombre: "Centrado \\[…\\]", corto: "\\[…\\]", nota: "Moodle (UNED) y documentos LaTeX" },
    { id: "dolares", nombre: "Centrado $$…$$", corto: "$$…$$", nota: "Markdown, Obsidian. No funciona en Moodle" },
    { id: "mathml", nombre: "MathML", corto: "MathML", nota: "Word (pégalo como texto) y páginas web" },
    { id: "svg", nombre: "SVG", corto: "SVG", nota: "Imagen vectorial, como código" },
    { id: "png", nombre: "Imagen PNG", corto: "imagen", nota: "Para pegar en Word, presentaciones o un chat" }
  ];

  function texto(id, tex, vista) {
    var entorno = ENTORNO.test(tex);
    switch (id) {
      case "codigo": return tex;
      case "linea": return entorno ? tex : "\\(" + tex + "\\)";
      case "display": return entorno ? tex : "\\[" + tex + "\\]";
      case "dolar": return entorno ? tex : "$" + tex + "$";
      case "dolares": return entorno ? tex : "$$" + tex + "$$";
      case "mathml": return mathml(vista);
    }
    return "";
  }

  // MathML de la fórmula ya dibujada, sin los atributos internos de MathJax.
  function mathml(vista) {
    var mj = window.MathJax;
    if (!vista || !mj || !mj.startup || !mj.startup.document) return "";
    var items = mj.startup.document.getMathItemsWithin(vista);
    if (!items.length) return "";
    return mj.startup.toMML(items[0].root)
      .replace(/\s(data-[a-z-]+|class)="[^"]*"/g, "")
      .trim();
  }

  /* ---------- SVG (MathJax con salida SVG, en un iframe) ---------- */

  var cargaSVG = null;
  function mathjaxSVG() {
    if (!cargaSVG) {
      cargaSVG = new Promise(function (resolver, rechazar) {
        var marco = document.createElement("iframe");
        marco.hidden = true;
        marco.tabIndex = -1;
        marco.setAttribute("aria-hidden", "true");
        marco.title = "MathJax (SVG)";
        marco.srcdoc = '<!doctype html><meta charset="utf-8"><script>window.MathJax={svg:{fontCache:"none"},startup:{typeset:false}};<\/script>' +
          '<script src="https://cdn.jsdelivr.net/npm/mathjax@4/tex-svg.js"><\/script>';
        marco.addEventListener("load", function () {
          var w = marco.contentWindow, inicio = Date.now();
          (function esperar() {
            if (w.MathJax && w.MathJax.startup && w.MathJax.startup.promise) {
              w.MathJax.startup.promise.then(function () { resolver(w.MathJax); }, rechazar);
            } else if (Date.now() - inicio > 20000) {
              rechazar(new Error("MathJax no cargó"));
            } else {
              setTimeout(esperar, 50);
            }
          })();
        });
        document.body.appendChild(marco);
      });
      cargaSVG.catch(function () { cargaSVG = null; });
    }
    return cargaSVG;
  }

  function svg(tex) {
    return mathjaxSVG().then(function (mj) {
      return mj.tex2svgPromise(tex, { display: true });
    }).then(function (nodo) {
      var s = nodo.querySelector("svg");
      if (!s || nodo.querySelector('[data-mml-node="merror"]')) throw new Error("La fórmula tiene errores");
      // Negro en vez de currentColor: el SVG suelto no hereda colores.
      return s.outerHTML.replace(/currentColor/g, "#000");
    });
  }

  /* ---------- PNG ---------- */

  var PX_POR_EX = 9;   // ~ letra de 20 px
  var ESCALA = 2;      // el doble, para que se vea nítido
  var MARGEN = 12;

  function png(tex) {
    return svg(tex).then(function (s) {
      var ancho = parseFloat((s.match(/width="([\d.]+)ex"/) || [])[1]) * PX_POR_EX;
      var alto = parseFloat((s.match(/height="([\d.]+)ex"/) || [])[1]) * PX_POR_EX;
      if (!ancho || !alto) throw new Error("Sin medidas");
      s = s.replace(/width="[\d.]+ex"/, 'width="' + ancho + '"').replace(/height="[\d.]+ex"/, 'height="' + alto + '"');
      return new Promise(function (resolver, rechazar) {
        var img = new Image();
        var url = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" }));
        img.onload = function () {
          var c = document.createElement("canvas");
          c.width = Math.ceil((ancho + 2 * MARGEN) * ESCALA);
          c.height = Math.ceil((alto + 2 * MARGEN) * ESCALA);
          var g = c.getContext("2d");
          g.fillStyle = "#fff";
          g.fillRect(0, 0, c.width, c.height);
          g.drawImage(img, MARGEN * ESCALA, MARGEN * ESCALA, ancho * ESCALA, alto * ESCALA);
          URL.revokeObjectURL(url);
          c.toBlob(function (b) { b ? resolver(b) : rechazar(new Error("PNG")); }, "image/png");
        };
        img.onerror = function () { URL.revokeObjectURL(url); rechazar(new Error("SVG")); };
        img.src = url;
      });
    });
  }

  function descargar(blob, nombre) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  function descargarPNG(tex) {
    return png(tex).then(function (b) { descargar(b, "formula.png"); });
  }

  // Resuelve con "copiado" o, si el navegador no deja copiar imágenes,
  // "descargado". El ClipboardItem se crea con la promesa en el mismo clic
  // (Safari lo exige).
  function copiarPNG(tex) {
    var blob = png(tex);
    if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write && window.isSecureContext) {
      return navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
        .then(function () { return "copiado"; }, function () {
          return blob.then(function (b) { descargar(b, "formula.png"); return "descargado"; });
        });
    }
    return blob.then(function (b) { descargar(b, "formula.png"); return "descargado"; });
  }

  window.LatexFormatos = {
    LISTA: LISTA, ENTORNO: ENTORNO, texto: texto, svg: svg, png: png,
    copiarPNG: copiarPNG, descargarPNG: descargarPNG
  };
})();
