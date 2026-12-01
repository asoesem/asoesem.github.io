/*
 * División sintética (artículo: /articulos/fact-division-sintetica).
 *
 * Se buscan raíces entre los divisores del término independiente (teorema
 * de las raíces racionales), se comprueba P(r) = 0 (teorema del factor),
 * se divide entre x - r con la tabla de la división sintética y se repite
 * hasta llegar a un trinomio de segundo grado, que se factoriza por
 * inspección. Los polinomios se construyen a partir de sus raíces.
 */
(function (global) {
  "use strict";
  var A = global.Algebra;
  var mono = A.mono, texPoli = A.texPoli;

  function letra() { return A.elegir(["x", "x", "x", "x", "t", "y"]); }

  // Coeficientes (de mayor a menor grado) <-> polinomio.
  function poli(coefs, x) {
    var n = coefs.length - 1;
    return coefs.map(function (c, i) { return A.termino(c, x, n - i); }).filter(function (m) { return m.c !== 0; });
  }
  function multiplicar(c, d) {
    var r = new Array(c.length + d.length - 1).fill(0);
    c.forEach(function (a, i) { d.forEach(function (b, j) { r[i + j] += a * b; }); });
    return r;
  }
  function valor(coefs, r) { return coefs.reduce(function (s, c) { return s * r + c; }, 0); }

  // Tabla de la división sintética entre x - r.
  function sintetica(coefs, r) {
    var fila = [], q = [], acc = 0;
    coefs.forEach(function (c, i) { var prod = i ? acc * r : null; acc = i ? c + prod : c; fila.push(prod); q.push(acc); });
    var residuo = q.pop();
    var tex = "\\begin{array}{r|" + "r".repeat(coefs.length) + "} " +
      r + " & " + coefs.join(" & ") + " \\\\ " +
      " & " + fila.map(function (v) { return v === null ? "" : v; }).join(" & ") + " \\\\ \\hline " +
      " & " + q.join(" & ") + " & " + residuo + " \\end{array}";
    return { cociente: q, residuo: residuo, tex: tex };
  }

  function divisores(n) {
    var d = [], a = Math.abs(n);
    for (var i = 1; i <= a; i++) if (a % i === 0) d.push(i, -i);
    return d;
  }

  function bin(x, r) { return [A.termino(1, x, 1), mono(-r)]; }   // x - r

  function texP(coefs, x) { return texPoli(poli(coefs, x)); }

  // Pruebas de candidatos hasta dar con una raíz.
  function buscarRaiz(coefs, nombre, candidatos) {
    var intentos = [];
    for (var i = 0; i < candidatos.length; i++) {
      var r = candidatos[i], v = valor(coefs, r);
      intentos.push(nombre + "(" + r + ") = " + v);
      if (v === 0) return { r: r, intentos: intentos };
    }
    throw new Error("sin raíz entera");
  }

  // Factoriza un trinomio cuadrático por inspección (raíces enteras o
  // racionales p/q con el coeficiente principal), o lo declara irreducible.
  function cuadratico(q, x) {
    var a = q[0], b = q[1], c = q[2], disc = b * b - 4 * a * c;
    if (disc < 0) return { irreducible: true, factores: [poli(q, x)] };
    var s = Math.round(Math.sqrt(disc));
    if (s * s !== disc) throw new Error("irracional");
    // a x² + bx + c = (p1 x - n1)(p2 x - n2)
    var r1n = -b + s, r2n = -b - s, den = 2 * a;
    var g1 = A.mcd(r1n, den) || 1, g2 = A.mcd(r2n, den) || 1;
    var f1 = [den / g1, r1n / g1], f2 = [den / g2, r2n / g2];
    // signo: coeficiente principal positivo
    [f1, f2].forEach(function (f) { if (f[0] < 0) { f[0] = -f[0]; f[1] = -f[1]; } });
    var k = a / (f1[0] * f2[0]);
    if (k !== Math.round(k)) throw new Error("contenido");
    var fs = [[A.termino(f1[0], x, 1), mono(-f1[1])], [A.termino(f2[0], x, 1), mono(-f2[1])]].map(function (f) { return f.filter(function (m) { return m.c !== 0; }); });
    return { irreducible: false, k: k, factores: fs };
  }

  // Producto de factores; los repetidos, con exponente: (x - 3)^{2}.
  function texFactores(fs) {
    var orden = [], cuenta = {};
    fs.forEach(function (f) {
      var t = f.length > 1 ? A.paren(f) : A.texFactor(f[0]);
      if (!(t in cuenta)) { orden.push(t); cuenta[t] = 0; }
      cuenta[t]++;
    });
    return orden.map(function (t) { return cuenta[t] > 1 ? t + "^{" + cuenta[t] + "}" : t; }).join("");
  }

  // Las pruebas, de dos en dos por línea (caben en un teléfono).
  function lineas(intentos) {
    var filas = [];
    for (var i = 0; i < intentos.length; i += 2) filas.push(intentos.slice(i, i + 2).join(" \\qquad "));
    return filas.length > 1 ? "\\begin{aligned} &" + filas.join(" \\\\ &") + " \\end{aligned}" : filas[0];
  }

  function candidatosTexto(c0) {
    var d = divisores(c0).filter(function (v) { return v > 0; });
    // Una fórmula por candidato, para que la lista pueda partirse en líneas.
    return d.map(function (v) { return "\\(\\pm " + v + "\\)"; }).join(", ");
  }

  // Resuelve un polinomio mónico (o con coeficiente principal a) a partir
  // de la lista de raíces enteras a buscar, dejando un cuadrático al final.
  function resolver(coefs, x, nivel) {
    var pasos = [], factores = [], actual = coefs.slice(), n = 0;
    var c0 = actual[actual.length - 1], an = actual[0];
    pasos.push({ texto: "Por el teorema de las raíces racionales, las raíces enteras posibles son los divisores del término independiente, \\(" + c0 + "\\): " + candidatosTexto(c0) + "." +
      (an !== 1 ? " (Como el coeficiente principal es " + an + ", también podría haber raíces fraccionarias, pero empezamos por las enteras.)" : "") });
    while (actual.length > 3) {
      var cand = divisores(actual[actual.length - 1]).sort(function (p, q) { return Math.abs(p) - Math.abs(q) || q - p; });
      var nombre = n ? "Q" : "P";
      var busca = buscarRaiz(actual, nombre, cand);
      var div = sintetica(actual, busca.r);
      pasos.push({ texto: (n ? "Repetimos con el cociente \\(Q(" + x + ") = " + texP(actual, x) + "\\), cuyas raíces también lo son del polinomio original. " : "") + "Probamos los candidatos hasta encontrar uno que anule " + (n ? "el cociente" : "el polinomio") + ":", tex: lineas(busca.intentos) });
      pasos.push({ texto: "Como \\(" + nombre + "(" + busca.r + ") = 0\\), por el teorema del factor \\(" + texPoli(bin(x, busca.r)) + "\\) es un factor. Dividimos con la división sintética:", tex: div.tex });
      pasos.push({ texto: "El cociente es:", tex: A.cadena([texP(actual, x), A.paren(bin(x, busca.r)) + A.paren(poli(div.cociente, x))]) });
      factores.push(bin(x, busca.r));
      actual = div.cociente;
      n++;
    }
    var cu = cuadratico(actual, x);
    if (cu.irreducible) {
      pasos.push({ texto: "El cociente \\(" + texP(actual, x) + "\\) no se puede factorizar con números reales: su discriminante, \\(" + (actual[1] * actual[1] - 4 * actual[0] * actual[2]) + "\\), es negativo." });
      factores.push(cu.factores[0]);
    } else {
      pasos.push({ texto: "Factorizamos el trinomio que queda por inspección" + (actual[0] !== 1 ? " (con el método ac)" : "") + ":", tex: texP(actual, x) + " = " + (cu.k !== 1 ? cu.k : "") + texFactores(cu.factores) });
      if (cu.k !== 1) factores.push([mono(cu.k)]);
      factores = factores.concat(cu.factores);
    }
    pasos.push({ texto: "Por lo tanto:", tex: A.cadena([texP(coefs, x), texFactores(factores.filter(function (f) { return f.length > 1 || f[0].c !== 1; }))]) });
    return { nivel: nivel, enunciado: texP(coefs, x), original: poli(coefs, x), pasos: pasos, factores: factores };
  }

  function desdeRaices(raices, lead) {
    return raices.reduce(function (c, r) { return multiplicar(c, [1, -r]); }, lead || [1]);
  }

  // Fácil: cúbica mónica con tres raíces enteras distintas y no nulas.
  function facil() {
    var r;
    do { r = [0, 0, 0].map(function () { return A.signo() * A.aleatorio(1, 4); }); } while (new Set(r).size < 3);
    return resolver(desdeRaices(r), letra(), "Fácil");
  }

  // Medio: cúbica a la que le falta un término (x² o x), o con raíz doble.
  function medio() {
    var r, c;
    do {
      var a = A.signo() * A.aleatorio(1, 4), b = A.signo() * A.aleatorio(1, 4);
      r = Math.random() < 0.7 ? [a, b, -(a + b)] : [a, a, b];
      c = desdeRaices(r);
    } while (r.some(function (v) { return v === 0 || Math.abs(v) > 6; }) || (c[1] !== 0 && c[2] !== 0 && new Set(r).size === 3) || new Set(r).size < 2 || c[3] === 0);
    return resolver(c, letra(), "Medio");
  }

  // Avanzado: coeficiente principal 2 o 3 (una raíz fraccionaria) o un
  // factor cuadrático sin raíces reales.
  function avanzado() {
    var x = letra();
    if (Math.random() < 0.5) {
      var a = A.elegir([2, 3]), b, r1;
      do { b = A.signo() * A.aleatorio(1, 5); r1 = A.signo() * A.aleatorio(1, 4); } while (A.mcd(a, b) !== 1);
      var r2;
      do { r2 = A.signo() * A.aleatorio(1, 4); } while (r2 === r1);
      // (a x - b)(x - r1)(x - r2)
      return resolver(multiplicar([a, -b], desdeRaices([r1, r2])), x, "Avanzado");
    }
    var r = A.signo() * A.aleatorio(1, 5), k = A.aleatorio(1, 9), m = A.signo() * A.aleatorio(0, 2);
    // (x - r)(x² + 2m x + m² + k): sin raíces reales
    return resolver(multiplicar([1, -r], [1, 2 * m, m * m + k]), x, "Avanzado");
  }

  // Experto: grado 4 con cuatro raíces enteras (dos divisiones sintéticas).
  function experto() {
    var r, c;
    do {
      r = [0, 0, 0, 0].map(function () { return A.signo() * A.aleatorio(1, 3); });
      c = desdeRaices(r);
    } while (new Set(r).size < 3 || Math.abs(c[4]) > 36);
    return resolver(c, letra(), "Experto");
  }

  function seguro(fn) { return function () { for (;;) { try { return fn(); } catch (e) { /* otro intento */ } } }; }

  global.Practica.registrar({
    id: "division-sintetica",
    nombre: "División sintética",
    articulo: "/articulos/fact-division-sintetica",
    niveles: [
      { id: "facil", nombre: "Fácil: cúbica con tres raíces enteras", generar: seguro(facil) },
      { id: "medio", nombre: "Medio: términos que faltan o raíces dobles", generar: seguro(medio) },
      { id: "avanzado", nombre: "Avanzado: coeficiente principal o factor cuadrático", generar: seguro(avanzado) },
      { id: "experto", nombre: "Experto: grado 4", generar: seguro(experto) }
    ]
  });
})(typeof window !== "undefined" ? window : globalThis);
