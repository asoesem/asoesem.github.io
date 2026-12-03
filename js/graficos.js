/*
 * Gráficos interactivos ([data-grafico="<nombre>"]): carga JSXGraph (salvo
 * con data-sin-jsxgraph) y el
 * script del gráfico (js/graficos/<nombre>.js) solo cuando el gráfico está
 * por entrar en pantalla, para que quien no llega hasta él no los descargue.
 * Cada script se registra en window.AsoesemGraficos[<nombre>] = function (figura).
 * Lo carga el include de cada gráfico (_includes/graficos/), aunque haya varios.
 */
(function () {
  "use strict";
  var JSXGRAPH = "https://cdnjs.cloudflare.com/ajax/libs/jsxgraph/1.12.2/jsxgraphcore.js";
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/graficos\.js.*$/, "graficos/");
  // Cada include de un gráfico trae este script: solo corre una vez.
  if (window.AsoesemGraficosCargador) return;
  window.AsoesemGraficosCargador = true;
  var figuras = document.querySelectorAll("[data-grafico]");
  if (!figuras.length) return;
  window.AsoesemGraficos = window.AsoesemGraficos || {};

  var cargados = {};
  function cargar(src) {
    if (!cargados[src]) {
      cargados[src] = new Promise(function (listo, error) {
        var s = document.createElement("script");
        s.src = src;
        s.onload = listo;
        s.onerror = error;
        document.head.appendChild(s);
      });
    }
    return cargados[src];
  }

  function iniciar(figura) {
    var nombre = figura.getAttribute("data-grafico");
    // Un gráfico hecho con HTML (data-sin-jsxgraph, como el triángulo de
    // Pascal) no descarga JSXGraph.
    var sinJsx = figura.hasAttribute("data-sin-jsxgraph");
    // comun.js: lo que comparten los gráficos con panel (js/graficos/comun.js).
    var scripts = [cargar(BASE + "comun.js"), cargar(BASE + nombre + ".js")];
    if (!sinJsx) scripts.unshift(cargar(JSXGRAPH));
    Promise.all(scripts).then(function () {
      var f = window.AsoesemGraficos[nombre];
      if (f && (sinJsx || window.JXG)) f(figura);
    }, function () {
      // Sin conexión con el CDN: queda el dibujo fijo.
      figura.classList.add("is-sin-grafico");
    });
  }

  if (!("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(figuras, iniciar);
    return;
  }
  var obs = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return;
      obs.unobserve(e.target);
      iniciar(e.target);
    });
  }, { rootMargin: "400px 0px" });
  Array.prototype.forEach.call(figuras, function (f) { obs.observe(f); });
})();
