/*
 * El triángulo de Pascal (_includes/graficos/pascal.html), sin JSXGraph: el
 * deslizador elige la fila n (0 a 10), que se marca, y el panel muestra el
 * desarrollo de (a + b)ⁿ (o de (a − b)ⁿ, con la casilla) y la suma de la
 * fila. Cada número es un botón: al elegirlo se marcan los dos de arriba que
 * lo forman (regla de Pascal). Teclado: un solo número del triángulo está en
 * el orden de tabulación; las flechas se mueven por él.
 * Analytics: grafico_interaccion {grafico: pascal, accion: deslizar | elegir |
 * signo}, una vez por acción y visita.
 */
(function () {
  "use strict";
  window.AsoesemGraficos = window.AsoesemGraficos || {};
  var NOMBRE = "pascal";
  var MAX = 10;

  // Las filas 0 a MAX.
  var T = [[1]];
  for (var i = 1; i <= MAX; i++) {
    var f = [1];
    for (var j = 1; j < i; j++) f.push(T[i - 1][j - 1] + T[i - 1][j]);
    f.push(1);
    T.push(f);
  }

  window.AsoesemGraficos[NOMBRE] = function (fig) {
    var G = window.AsoesemGraficosComun;
    var tri = fig.querySelector("[data-pascal]");
    var rango = fig.querySelector('input[type="range"]');
    var resta = fig.querySelector('input[type="checkbox"]');
    var v = function (n) { return fig.querySelector('[data-valor="' + n + '"]'); };
    var n = Number(rango.value), sel = { n: 6, k: 2 };

    // Una potencia en HTML: a⁰ no se escribe, a¹ es a.
    function pot(letra, e) {
      if (e === 0) return "";
      return "<i>" + letra + "</i>" + (e > 1 ? "<sup>" + e + "</sup>" : "");
    }
    function binom(a, b) {
      return '<span class="pascal__binom" aria-hidden="true"><span>' + a + "</span><span>" + b + '</span></span><span class="screen-reader-text">' + a + " en " + b + "</span>";
    }

    function desarrollo() {
      var menos = resta.checked;
      var t = "(<i>a</i> " + (menos ? "−" : "+") + " <i>b</i>)<sup>" + n + "</sup> = ";
      T[n].forEach(function (c, k) {
        var signo = menos && k % 2 ? "−" : "+";
        var termino = pot("a", n - k) + pot("b", k);
        if (k > 0) t += " " + signo + " ";
        else if (signo === "−") t += "−";
        t += (c === 1 && termino ? "" : c) + termino;
      });
      return t;
    }

    function dibujar() {
      tri.innerHTML = "";
      for (var r = 0; r <= n; r++) {
        var fila = document.createElement("div");
        fila.className = "pascal__fila" + (r === n ? " is-elegida" : "");
        fila.setAttribute("role", "group");
        fila.setAttribute("aria-label", "Fila " + r);
        T[r].forEach(function (c, k) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "pascal__celda";
          b.textContent = c;
          b.dataset.n = r;
          b.dataset.k = k;
          b.setAttribute("aria-label", r + " en " + k + ": " + c);
          b.tabIndex = -1;
          fila.appendChild(b);
        });
        tri.appendChild(fila);
      }
      // El ancho de cada número: que la fila más larga quepa.
      var ancho = Math.max(22, Math.min(44, Math.floor(tri.clientWidth / (n + 1))));
      tri.style.setProperty("--pascal-celda", ancho + "px");
      if (sel.n > n) sel = { n: n, k: Math.min(sel.k, n) };
      marcar(false);
    }

    function celda(r, k) { return tri.querySelector('[data-n="' + r + '"][data-k="' + k + '"]'); }

    function marcar(enfocar) {
      Array.prototype.forEach.call(tri.querySelectorAll(".pascal__celda"), function (b) {
        b.classList.remove("is-elegido", "is-sumando");
        b.tabIndex = -1;
        b.removeAttribute("aria-pressed");
      });
      var e = celda(sel.n, sel.k);
      e.classList.add("is-elegido");
      e.tabIndex = 0;
      e.setAttribute("aria-pressed", "true");
      if (enfocar) e.focus();
      var c = T[sel.n][sel.k], regla;
      if (sel.k === 0 || sel.k === sel.n) {
        regla = sel.n === 0 ? "la punta del triángulo" : "es un extremo de la fila: siempre 1";
      } else {
        celda(sel.n - 1, sel.k - 1).classList.add("is-sumando");
        celda(sel.n - 1, sel.k).classList.add("is-sumando");
        regla = T[sel.n - 1][sel.k - 1] + " + " + T[sel.n - 1][sel.k];
      }
      v("elegido").innerHTML = binom(sel.n, sel.k) + " = " + c;
      v("regla").textContent = regla;
      return regla;
    }

    function mostrar() {
      v("n").textContent = n;
      v("desarrollo").innerHTML = desarrollo();
      v("suma").innerHTML = Math.pow(2, n) + " = 2<sup>" + n + "</sup>";
    }

    function anunciarFila() {
      G.anunciar(v("anuncio"), "Fila " + n + ": " + T[n].join(", ") + ". Suman " + Math.pow(2, n) + ".");
    }

    rango.addEventListener("input", function () {
      n = Number(rango.value);
      sel = { n: n, k: Math.floor(n / 2) };
      dibujar();
      mostrar();
      anunciarFila();
      G.evento(NOMBRE, "deslizar");
    });
    resta.addEventListener("change", function () {
      mostrar();
      G.anunciar(v("anuncio"), v("desarrollo").textContent);
      G.evento(NOMBRE, "signo");
    });

    function elegir(r, k, enfocar) {
      sel = { n: r, k: k };
      var regla = marcar(enfocar);
      G.anunciar(v("anuncio"), r + " en " + k + " vale " + T[r][k] + (regla.indexOf("+") > 0 ? ", que es " + regla.replace("+", "más") : "") + ".");
      G.evento(NOMBRE, "elegir");
    }
    tri.addEventListener("click", function (e) {
      var b = e.target.closest(".pascal__celda");
      if (b && b.dataset.n !== undefined) elegir(Number(b.dataset.n), Number(b.dataset.k), false);
    });
    tri.addEventListener("keydown", function (e) {
      var r = sel.n, k = sel.k;
      if (e.key === "ArrowLeft") k--;
      else if (e.key === "ArrowRight") k++;
      else if (e.key === "ArrowUp") { r--; k = Math.min(k, r); }
      else if (e.key === "ArrowDown") r++;
      else if (e.key === "Home") k = 0;
      else if (e.key === "End") k = r;
      else return;
      e.preventDefault();
      if (r < 0 || r > n || k < 0 || k > r) return;
      elegir(r, k, true);
    });
    window.addEventListener("resize", function () {
      var ancho = Math.max(22, Math.min(44, Math.floor(tri.clientWidth / (n + 1))));
      tri.style.setProperty("--pascal-celda", ancho + "px");
    });

    dibujar();
    mostrar();
    rango.disabled = false;
    resta.disabled = false;
    fig.classList.add("is-listo");
  };
})();
