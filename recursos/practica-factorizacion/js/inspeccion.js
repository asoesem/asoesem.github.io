/*
 * Inspección (artículo: /articulos/fact-inspeccion).
 *
 * Los ejercicios se construyen al revés: primero se eligen los factores y
 * luego se desarrollan, así que siempre tienen una factorización con
 * coeficientes enteros. La solución sigue el procedimiento del artículo:
 * buscar dos números con un producto y una suma dados (razonando primero
 * sus signos) y, si el coeficiente principal no es 1, el método ac con
 * agrupación.
 */
(function (global) {
  "use strict";
  var A = global.Algebra;
  var mono = A.mono, texPoli = A.texPoli, paren = A.paren;

  // Sin "a", "b" ni "c", que el método ac usa para los coeficientes.
  function letra() { return A.elegir(["x", "x", "x", "x", "m", "n", "t", "y"]); }

  // Binomio px + m.
  function bin(p, x, m) { return [A.termino(p, x, 1), mono(m)]; }

  // Producto sin reducir (para la comprobación): x^2 + 4x + 3x + 12.
  function desarrollo(p, q) {
    var r = [];
    p.forEach(function (a) { q.forEach(function (b) { r.push(A.multiplicar(a, b)); }); });
    return r;
  }

  // Parejas de enteros con producto `prod` que cumplen la regla de los
  // signos para la suma `suma` (el artículo enseña a descartar las demás).
  function parejas(prod, suma) {
    var lista = [], abs = Math.abs(prod);
    for (var d = 1; d * d <= abs; d++) {
      if (abs % d) continue;
      var e = abs / d;
      if (prod > 0) lista.push(suma > 0 ? [d, e] : [-d, -e]);
      else if (d !== e) lista.push(suma > 0 ? [-d, e] : [d, -e]);
    }
    return lista;
  }

  function reglaSignos(prod, suma) {
    if (prod > 0) return "Como el producto es positivo, los dos números tienen el mismo signo; como la suma es " + (suma > 0 ? "positiva, ambos son positivos." : "negativa, ambos son negativos.");
    return "Como el producto es negativo, los números tienen signos opuestos; como la suma es " + (suma > 0 ? "positiva" : "negativa") + ", el de mayor valor absoluto es " + (suma > 0 ? "positivo." : "negativo.");
  }

  function tabla(lista, suma) {
    var filas = lista.map(function (par) {
      var s = par[0] + par[1];
      return par[0] + ",\\ " + par[1] + " & " + s + (s === suma ? " \\;\\checkmark" : "");
    });
    return "\\begin{array}{c|c} \\text{Números} & \\text{Suma} \\\\ \\hline " + filas.join(" \\\\ ") + " \\end{array}";
  }

  // Pasos de "dos números con producto c y suma b". Devuelve los pasos y
  // la pareja encontrada.
  function buscarNumeros(prod, suma, contexto) {
    var lista = parejas(prod, suma);
    var par = lista.filter(function (p) { return p[0] + p[1] === suma; })[0];
    if (!par) throw new Error("sin pareja");
    return {
      par: par,
      pasos: [
        { texto: (contexto || "Buscamos") + " dos números cuyo producto sea \\(" + prod + "\\) y cuya suma sea \\(" + suma + "\\). " + reglaSignos(prod, suma) },
        { texto: "Probamos las parejas de factores de \\(" + Math.abs(prod) + "\\) con esos signos:", tex: tabla(lista, suma) }
      ]
    };
  }

  function comprobacion(factores, original) {
    var d = factores.length === 2 ? desarrollo(factores[0], factores[1]) : null;
    var tex = factores.map(paren).join("");
    var partes = d ? [tex, texPoli(d), texPoli(original)] : [tex, texPoli(original)];
    return { texto: "Comprobación: al multiplicar los factores se obtiene el trinomio original.", tex: A.cadena(partes) };
  }

  // x^2 + bx + c = (x + m)(x + n).
  function monico(m, n, x) {
    var original = A.ordenar(A.producto(bin(1, x, m), bin(1, x, n)), x);
    return { original: original, b: m + n, c: m * n };
  }

  // Los factores siguen el orden en que se encontraron los números.
  function factoresDe(par, x, y) {
    return par.map(function (k) { return [A.termino(1, x, 1), y ? A.termino(k, y, 1) : mono(k)]; });
  }

  function resolverMonico(t, x, nivel) {
    var busca = buscarNumeros(t.c, t.b);
    var f = factoresDe(busca.par, x);
    var pasos = busca.pasos.concat([
      { texto: "Los números son \\(" + busca.par[0] + "\\) y \\(" + busca.par[1] + "\\), así que:", tex: A.cadena([texPoli(t.original), paren(f[0]) + paren(f[1])]) },
      comprobacion(f, t.original)
    ]);
    return { nivel: nivel, enunciado: texPoli(t.original), pasos: pasos, original: t.original, factores: f };
  }

  // Fácil: c > 0 (los dos números con el mismo signo).
  function facil() {
    var x = letra(), m, n;
    do { m = A.aleatorio(1, 9); n = A.aleatorio(1, 9); } while (m === n && Math.random() < 0.8);
    var s = A.signo();
    return resolverMonico(monico(s * m, s * n, x), x, "Fácil");
  }

  // Medio: c < 0 (signos opuestos).
  function medio() {
    var x = letra(), m, n;
    do { m = A.aleatorio(1, 12); n = A.aleatorio(1, 12); } while (m === n || m * n > 96);
    return resolverMonico(monico(m, -n, x), x, "Medio");
  }

  // Avanzado: (px + m)(qx + n) con a = pq >= 2, cada binomio sin factor
  // común (así el trinomio tampoco lo tiene).
  function avanzado() {
    var x = letra(), p, q, m, n, b;
    do {
      p = A.aleatorio(1, 4); q = A.aleatorio(1, 4);
      m = A.signo() * A.aleatorio(1, 9); n = A.signo() * A.aleatorio(1, 9);
      b = p * n + q * m;
    } while (p * q < 2 || A.mcd(p, m) !== 1 || A.mcd(q, n) !== 1 || b === 0 || Math.abs(p * q * m * n) > 144);
    var a = p * q, c = m * n;
    var original = [A.termino(a, x, 2), A.termino(b, x, 1), mono(c)];
    var busca = buscarNumeros(a * c, b, "Ahora buscamos");
    var r = busca.par[0], s = busca.par[1];
    // Agrupación: (ax^2 + rx) + (sx + c).
    var g1 = [A.termino(a, x, 2), A.termino(r, x, 1)], g2 = [A.termino(s, x, 1), mono(c)];
    var F1 = A.factorComun(g1, false), B = g1.map(function (t) { return A.dividir(t, F1); });
    var k = s / B[0].c;
    if (k !== Math.round(k) || k * B[1].c !== c) throw new Error("agrupación");
    var segundo = [A.termino(F1.c, x, 1), mono(k)];
    var g2tex = (k < 0 ? " - " : " + ") + A.texFactor(mono(Math.abs(k))) + paren(B);
    var pasos = [
      { texto: "El coeficiente principal no es 1, así que usamos el método ac. Multiplicamos el coeficiente principal por el término independiente:", tex: "a \\cdot c = " + a + " \\cdot " + A.num(c) + " = " + a * c }
    ].concat(busca.pasos).concat([
      { texto: "Con \\(" + r + "\\) y \\(" + s + "\\) reescribimos el término central y factorizamos por agrupación" + (k < 0 ? " (en el segundo grupo, con signo negativo, para que quede el mismo binomio)" : "") + ":",
        tex: A.cadena([texPoli(original), texPoli([g1[0], g1[1], g2[0], g2[1]]),
          "(" + texPoli(g1) + ") + (" + texPoli(g2) + ")", A.texFactor(F1) + paren(B) + g2tex, paren(B) + paren(segundo)]) },
      comprobacion([B, segundo], original)
    ]);
    return { nivel: "Avanzado", enunciado: texPoli(original), pasos: pasos, original: original, factores: [B, segundo] };
  }

  // Experto (1): factor común antes de la inspección.
  function conFactorComun() {
    var x = letra(), m, n, k = A.elegir([2, 2, 3, 3, 4, 5, -1, -1, -2, -3]);
    do { m = A.signo() * A.aleatorio(1, 9); n = A.signo() * A.aleatorio(1, 9); } while (m + n === 0 || Math.abs(m * n) > 72);
    var t = monico(m, n, x);
    var K = mono(k), original = t.original.map(function (u) { return A.multiplicar(K, u); });
    var busca = buscarNumeros(t.c, t.b, "Dentro del paréntesis queda un trinomio con coeficiente principal 1. Buscamos");
    var izquierda = A.texFactor(K), f = factoresDe(busca.par, x);
    var pasos = [
      { texto: k < 0
          ? "Como el coeficiente principal es negativo, primero extraemos el factor común \\(" + k + "\\); así cambian todos los signos:"
          : "Todos los coeficientes son múltiplos de " + k + ", así que primero extraemos el factor común:",
        tex: A.cadena([texPoli(original), izquierda + paren(t.original)]) }
    ].concat(busca.pasos).concat([
      { texto: "Los números son \\(" + busca.par[0] + "\\) y \\(" + busca.par[1] + "\\), así que:", tex: A.cadena([texPoli(original), izquierda + paren(f[0]) + paren(f[1])]) }
    ]);
    return { nivel: "Experto", enunciado: texPoli(original), pasos: pasos, original: original, factores: [[K], f[0], f[1]] };
  }

  // Experto (2): trinomio en dos variables, x^2 + bxy + cy^2.
  function dosVariables() {
    var par = A.elegir([["x", "y"], ["a", "b"], ["m", "n"]]), x = par[0], y = par[1], m, n;
    do { m = A.signo() * A.aleatorio(1, 9); n = A.signo() * A.aleatorio(1, 9); } while (m + n === 0 || Math.abs(m * n) > 72);
    var original = A.ordenar(A.producto([A.termino(1, x, 1), A.termino(m, y, 1)], [A.termino(1, x, 1), A.termino(n, y, 1)]), x);
    var busca = buscarNumeros(m * n, m + n, "Tratamos a \\(" + y + "\\) como si fuera un número: buscamos");
    var f = factoresDe(busca.par, x, y), f1 = f[0], f2 = f[1];
    var pasos = busca.pasos.concat([
      { texto: "Los números son \\(" + busca.par[0] + "\\) y \\(" + busca.par[1] + "\\); cada uno va acompañado de \\(" + y + "\\):", tex: A.cadena([texPoli(original), paren(f1) + paren(f2)]) },
      comprobacion([f1, f2], original)
    ]);
    return { nivel: "Experto", enunciado: texPoli(original), pasos: pasos, original: original, factores: [f1, f2] };
  }

  function experto() { return Math.random() < 0.5 ? conFactorComun() : dosVariables(); }

  // Reintenta si algún caso raro no cumple las condiciones.
  function seguro(f) { return function () { for (;;) { try { return f(); } catch (e) { /* otro intento */ } } }; }

  global.Practica.registrar({
    id: "inspeccion",
    nombre: "Inspección",
    articulo: "/articulos/fact-inspeccion",
    niveles: [
      { id: "facil", nombre: "Fácil: x² + bx + c, con c positivo", generar: seguro(facil) },
      { id: "medio", nombre: "Medio: x² + bx + c, con c negativo", generar: seguro(medio) },
      { id: "avanzado", nombre: "Avanzado: ax² + bx + c (método ac)", generar: seguro(avanzado) },
      { id: "experto", nombre: "Experto: con factor común o dos variables", generar: seguro(experto) }
    ]
  });
})(typeof window !== "undefined" ? window : globalThis);
