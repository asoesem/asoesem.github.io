/*
 * Completar cuadrados (artículo: /articulos/fact-completar-cuadrados).
 *
 * La idea: sumar y restar el término que convierte la expresión en un
 * trinomio cuadrado perfecto y obtener una diferencia de cuadrados,
 * a² - b² = (a + b)(a - b). Los ejercicios se construyen al revés, a partir
 * de (P + h)² - k², para que la respuesta sea conocida.
 */
(function (global) {
  "use strict";
  var A = global.Algebra;
  var mono = A.mono, texPoli = A.texPoli, paren = A.paren;

  function letra() { return A.elegir(["x", "x", "x", "x", "a", "m", "t", "y"]); }

  // Producto sin reducir, para la comprobación.
  function desarrollo(p, q) {
    var r = [];
    p.forEach(function (a) { q.forEach(function (b) { r.push(A.multiplicar(a, b)); }); });
    return r;
  }

  function comprobacion(f, original) {
    return { texto: "Comprobación: al multiplicar los factores se obtiene la expresión original.",
      tex: A.cadena([paren(f[0]) + paren(f[1]), texPoli(desarrollo(f[0], f[1])), texPoli(original)]) };
  }

  // " + 9" / " - 9" para sumar o restar un número.
  function mas(n) { return (n < 0 ? " - " : " + ") + Math.abs(n); }

  // Trinomio cuadrático (px)² + 2phx + h² - k² = (px + h + k)(px + h - k).
  function trinomio(p, h, k, x, nivel) {
    var px = A.termino(p, x, 1), base = [px, mono(h)];
    var original = [A.termino(p * p, x, 2), A.termino(2 * p * h, x, 1), mono(h * h - k * k)];
    var f = [[px, mono(h + k)], [px, mono(h - k)]];
    var cuadrado = "(" + texPoli(base) + ")^{2}";
    var tx = A.texMono(px, true);
    var pasos = [];
    if (p === 1) {
      pasos.push({ texto: "La mitad del coeficiente de \\(" + x + "\\) es \\(" + h + "\\), y su cuadrado es \\(" + h * h + "\\). Ese es el término que completa el trinomio cuadrado perfecto:",
        tex: texPoli([original[0], original[1], mono(h * h)]) + " = " + cuadrado });
    } else {
      pasos.push({ texto: "El primer término es un cuadrado: \\(" + A.texMono(original[0], true) + " = (" + tx + ")^{2}\\). En el cuadrado \\((" + tx + " + q)^{2} = " + A.texMono(original[0], true) + " + " + 2 * p + "q" + x + " + q^{2}\\) el término central es \\(" + 2 * p + "q" + x + "\\); como aquí es \\(" + A.texMono(original[1], true) + "\\), \\(q = " + h + "\\). Entonces:",
        tex: texPoli([original[0], original[1], mono(h * h)]) + " = " + cuadrado });
    }
    pasos.push({ texto: "Sumamos y restamos \\(" + h * h + "\\) para no cambiar el valor de la expresión:",
      tex: A.cadena([texPoli(original), texPoli([original[0], original[1], mono(h * h)]) + mas(-h * h) + mas(original[2].c), cuadrado + mas(-k * k)]) });
    pasos.push({ texto: "Es una diferencia de cuadrados, \\(A^{2} - B^{2} = (A + B)(A - B)\\), con \\(A = " + texPoli(base) + "\\) y \\(B = " + k + "\\):",
      tex: A.cadena([cuadrado + " - " + k + "^{2}", "[" + paren(base) + " + " + k + "][" + paren(base) + " - " + k + "]", paren(f[0]) + paren(f[1])]) });
    pasos.push(comprobacion(f, original));
    return { nivel: nivel, enunciado: texPoli(original), pasos: pasos, original: original, factores: f };
  }

  // Fácil: x² + bx + c con b par.
  function facil() {
    var h, k;
    do { h = A.signo() * A.aleatorio(1, 8); k = A.aleatorio(1, 9); } while (k === Math.abs(h));
    return trinomio(1, h, k, letra(), "Fácil");
  }

  // Medio: primer término (px)², sin factor común en los factores.
  function medio() {
    var p, h, k;
    do {
      p = A.aleatorio(2, 4); h = A.signo() * A.aleatorio(1, 6); k = A.aleatorio(1, 9);
    } while (k === Math.abs(h) || A.mcd(p, h + k) !== 1 || A.mcd(p, h - k) !== 1);
    return trinomio(p, h, k, letra(), "Medio");
  }

  // Raíz simplificada: 8 -> 2√2.
  function raiz(m) {
    var q = 1, r = m;
    for (var d = 2; d * d <= r; d++) while (r % (d * d) === 0) { r /= d * d; q *= d; }
    return { q: q, r: r, tex: (q === 1 ? "" : q) + "\\sqrt{" + r + "}", valor: q * Math.sqrt(r) };
  }

  // Avanzado: (x + h)² - m con m no cuadrado (factores irracionales) o
  // (x + h)² + m (no se puede factorizar con números reales).
  function avanzado() {
    var x = letra(), h = A.signo() * A.aleatorio(1, 6), base = [A.termino(1, x, 1), mono(h)];
    var cuadrado = "(" + texPoli(base) + ")^{2}", bx = texPoli(base);
    var completo = [A.termino(1, x, 2), A.termino(2 * h, x, 1), mono(h * h)];
    var inicio = { texto: "La mitad del coeficiente de \\(" + x + "\\) es \\(" + h + "\\), y su cuadrado es \\(" + h * h + "\\). Completamos el trinomio cuadrado perfecto:",
      tex: texPoli(completo) + " = " + cuadrado };
    var m, original;
    if (Math.random() < 0.3) {
      m = A.aleatorio(1, 12);
      original = [completo[0], completo[1], mono(h * h + m)];
      return {
        nivel: "Avanzado", enunciado: texPoli(original), original: original, factores: [original], irreducible: true,
        instruccion: "Factoriza completamente, si se puede",
        pasos: [inicio,
          { texto: "Sumamos y restamos \\(" + h * h + "\\):", tex: A.cadena([texPoli(original), texPoli(completo) + mas(-h * h) + mas(h * h + m), cuadrado + " + " + m]) },
          { texto: "Queda una suma, no una diferencia. Como un cuadrado nunca es negativo, \\(" + cuadrado + " + " + m + " \\geq " + m + "\\): la expresión nunca vale cero, así que no se puede factorizar con números reales." }]
      };
    }
    do { m = A.aleatorio(2, 20); } while (Math.sqrt(m) === Math.round(Math.sqrt(m)));
    var rz = raiz(m);
    original = [completo[0], completo[1], mono(h * h - m)];
    var f1 = bx + " + " + rz.tex, f2 = bx + " - " + rz.tex;
    var pasos = [inicio,
      { texto: "Sumamos y restamos \\(" + h * h + "\\):", tex: A.cadena([texPoli(original), texPoli(completo) + mas(-h * h) + mas(h * h - m), cuadrado + " - " + m]) },
      { texto: m + " no es un cuadrado perfecto, pero es el cuadrado de \\(\\sqrt{" + m + "}\\)" + (rz.q > 1 ? ", que se simplifica: \\(\\sqrt{" + m + "} = " + rz.tex + "\\)" : "") + ". Aplicamos la diferencia de cuadrados:",
        tex: A.cadena([cuadrado + " - (" + rz.tex + ")^{2}", "(" + f1 + ")(" + f2 + ")"]) },
      { texto: "Los factores tienen coeficientes irracionales: este trinomio no se puede factorizar con números enteros (por inspección), pero sí con números reales." }];
    // Para las pruebas, los factores con su valor numérico.
    var factores = [[A.termino(1, x, 1), mono(h + rz.valor)], [A.termino(1, x, 1), mono(h - rz.valor)]];
    return { nivel: "Avanzado", enunciado: texPoli(original), pasos: pasos, original: original, factores: factores };
  }

  // Experto: (P² + s)² - (tP·Q)², con P = px², sin raíces reales en los
  // factores (t² < 4ps). Con dos variables: x⁴ + b x²y² + c y⁴.
  function experto() {
    var dos = Math.random() < 0.35, par = A.elegir([["x", "y"], ["a", "b"], ["m", "n"]]), x = dos ? par[0] : letra(), y = par[1];
    var p, s, t;
    do { p = dos ? 1 : A.elegir([1, 1, 1, 2]); s = A.aleatorio(1, 9); t = A.aleatorio(1, 6); }
    while (t * t >= 4 * p * s || A.mcd(A.mcd(p, t), s) !== 1);
    var X2 = A.termino(p, x, 2);
    var S = dos ? A.termino(s, y, 2) : mono(s);
    var vT = {}; vT[x] = 1; if (dos) vT[y] = 1;
    var T = mono(t, vT);
    var cuadradoP = A.multiplicar(X2, X2), cuadradoS = A.multiplicar(S, S), doble = A.multiplicar(mono(2), A.multiplicar(X2, S));
    var medioCoef = 2 * p * s - t * t;
    var central = mono(medioCoef, doble.v);
    var original = [cuadradoP].concat(medioCoef ? [central] : []).concat([cuadradoS]);
    var base = [X2, S], tb = texPoli(base), tT = A.texMono(T, true);
    var f = [[X2, T, S], [X2, mono(-t, T.v), S]];
    var faltante = mono(t * t, doble.v);
    var pasos = [
      { texto: "El primer y el último término son cuadrados: \\(" + A.texMono(cuadradoP, true) + " = (" + A.texMono(X2, true) + ")^{2}\\) y \\(" + A.texMono(cuadradoS, true) + " = " + potencia(S) + "\\). El trinomio cuadrado perfecto con esos extremos es:",
        tex: "(" + tb + ")^{2} = " + texPoli([cuadradoP, doble, cuadradoS]) },
      { texto: "Al término central le falta \\(" + A.texMono(faltante, true) + "\\), que es el cuadrado de \\(" + tT + "\\). Lo sumamos y lo restamos:",
        tex: A.cadena([texPoli(original)].concat(
          // La línea con el término sumado y restado, solo si cabe en un teléfono.
          [texPoli(original.slice(0, -1).concat([faltante, cuadradoS])) + " - " + A.texMono(faltante, true)].filter(function (l) { return !dos && A.ancho(l) <= 250; }),
          [texPoli([cuadradoP, doble, cuadradoS]) + " - " + A.texMono(faltante, true), "(" + tb + ")^{2} - (" + tT + ")^{2}"])) },
      { texto: "Es una diferencia de cuadrados, \\(A^{2} - B^{2} = (A + B)(A - B)\\), con \\(A = " + tb + "\\) y \\(B = " + tT + "\\):",
        tex: dos
          ? (A.ancho(paren(f[0]) + paren(f[1])) <= 220
            ? A.cadena(["(" + tb + ")^{2} - (" + tT + ")^{2}", paren(f[0]) + paren(f[1])])
            // Producto largo: un factor por línea.
            : "\\begin{aligned} &(" + tb + ")^{2} - (" + tT + ")^{2} \\\\ &= " + paren(f[0]) + " \\\\ &\\quad \\cdot " + paren(f[1]) + " \\end{aligned}")
          : A.cadena(["[(" + tb + ") + " + tT + "][(" + tb + ") - " + tT + "]", paren(f[0]) + paren(f[1])]) },
      { texto: "Ninguno de los dos factores se puede factorizar más con números reales: como trinomios de segundo grado en \\(" + x + "\\)" + (dos ? " (tratando a \\(" + y + "\\) como un número)" : "") + ", su discriminante es " + (dos ? "\\((" + t * t + " - 4 \\cdot " + p * s + ")" + y + "^{2} = " + (t * t - 4 * p * s) + y + "^{2}\\)" : "\\(" + t * t + " - 4 \\cdot " + p * s + " = " + (t * t - 4 * p * s) + "\\)") + ", que es negativo." }
    ];
    return { nivel: "Experto", enunciado: texPoli(original), pasos: pasos, original: original, factores: f };
  }

  // (3)^2 -> 3^2; (3y^2)^2 se queda con paréntesis.
  function potencia(m) {
    var t = A.texMono(m, true);
    return Object.keys(m.v).length || m.c < 0 ? "(" + t + ")^{2}" : t + "^{2}";
  }

  function seguro(fn) { return function () { for (;;) { try { return fn(); } catch (e) { /* otro intento */ } } }; }

  global.Practica.registrar({
    id: "completar-cuadrados",
    nombre: "Completar cuadrados",
    articulo: "/articulos/fact-completar-cuadrados",
    niveles: [
      { id: "facil", nombre: "Fácil: x² + bx + c", generar: seguro(facil) },
      { id: "medio", nombre: "Medio: primer término (px)²", generar: seguro(medio) },
      { id: "avanzado", nombre: "Avanzado: factores irracionales o no se puede", generar: seguro(avanzado) },
      { id: "experto", nombre: "Experto: sumar y restar el término central", generar: seguro(experto) }
    ]
  });
})(typeof window !== "undefined" ? window : globalThis);
