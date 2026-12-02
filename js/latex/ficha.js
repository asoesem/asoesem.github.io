/*
 * Ficha de un comando de LaTeX (window.LatexFicha): un panel (<dialog>) con
 * el símbolo, el código, Copiar y Probar, notas, un ejemplo de uso y los
 * comandos relacionados, que se abren en la misma ficha («Atrás» vuelve).
 * Toma los datos de /latex/comandos.json, así que muestra cualquier
 * comando, esté o no en la página, sin llevar al lector a otra.
 *
 * Se abre con cualquier elemento [data-ficha="<id>"] o con #<id> en la
 * dirección (si ningún elemento de la página tiene ese id). Mientras está
 * abierta, la dirección termina en #<id>, para compartirla.
 * Analytics: latex_detalles {comando, origen}, latex_copiar {…, origen:
 * ficha}, latex_copiar_enlace {comando}.
 */
(function () {
  "use strict";
  if (window.LatexFicha) return;
  var N = window.LatexNucleo;

  var dialogo = null, partes = {}, actual = null, pila = [], opener = null, hashPrevio = "";

  function construir() {
    dialogo = document.createElement("dialog");
    dialogo.className = "cmd-ficha";
    dialogo.setAttribute("aria-labelledby", "cmd-ficha-titulo");
    dialogo.innerHTML =
      '<div class="cmd-ficha__cabecera">' +
        '<button type="button" class="cmd-ficha__atras" hidden>' +
          '<svg class="icon" width="18" height="18" aria-hidden="true" focusable="false"><use href="#latex-icono-volver"></use></svg>' +
          '<span class="etiqueta">Atrás</span></button>' +
        '<p class="cmd-ficha__temas"></p>' +
        '<h2 class="cmd-ficha__titulo" id="cmd-ficha-titulo" tabindex="-1"></h2>' +
        '<p class="cmd-ficha__alias"></p>' +
        '<button type="button" class="cmd-ficha__cerrar">' +
          '<svg class="icon" width="22" height="22" aria-hidden="true" focusable="false"><use href="#latex-icono-cerrar"></use></svg>' +
          '<span class="screen-reader-text">Cerrar</span></button>' +
      '</div>' +
      '<div class="cmd-ficha__cuerpo">' +
        '<div class="cmd-ficha__vista" aria-hidden="true"></div>' +
        '<pre class="cmd-ficha__codigo"><code></code></pre>' +
        '<div class="cmd-ficha__botones">' + botones("comando") + '</div>' +
        '<ul class="cmd-ficha__avisos"></ul>' +
        '<p class="cmd-ficha__nota"></p>' +
        '<section class="cmd-ficha__uso" hidden>' +
          '<h3>Ejemplo de uso</h3>' +
          '<div class="cmd-ficha__vista cmd-ficha__vista--uso" aria-hidden="true"></div>' +
          '<pre class="cmd-ficha__codigo"><code></code></pre>' +
          '<div class="cmd-ficha__botones">' + botones("uso") + '</div>' +
        '</section>' +
        '<section class="cmd-ficha__relacionados" hidden>' +
          '<h3>Relacionados</h3><ul></ul>' +
        '</section>' +
        '<p class="cmd-ficha__pie"><button type="button" class="cmd-ficha__enlace"><span class="etiqueta">Copiar el enlace a este comando</span></button></p>' +
      '</div>';
    document.body.appendChild(dialogo);

    partes = {
      atras: dialogo.querySelector(".cmd-ficha__atras"),
      temas: dialogo.querySelector(".cmd-ficha__temas"),
      titulo: dialogo.querySelector(".cmd-ficha__titulo"),
      alias: dialogo.querySelector(".cmd-ficha__alias"),
      vista: dialogo.querySelector(".cmd-ficha__vista"),
      codigo: dialogo.querySelector(".cmd-ficha__codigo code"),
      avisos: dialogo.querySelector(".cmd-ficha__avisos"),
      nota: dialogo.querySelector(".cmd-ficha__nota"),
      uso: dialogo.querySelector(".cmd-ficha__uso"),
      usoVista: dialogo.querySelector(".cmd-ficha__vista--uso"),
      usoCodigo: dialogo.querySelector(".cmd-ficha__uso code"),
      rel: dialogo.querySelector(".cmd-ficha__relacionados"),
      relLista: dialogo.querySelector(".cmd-ficha__relacionados ul")
    };

    dialogo.querySelector(".cmd-ficha__cerrar").addEventListener("click", cerrar);
    partes.atras.addEventListener("click", function () {
      var id = pila.pop();
      if (id) mostrar(id);
    });
    // Un clic en el fondo (fuera del panel) lo cierra.
    dialogo.addEventListener("click", function (e) {
      if (e.target === dialogo) { cerrar(); return; }
      var r = e.target.closest("[data-ficha]");
      if (r) { e.preventDefault(); pila.push(actual.id); mostrar(r.dataset.ficha, "relacionado"); return; }
      var b = e.target.closest(".cmd-accion[data-accion]");
      if (!b || !actual) return;
      var tex = b.dataset.de === "uso" ? actual.uso : actual.codigo;
      if (b.dataset.accion === "copiar") {
        N.copiar(tex).then(function () {
          N.marcarCopiado(b);
          N.evento("latex_copiar", { comando: actual.id, formato: b.dataset.de === "uso" ? "ejemplo" : "codigo", origen: "ficha" });
        });
      } else if (b.dataset.accion === "probar" && window.LatexProbador) {
        var de = actual.id;
        cerrar(true);
        window.LatexProbador.probar(tex, "ficha");
        N.evento("latex_detalles", { comando: de, origen: "probar" });
      }
    });
    dialogo.querySelector(".cmd-ficha__enlace").addEventListener("click", function () {
      if (!actual) return;
      var b = this;
      N.copiar(location.origin + location.pathname + "#" + actual.id).then(function () {
        N.marcarCopiado(b, "✓ Enlace copiado");
        N.evento("latex_copiar_enlace", { comando: actual.id });
      });
    });
    dialogo.addEventListener("close", function () {
      actual = null;
      pila = [];
      history.replaceState(null, "", location.pathname + location.search + hashPrevio);
      if (opener && document.body.contains(opener) && !dialogo._sinFoco) opener.focus();
      dialogo._sinFoco = false;
    });
  }

  function botones(de) {
    return '<button type="button" class="cmd-accion cmd-accion--principal" data-accion="copiar" data-de="' + de + '">' +
        '<svg class="icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="#latex-icono-copiar"></use></svg><span class="etiqueta">Copiar</span></button>' +
      '<button type="button" class="cmd-accion" data-accion="probar" data-de="' + de + '">' +
        '<svg class="icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="#latex-icono-probar"></use></svg><span class="etiqueta">Probar</span></button>';
  }

  function mostrar(id, origen) {
    return N.comandos().then(function (datos) {
      var c = datos.porId[id];
      if (!c) return false;
      if (!dialogo) construir();
      actual = c;
      partes.atras.hidden = !pila.length;
      partes.temas.textContent = c.temas.map(function (t) { return datos.categorias[t] || t; }).join(" · ");
      partes.titulo.textContent = c.nombre;
      partes.alias.textContent = c.alias.length ? "También: " + c.alias.join(", ") : "";
      partes.alias.hidden = !c.alias.length;
      partes.codigo.textContent = c.codigo;

      partes.avisos.textContent = "";
      if (c.paquete) aviso("En un documento necesita ", "\\usepackage{" + c.paquete + "}", " en el preámbulo.");
      if (!c.mathjax) aviso("No funciona en los foros con MathJax, como los de Moodle.");
      partes.nota.innerHTML = c.nota;   // HTML generado por el sitio (comandos.json)
      partes.nota.hidden = !c.nota;

      partes.uso.hidden = !c.uso;
      partes.usoCodigo.textContent = c.uso;

      partes.relLista.textContent = "";
      c.relacionados.forEach(function (r) {
        var rc = datos.porId[r];
        if (!rc) return;
        var li = document.createElement("li");
        var b = document.createElement("button");
        b.type = "button";
        b.dataset.ficha = rc.id;
        var v = document.createElement("span");
        v.className = "cmd-ficha__rel-simbolo";
        v.setAttribute("aria-hidden", "true");
        v.textContent = "\\(" + rc.ejemplo + "\\)";
        b.appendChild(v);
        b.appendChild(document.createTextNode(rc.nombre));
        li.appendChild(b);
        partes.relLista.appendChild(li);
      });
      partes.rel.hidden = !partes.relLista.children.length;

      var vistas = [partes.vista];
      partes.vista.textContent = "\\[" + c.ejemplo + "\\]";
      if (c.uso) { partes.usoVista.textContent = "\\[" + c.uso + "\\]"; vistas.push(partes.usoVista); }
      vistas = vistas.concat(Array.prototype.slice.call(partes.relLista.querySelectorAll(".cmd-ficha__rel-simbolo")));
      N.dibujar(vistas);

      if (!dialogo.open) {
        if (typeof dialogo.showModal === "function") dialogo.showModal();
        else dialogo.setAttribute("open", "");
      }
      dialogo.scrollTop = 0;
      partes.titulo.focus();
      history.replaceState(null, "", location.pathname + location.search + "#" + c.id);
      N.evento("latex_detalles", { comando: c.id, origen: origen || "lista" });
      return true;
    });
  }

  function aviso(antes, codigo, despues) {
    var li = document.createElement("li");
    li.appendChild(document.createTextNode(antes));
    if (codigo) {
      var c = document.createElement("code");
      c.textContent = codigo;
      li.appendChild(c);
      li.appendChild(document.createTextNode(despues || ""));
    }
    partes.avisos.appendChild(li);
  }

  function abrir(id, origen, desde) {
    if (!dialogo || !dialogo.open) {
      opener = desde || document.activeElement;
      var h = location.hash;
      hashPrevio = h && !(dialogo && actual && h === "#" + actual.id) ? h : "";
    }
    pila = [];
    return mostrar(id, origen);
  }

  // sinFoco: al pasar al probador, el foco va allá y no al botón de la lista.
  function cerrar(sinFoco) {
    if (!dialogo || !dialogo.open) return;
    dialogo._sinFoco = sinFoco === true;
    dialogo.close();
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-ficha]");
    // Los de la ficha los atiende la ficha (el botón ya pudo reemplazarse).
    if (!b || (dialogo && e.composedPath().indexOf(dialogo) >= 0)) return;
    e.preventDefault();
    abrir(b.dataset.ficha, "lista", b);
  });

  // #<id> al cargar: abre la ficha si es un comando y no un ancla de la página.
  function desdeDireccion() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id || document.getElementById(id)) return;
    N.comandos().then(function (d) {
      if (!d.porId[id]) return;
      opener = document.querySelector('[data-ficha="' + id + '"]');
      hashPrevio = "";
      pila = [];
      mostrar(id, "enlace");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", desdeDireccion);
  else desdeDireccion();

  window.LatexFicha = { abrir: abrir, cerrar: cerrar };
})();
