/*
 * Factor común (artículo: /articulos/factorizacion-por-factor-comun).
 * Siempre se extrae el mayor factor común: el MCD de los coeficientes y
 * cada variable presente en todos los términos con su menor exponente.
 */
(function (global) {
  "use strict";
  var A = global.Algebra;
  var mono = A.mono, texMono = A.texMono, texPoli = A.texPoli, texFactor = A.texFactor;

  var PARES = [["x", "y"], ["a", "b"], ["m", "n"], ["p", "q"]];

  function texPotencia(x, e) { return e === 1 ? x : x + "^{" + e + "}"; }

  function cocientes(p, f) {
    var lista = p.map(function (m) { return "\\frac{" + texMono(m, true) + "}{" + texMono(f, true) + "} = " + texMono(A.dividir(m, f), true); });
    // Tres o más cocientes, uno debajo del otro (caben en pantallas angostas).
    return lista.length > 2 ? "\\begin{gathered} " + lista.join(" \\\\[4pt] ") + " \\end{gathered}" : lista.join(" \\qquad ");
  }

  // Fácil: factor numérico, ax + b.
  function facil() {
    var g = A.aleatorio(2, 9), k1, k2;
    do { k1 = A.aleatorio(2, 9); k2 = A.aleatorio(1, 9); } while (A.mcd(k1, k2) !== 1);
    var x = A.elegir(["x", "y", "a", "m", "n", "t"]);
    var p = [A.termino(g * k1, x, 1), mono(A.signo() * g * k2)];
    var f = A.factorComun(p, false), resto = p.map(function (m) { return A.dividir(m, f); });
    return {
      nivel: "Fácil",
      enunciado: texPoli(p),
      pasos: [
        { texto: "El máximo común divisor de los coeficientes " + Math.abs(p[0].c) + " y " + Math.abs(p[1].c) + " es " + f.c + ". Ese es el factor común." },
        { texto: "Dividimos cada término entre " + f.c + ":", tex: cocientes(p, f) },
        { texto: "Por lo tanto:", tex: A.cadena([texPoli(p), texFactor(f) + A.paren(resto)]) }
      ],
      original: p,
      factores: [[f], resto]
    };
  }

  // Dos o tres términos en dos variables, con cada variable en todos.
  function terminosConVariables(n, negativoPrimero) {
    var par = A.elegir(PARES), g = A.aleatorio(2, 9), ks, p, claves;
    do { ks = []; for (var i = 0; i < n; i++) ks.push(A.aleatorio(1, 9)); } while (A.mcdLista(ks) !== 1 || ks[0] === 1);
    do {
      p = ks.map(function (k, i) {
        var v = {}; v[par[0]] = A.aleatorio(1, 5); v[par[1]] = A.aleatorio(1, 5);
        var s = i === 0 ? (negativoPrimero ? -1 : 1) : A.signo();
        return mono(s * g * k, v);
      });
      claves = p.map(function (m) { return A.literal(m.v); });
    } while (new Set(claves).size !== n);
    return { p: p, par: par };
  }

  function pasosVariables(p, par, f, resto) {
    var coefs = p.map(function (m) { return Math.abs(m.c); });
    var pasos = [
      { texto: "El máximo común divisor de " + coefs.slice(0, -1).join(", ") + " y " + coefs[coefs.length - 1] + " es " + Math.abs(f.c) + "." }
    ];
    par.forEach(function (x) {
      pasos.push({ texto: "La variable \\(" + x + "\\) aparece en todos los términos; su menor exponente es " + f.v[x] + ", así que tomamos:", tex: texPotencia(x, f.v[x]) });
    });
    if (f.c < 0) pasos.push({ texto: "Como el primer término es negativo, extraemos el factor común con signo negativo; así cambian los signos dentro del paréntesis." });
    pasos.push({ texto: "El factor común es:", tex: texMono(f, true) });
    pasos.push({ texto: "Dividimos cada término entre el factor común:", tex: cocientes(p, f) });
    pasos.push({ texto: "Por lo tanto:", tex: A.cadena([texPoli(p), texFactor(f) + A.paren(resto)]) });
    return pasos;
  }

  function conVariables(nivel, n, negativo) {
    var t = terminosConVariables(n, negativo);
    var f = A.factorComun(t.p, negativo), resto = t.p.map(function (m) { return A.dividir(m, f); });
    return { nivel: nivel, enunciado: texPoli(t.p), pasos: pasosVariables(t.p, t.par, f, resto), original: t.p, factores: [[f], resto] };
  }

  // Experto: agrupación, (pu + qw)(rx + sy) desarrollado.
  function experto() {
    var letras = A.mezclar(PARES), uw = letras[0], xy = letras[1], p, q, r, s;
    do { p = A.aleatorio(1, 6); q = A.signo() * A.aleatorio(1, 6); } while (A.mcd(p, q) !== 1);
    do { r = A.aleatorio(1, 5); s = A.signo() * A.aleatorio(1, 5); } while (A.mcd(r, s) !== 1);
    var u = A.termino(p, uw[0], 1), w = A.termino(q, uw[1], 1);
    var binomio = [A.termino(r, xy[0], 1), A.termino(s, xy[1], 1)], otro = [u, w];
    var g1 = binomio.map(function (b) { return A.multiplicar(u, b); });
    var g2 = binomio.map(function (b) { return A.multiplicar(w, b); });
    var p4 = g1.concat(g2), tb = texPoli(binomio);
    var g2tex = (w.c < 0 ? " - " : " + ") + texFactor(mono(Math.abs(w.c), w.v)) + "(" + tb + ")";
    return {
      nivel: "Experto",
      enunciado: texPoli(p4),
      pasos: [
        { texto: "No hay un factor común en los cuatro términos, así que los agrupamos de dos en dos:", tex: "(" + texPoli(g1) + ") + (" + texPoli(g2) + ")" },
        { texto: "Extraemos el factor común de cada grupo" + (w.c < 0 ? " (en el segundo, con signo negativo, para que quede el mismo binomio)" : "") + ":", tex: texFactor(u) + "(" + tb + ")" + g2tex },
        { texto: "Ahora el binomio \\(" + tb + "\\) es un factor común de ambos términos. Lo extraemos:", tex: "(" + tb + ")" + A.paren(otro) },
        { texto: "Por lo tanto:", tex: A.cadena([texPoli(p4), "(" + tb + ")" + A.paren(otro)]) }
      ],
      original: p4,
      factores: [binomio, otro]
    };
  }

  global.Practica.registrar({
    id: "factor-comun",
    nombre: "Factor común",
    articulo: "/articulos/factorizacion-por-factor-comun",
    niveles: [
      { id: "facil", nombre: "Fácil: factor numérico", generar: facil },
      { id: "medio", nombre: "Medio: variables y exponentes", generar: function () { return conVariables("Medio", 2, false); } },
      { id: "avanzado", nombre: "Avanzado: factor común negativo", generar: function () { return conVariables("Avanzado", 3, true); } },
      { id: "experto", nombre: "Experto: agrupación", generar: experto }
    ]
  });
})(typeof window !== "undefined" ? window : globalThis);
