/*
 * Historial del probador de LaTeX (window.LatexHistorial): las expresiones
 * que el lector guarda, en su navegador (localStorage, asoesem.latex.historial),
 * de la más antigua a la más reciente.
 *
 * Límite: 50 expresiones de hasta 3 000 caracteres (unos 300 KB en el peor
 * caso, muy por debajo de los ~5 MB que da el navegador). Al pasar de 50 se
 * borra la más antigua.
 *
 * lista(), buscar(id) → { entrada, indice }, agregar(tex) → { entrada,
 * quitadas }, actualizar(id, tex), borrar(id) → { entrada, indice },
 * restaurar(entrada, indice). Avisa los cambios hechos en otra pestaña con
 * el evento «latex:historial» en document.
 */
(function () {
  "use strict";
  if (window.LatexHistorial) return;

  var CLAVE = "asoesem.latex.historial";
  var MAX = 50, LARGO = 3000;

  function lista() {
    try {
      var a = JSON.parse(localStorage.getItem(CLAVE) || "[]");
      return Array.isArray(a) ? a.filter(function (e) { return e && typeof e.tex === "string" && e.id; }) : [];
    } catch (e) { return []; }
  }

  function escribir(a) {
    try { localStorage.setItem(CLAVE, JSON.stringify(a)); return true; } catch (e) { return false; }
  }

  function buscar(id) {
    var a = lista();
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return { entrada: a[i], indice: i };
    return null;
  }

  function agregar(tex) {
    var a = lista();
    var e = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tex: tex.slice(0, LARGO), fecha: Date.now() };
    a.push(e);
    var quitadas = 0;
    while (a.length > MAX) { a.shift(); quitadas++; }
    return escribir(a) ? { entrada: e, quitadas: quitadas } : null;
  }

  function actualizar(id, tex) {
    var a = lista();
    for (var i = 0; i < a.length; i++) {
      if (a[i].id === id) {
        a[i].tex = tex.slice(0, LARGO);
        a[i].fecha = Date.now();
        return escribir(a) ? a[i] : null;
      }
    }
    return null;
  }

  function borrar(id) {
    var a = lista();
    for (var i = 0; i < a.length; i++) {
      if (a[i].id === id) {
        var e = a.splice(i, 1)[0];
        escribir(a);
        return { entrada: e, indice: i };
      }
    }
    return null;
  }

  function restaurar(entrada, indice) {
    var a = lista();
    a.splice(Math.min(indice, a.length), 0, entrada);
    while (a.length > MAX) a.shift();
    escribir(a);
  }

  window.addEventListener("storage", function (e) {
    if (e.key === CLAVE) document.dispatchEvent(new CustomEvent("latex:historial"));
  });

  window.LatexHistorial = {
    MAX: MAX, lista: lista, buscar: buscar, agregar: agregar,
    actualizar: actualizar, borrar: borrar, restaurar: restaurar
  };
})();
