/*
 * Interfaz de la práctica de factorización: una pestaña por método
 * (Practica.metodos, que registra cada archivo de js/), un selector de
 * nivel, el ejercicio y su solución paso a paso.
 *
 * La pestaña activa se refleja en la dirección (#factor-comun,
 * #inspeccion, ...), así que los artículos pueden enlazar directamente a la
 * práctica de su método.
 */
(function () {
  "use strict";

  var metodos = window.Practica.metodos;
  var $ = function (id) { return document.getElementById(id); };
  var metodo = null, actual = null;

  function dibujar(el, tex, display) {
    if (window.katex) window.katex.render(tex, el, { displayMode: !!display, throwOnError: false });
    else el.textContent = tex;
  }

  // Texto con fórmulas en línea \( ... \).
  function dibujarTexto(el, texto) {
    el.textContent = "";
    texto.split(/(\\\(.*?\\\))/).forEach(function (parte) {
      if (/^\\\(/.test(parte)) {
        var span = document.createElement("span");
        dibujar(span, parte.slice(2, -2), false);
        el.appendChild(span);
      } else if (parte) {
        el.appendChild(document.createTextNode(parte));
      }
    });
  }

  function mostrarSolucion(visible) {
    $("solucion").hidden = !visible;
    var boton = $("ver-solucion");
    boton.setAttribute("aria-expanded", visible ? "true" : "false");
    boton.textContent = visible ? "Ocultar la solución" : "Ver la solución paso a paso";
  }

  function generar() {
    var id = $("nivel").value;
    var nivel = metodo.niveles.filter(function (n) { return n.id === id; })[0] ||
      metodo.niveles[Math.floor(Math.random() * metodo.niveles.length)];
    return nivel.generar();
  }

  function nuevo() {
    actual = generar();
    $("nivel-actual").textContent = actual.nivel;
    $("instruccion").textContent = actual.instruccion || "Factoriza completamente";
    dibujar($("ejercicio"), actual.enunciado, true);
    var lista = $("pasos");
    lista.textContent = "";
    actual.pasos.forEach(function (paso) {
      var li = document.createElement("li");
      var p = document.createElement("p");
      dibujarTexto(p, paso.texto);
      li.appendChild(p);
      if (paso.tex) {
        var div = document.createElement("div");
        div.className = "paso-formula";
        dibujar(div, paso.tex, true);
        li.appendChild(div);
      }
      lista.appendChild(li);
    });
    mostrarSolucion(false);
  }

  function seleccionar(id, enfocar) {
    metodo = metodos.filter(function (m) { return m.id === id; })[0] || metodos[0];
    document.querySelectorAll("[role=tab]").forEach(function (tab) {
      var activa = tab.dataset.metodo === metodo.id;
      tab.setAttribute("aria-selected", activa ? "true" : "false");
      tab.tabIndex = activa ? 0 : -1;
      if (activa && enfocar) tab.focus();
    });
    $("panel").setAttribute("aria-labelledby", "tab-" + metodo.id);
    var select = $("nivel");
    select.textContent = "";
    [{ id: "cualquiera", nombre: "Cualquiera" }].concat(metodo.niveles).forEach(function (n) {
      var opt = document.createElement("option");
      opt.value = n.id;
      opt.textContent = n.nombre;
      select.appendChild(opt);
    });
    var enlace = $("articulo");
    enlace.href = metodo.articulo;
    enlace.textContent = metodo.nombre.toLowerCase();
    if (location.hash !== "#" + metodo.id && history.replaceState) history.replaceState(null, "", "#" + metodo.id);
    nuevo();
  }

  function crearPestanas() {
    var lista = $("metodos");
    metodos.forEach(function (m) {
      var tab = document.createElement("button");
      tab.type = "button";
      tab.id = "tab-" + m.id;
      tab.className = "pestana";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "panel");
      tab.dataset.metodo = m.id;
      tab.textContent = m.nombre;
      tab.addEventListener("click", function () { seleccionar(m.id); });
      lista.appendChild(tab);
    });
    // Teclado: flechas, Inicio y Fin recorren las pestañas.
    lista.addEventListener("keydown", function (e) {
      var i = metodos.indexOf(metodo), n = metodos.length, destino = null;
      if (e.key === "ArrowRight") destino = (i + 1) % n;
      else if (e.key === "ArrowLeft") destino = (i - 1 + n) % n;
      else if (e.key === "Home") destino = 0;
      else if (e.key === "End") destino = n - 1;
      if (destino === null) return;
      e.preventDefault();
      seleccionar(metodos[destino].id, true);
    });
    // Con un solo método no hacen falta pestañas.
    lista.hidden = metodos.length < 2;
  }

  function iniciar() {
    crearPestanas();
    $("nuevo").addEventListener("click", function () { nuevo(); $("ejercicio").focus(); });
    $("nivel").addEventListener("change", nuevo);
    $("ver-solucion").addEventListener("click", function () { mostrarSolucion($("solucion").hidden); });
    window.addEventListener("hashchange", function () {
      var id = location.hash.slice(1);
      if (!metodo || id !== metodo.id) seleccionar(id);
    });
    seleccionar(location.hash.slice(1));
  }

  if (window.katex) iniciar();
  else window.addEventListener("load", iniciar);
})();
