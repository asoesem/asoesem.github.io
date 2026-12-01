/*
 * Cambio de variable (artículo: /articulos/fact-cambio-de-variable).
 *
 * Se sustituye por u la expresión que se repite (x², x⁴, un binomio o un
 * trinomio), se factoriza el trinomio en u, se regresa a la variable
 * original y se sigue factorizando (diferencia de cuadrados o inspección).
 * Los ejercicios se construyen a partir de los factores, así que la
 * factorización completa es conocida.
 */
(function (global) {
  "use strict";
  var A = global.Algebra;
  var mono = A.mono, texPoli = A.texPoli;

  function letra() { return A.elegir(["x", "x", "x", "x", "m", "t", "y"]); }
  function mas(n) { return (n < 0 ? " - " : " + ") + Math.abs(n); }

  // Producto en LaTeX: los factores monomios primero y sin paréntesis.
  function texProducto(fs) {
    var monos = fs.filter(function (f) { return f.length === 1; }), resto = fs.filter(function (f) { return f.length > 1; });
    return monos.map(function (f) { return A.texFactor(f[0]) || "1"; }).join("") + resto.map(A.paren).join("");
  }

  // Binomio px + k (sin el término si k = 0).
  function lineal(p, x, k) { return k ? [A.termino(p, x, 1), mono(k)] : [A.termino(p, x, 1)]; }

  // Trinomio en u: u² + bu + c, o au² + bu + c.
  function trinomioU(a, b, c) { return texPoli([A.termino(a, "u", 2), A.termino(b, "u", 1), mono(c)].filter(function (m) { return m.c !== 0; })); }

  // u² + Bu + C = (u - r)(u - s), con su explicación por inspección.
  function pasoInspeccion(r, s) {
    var B = -(r + s), C = r * s;
    return { texto: "Factorizamos el trinomio en \\(u\\) por inspección: buscamos dos números cuyo producto sea \\(" + C + "\\) y cuya suma sea \\(" + B + "\\). Son \\(" + (-r) + "\\) y \\(" + (-s) + "\\):",
      tex: trinomioU(1, B, C) + " = (" + texPoli([A.termino(1, "u", 1), mono(-r)]) + ")(" + texPoli([A.termino(1, "u", 1), mono(-s)]) + ")" };
  }

  // x^{2e} - m² = (x^e - m)(x^e + m); con e = 1, factores lineales.
  function difCuadrados(x, m) { return [lineal(1, x, -m), lineal(1, x, m)]; }

  function ejercicio(nivel, enunciado, original, pasos, factores, libre) {
    return { nivel: nivel, enunciado: enunciado, original: A.ordenar(A.reducir(original), "x"), pasos: pasos, factores: factores, enunciadoLibre: !!libre };
  }

  // Fácil: x⁴ - (p² + q²)x² + p²q² = (x - p)(x + p)(x - q)(x + q).
  function facil() {
    var x = letra(), p, q;
    do { p = A.aleatorio(1, 5); q = A.aleatorio(1, 5); } while (p >= q);
    var r = p * p, s = q * q;
    var original = [A.termino(1, x, 4), A.termino(-(r + s), x, 2), mono(r * s)];
    var x2 = x + "^{2}";
    var f = difCuadrados(x, p).concat(difCuadrados(x, q));
    var pasos = [
      { texto: "El exponente de \\(" + x + "^{4}\\) es el doble del de \\(" + x2 + "\\). Si llamamos \\(u = " + x2 + "\\), entonces \\(" + x + "^{4} = u^{2}\\):", tex: A.cadena([texPoli(original), trinomioU(1, -(r + s), r * s)]) },
      pasoInspeccion(r, s),
      { texto: "Regresamos a la variable original, sustituyendo \\(u\\) por \\(" + x2 + "\\):", tex: "(" + x2 + mas(-r) + ")(" + x2 + mas(-s) + ")" },
      { texto: "Cada factor es una diferencia de cuadrados, \\(A^{2} - B^{2} = (A + B)(A - B)\\):", tex: A.cadena(["(" + x2 + " - " + p + "^{2})(" + x2 + " - " + q + "^{2})", texProducto(f)]) }
    ];
    return ejercicio("Fácil", texPoli(original), original, pasos, f);
  }

  // Medio: (px + h)² + B(px + h) + C con u = px + h.
  function medio() {
    var x = letra(), P, h, r, s, k1, k2;
    do {
      P = A.elegir([1, 1, 2]); h = A.signo() * A.aleatorio(1, 5);
      r = A.signo() * A.aleatorio(1, 6); s = A.signo() * A.aleatorio(1, 6);
      k1 = h - r; k2 = h - s;
    } while (r >= s || (k1 && A.mcd(P, k1) !== 1) || (k2 && A.mcd(P, k2) !== 1) || r + s === 0);
    var inner = lineal(P, x, h), ti = texPoli(inner), B = -(r + s), C = r * s;
    var enunciado = "(" + ti + ")^{2}" + (B < 0 ? " - " : " + ") + (Math.abs(B) === 1 ? "" : Math.abs(B)) + "(" + ti + ")" + mas(C);
    var original = A.producto(inner, inner).concat(inner.map(function (m) { return A.multiplicar(mono(B), m); })).concat([mono(C)]);
    var f = [lineal(P, x, k1), lineal(P, x, k2)];
    var pasos = [
      { texto: "La expresión \\(" + ti + "\\) se repite. Llamamos \\(u = " + ti + "\\):", tex: A.cadena([enunciado, trinomioU(1, B, C)]) },
      pasoInspeccion(r, s),
      { texto: "Regresamos, sustituyendo \\(u\\) por \\(" + ti + "\\), y simplificamos cada paréntesis:", tex: A.cadena(["(" + ti + mas(-r) + ")(" + ti + mas(-s) + ")", texProducto(f)]) }
    ];
    return ejercicio("Medio", enunciado, original, pasos, f, true);
  }

  // Avanzado (1): (x² + p²)(x² - q²); la suma de cuadrados no se factoriza.
  function conSuma(x) {
    var p, q;
    do { p = A.aleatorio(1, 4); q = A.aleatorio(1, 5); } while (p === q);
    var r = -p * p, s = q * q;
    var original = [A.termino(1, x, 4), A.termino(-(r + s), x, 2), mono(r * s)];
    var x2 = x + "^{2}", suma = [A.termino(1, x, 2), mono(p * p)];
    var f = [suma].concat(difCuadrados(x, q));
    var pasos = [
      { texto: "Llamamos \\(u = " + x2 + "\\), así que \\(" + x + "^{4} = u^{2}\\):", tex: A.cadena([texPoli(original), trinomioU(1, -(r + s), r * s)]) },
      pasoInspeccion(r, s),
      { texto: "Regresamos, sustituyendo \\(u\\) por \\(" + x2 + "\\):", tex: "(" + x2 + mas(-r) + ")(" + x2 + mas(-s) + ")" },
      { texto: "El segundo factor es una diferencia de cuadrados; el primero, \\(" + texPoli(suma) + "\\), es una suma de cuadrados y no se puede factorizar con números reales:", tex: texProducto(f) }
    ];
    return ejercicio("Avanzado", texPoli(original), original, pasos, f);
  }

  // Avanzado (2): (a x² - p²)(x² - q²) con a = 4 o 9 (método ac en u).
  function conCoeficiente(x) {
    var m = A.elegir([2, 3]), a = m * m, p, q;
    do { p = A.aleatorio(1, 5); q = A.aleatorio(1, 5); } while (A.mcd(m, p) !== 1 || a * q * q === p * p);
    var B = -(a * q * q + p * p), C = p * p * q * q;
    var original = [A.termino(a, x, 4), A.termino(B, x, 2), mono(C)];
    var x2 = x + "^{2}";
    var u = A.termino(1, "u", 1);
    var bin = texPoli([u, mono(-q * q)]);
    var agrupado = A.texFactor(A.termino(a, "u", 1)) + "(" + bin + ") - " + A.texFactor(mono(p * p)) + "(" + bin + ")";
    var f = difCuadrados(x, q).concat([lineal(m, x, -p), lineal(m, x, p)]);
    var pasos = [
      { texto: "Llamamos \\(u = " + x2 + "\\), así que \\(" + x + "^{4} = u^{2}\\):", tex: A.cadena([texPoli(original), trinomioU(a, B, C)]) },
      { texto: "El coeficiente principal no es 1: usamos el método ac. \\(a \\cdot c = " + a + " \\cdot " + C + " = " + a * C + "\\), y los números con ese producto y suma \\(" + B + "\\) son \\(" + (-a * q * q) + "\\) y \\(" + (-p * p) + "\\). Reescribimos el término central y agrupamos:",
        tex: A.cadena([trinomioU(a, B, C), texPoli([A.termino(a, "u", 2), A.termino(-a * q * q, "u", 1), A.termino(-p * p, "u", 1), mono(C)]), agrupado, "(" + bin + ")(" + texPoli([A.termino(a, "u", 1), mono(-p * p)]) + ")"]) },
      { texto: "Regresamos, sustituyendo \\(u\\) por \\(" + x2 + "\\):", tex: "(" + x2 + mas(-q * q) + ")(" + a + x2 + mas(-p * p) + ")" },
      { texto: "Los dos factores son diferencias de cuadrados: \\(" + a + x2 + " - " + p * p + " = (" + m + x + ")^{2} - " + p + "^{2}\\).", tex: texProducto(f) }
    ];
    return ejercicio("Avanzado", texPoli(original), original, pasos, f);
  }

  function avanzado() { var x = letra(); return Math.random() < 0.5 ? conSuma(x) : conCoeficiente(x); }

  // Experto (1): (x² + bx)² + B(x² + bx) + C; cada factor se factoriza por inspección.
  function trinomioRepetido() {
    var x = letra(), b, m, n, m2, n2;
    do {
      b = A.signo() * A.aleatorio(1, 4);
      m = A.signo() * A.aleatorio(1, 6); n = b - m;
      m2 = A.signo() * A.aleatorio(1, 6); n2 = b - m2;
    } while (!n || !n2 || m === n || m2 === n2 || m * n === m2 * n2 || m * n >= m2 * n2 || [m, n].indexOf(m2) >= 0);
    var inner = [A.termino(1, x, 2), A.termino(b, x, 1)], ti = texPoli(inner);
    var r = -m * n, s = -m2 * n2, B = -(r + s), C = r * s;
    var enunciado = "(" + ti + ")^{2}" + (B < 0 ? " - " : " + ") + (Math.abs(B) === 1 ? "" : Math.abs(B)) + "(" + ti + ")" + mas(C);
    var original = A.producto(inner, inner).concat(inner.map(function (t) { return A.multiplicar(mono(B), t); })).concat([mono(C)]);
    var t1 = inner.concat([mono(m * n)]), t2 = inner.concat([mono(m2 * n2)]);
    var orden = function (a, c) { return a - c; };
    var p1 = [m, n].sort(orden), p2 = [m2, n2].sort(orden);
    var f = [lineal(1, x, p1[0]), lineal(1, x, p1[1]), lineal(1, x, p2[0]), lineal(1, x, p2[1])];
    var pasos = [
      { texto: "La expresión \\(" + ti + "\\) se repite. Llamamos \\(u = " + ti + "\\):", tex: A.cadena([enunciado, trinomioU(1, B, C)]) },
      pasoInspeccion(r, s),
      { texto: "Regresamos, sustituyendo \\(u\\) por \\(" + ti + "\\):", tex: A.paren(t1) + A.paren(t2) },
      { texto: "Cada factor es un trinomio que se factoriza por inspección: \\(" + texPoli(t1) + " = " + texProducto(f.slice(0, 2)) + "\\) y \\(" + texPoli(t2) + " = " + texProducto(f.slice(2)) + "\\). Por lo tanto:", tex: texProducto(f) }
    ];
    return ejercicio("Experto", enunciado, original, pasos, f, true);
  }

  // Experto (2): x⁸ - (p⁴ + q⁴)x⁴ + p⁴q⁴, con u = x⁴.
  function grado8() {
    var x = letra(), p, q;
    do { p = A.aleatorio(1, 3); q = A.aleatorio(1, 3); } while (p >= q);
    var r = Math.pow(p, 4), s = Math.pow(q, 4);
    var original = [A.termino(1, x, 8), A.termino(-(r + s), x, 4), mono(r * s)];
    var x4 = x + "^{4}", x2 = x + "^{2}";
    var f = [[A.termino(1, x, 2), mono(p * p)]].concat(difCuadrados(x, p), [[A.termino(1, x, 2), mono(q * q)]], difCuadrados(x, q));
    var pasos = [
      { texto: "Llamamos \\(u = " + x4 + "\\), así que \\(" + x + "^{8} = u^{2}\\):", tex: A.cadena([texPoli(original), trinomioU(1, -(r + s), r * s)]) },
      pasoInspeccion(r, s),
      { texto: "Regresamos, sustituyendo \\(u\\) por \\(" + x4 + "\\):", tex: "(" + x4 + mas(-r) + ")(" + x4 + mas(-s) + ")" },
      { texto: "Cada factor es una diferencia de cuadrados, y de ella sale otra: \\(" + x4 + " - " + r + " = (" + x2 + " + " + p * p + ")(" + x2 + " - " + p * p + ")\\). Las sumas de cuadrados ya no se factorizan con números reales:",
        // Seis factores: en dos líneas, para que quepan en un teléfono.
        tex: "\\begin{aligned} &" + texProducto(f.slice(0, 3)) + " \\\\ &\\cdot " + texProducto(f.slice(3)) + " \\end{aligned}" }
    ];
    return ejercicio("Experto", texPoli(original), original, pasos, f);
  }

  function experto() { return Math.random() < 0.65 ? trinomioRepetido() : grado8(); }

  function seguro(fn) { return function () { for (;;) { try { return fn(); } catch (e) { /* otro intento */ } } }; }

  global.Practica.registrar({
    id: "cambio-de-variable",
    nombre: "Cambio de variable",
    articulo: "/articulos/fact-cambio-de-variable",
    niveles: [
      { id: "facil", nombre: "Fácil: x⁴ + bx² + c", generar: seguro(facil) },
      { id: "medio", nombre: "Medio: un binomio que se repite", generar: seguro(medio) },
      { id: "avanzado", nombre: "Avanzado: sumas de cuadrados o coeficiente principal", generar: seguro(avanzado) },
      { id: "experto", nombre: "Experto: un trinomio que se repite o x⁸", generar: seguro(experto) }
    ]
  });
})(typeof window !== "undefined" ? window : globalThis);
