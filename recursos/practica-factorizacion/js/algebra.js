/*
 * Álgebra común a todos los métodos de la práctica de factorización.
 *
 * Un polinomio es una lista de monomios { c, v }: c es el coeficiente
 * (entero) y v un objeto { variable: exponente }. Las funciones tex* los
 * escriben en LaTeX con las convenciones usuales: sin coeficientes 1, sin
 * exponentes 1, con las variables en orden alfabético y con "-" en lugar
 * de "+ -".
 */
(function (global) {
  "use strict";

  function aleatorio(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function elegir(lista) { return lista[aleatorio(0, lista.length - 1)]; }
  function mezclar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = aleatorio(0, i), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function signo() { return Math.random() < 0.5 ? -1 : 1; }
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function mcdLista(nums) { return nums.reduce(function (g, n) { return mcd(g, n); }, 0); }

  function mono(c, v) { return { c: c, v: v || {} }; }
  // Monomio c·x^e (atajo para una sola variable).
  function termino(c, x, e) { var v = {}; if (e) v[x] = e; return mono(c, v); }

  function literal(v) {
    return Object.keys(v).sort().filter(function (x) { return v[x] > 0; }).map(function (x) {
      return v[x] === 1 ? x : x + "^{" + v[x] + "}";
    }).join("");
  }

  function grado(m) { return Object.keys(m.v).reduce(function (s, x) { return s + m.v[x]; }, 0); }

  // Monomio en LaTeX; `primero`: sin "+" inicial.
  function texMono(m, primero) {
    var lit = literal(m.v), abs = Math.abs(m.c);
    var cuerpo = (abs === 1 && lit) ? lit : abs + lit;
    if (primero) return (m.c < 0 ? "-" : "") + cuerpo;
    return (m.c < 0 ? " - " : " + ") + cuerpo;
  }

  function texPoli(p) { return p.map(function (m, i) { return texMono(m, i === 0); }).join(""); }
  function paren(p) { return "(" + texPoli(p) + ")"; }

  // Factor monomio delante de un paréntesis: 1 -> "", -1 -> "-".
  function texFactor(m) {
    var lit = literal(m.v);
    if (Math.abs(m.c) === 1 && lit) return (m.c < 0 ? "-" : "") + lit;
    if (m.c === 1) return "";
    if (m.c === -1) return "-";
    return texMono(m, true);
  }

  // Número entre paréntesis si es negativo: 3 -> "3", -3 -> "(-3)".
  function num(n) { return n < 0 ? "(" + n + ")" : String(n); }

  function multiplicar(a, b) {
    var v = {}, x;
    for (x in a.v) v[x] = (v[x] || 0) + a.v[x];
    for (x in b.v) v[x] = (v[x] || 0) + b.v[x];
    return mono(a.c * b.c, v);
  }

  function dividir(m, f) {
    var v = {};
    Object.keys(m.v).forEach(function (x) { var e = m.v[x] - (f.v[x] || 0); if (e > 0) v[x] = e; });
    return mono(m.c / f.c, v);
  }

  // Suma de términos semejantes; quita los que se anulan.
  function reducir(p) {
    var orden = [], suma = {};
    p.forEach(function (m) {
      var k = literal(m.v);
      if (!(k in suma)) { orden.push(k); suma[k] = mono(0, Object.assign({}, m.v)); }
      suma[k].c += m.c;
    });
    return orden.map(function (k) { return suma[k]; }).filter(function (m) { return m.c !== 0; });
  }

  // Ordena por el exponente de `x` (de mayor a menor) y luego por grado.
  function ordenar(p, x) {
    return p.slice().sort(function (a, b) {
      return ((b.v[x] || 0) - (a.v[x] || 0)) || (grado(b) - grado(a));
    });
  }

  function producto(p, q) {
    var r = [];
    p.forEach(function (a) { q.forEach(function (b) { r.push(multiplicar(a, b)); }); });
    return reducir(r);
  }

  // Valor numérico (para las pruebas).
  function evaluar(p, val) {
    return p.reduce(function (s, m) {
      return s + Object.keys(m.v).reduce(function (a, x) { return a * Math.pow(val[x], m.v[x]); }, m.c);
    }, 0);
  }

  // Ancho aproximado de una fórmula en un teléfono, en píxeles: calibrado
  // midiendo el ancho real de miles de fórmulas generadas (caracteres,
  // operadores con su espacio y exponentes, más pequeños).
  function ancho(tex) {
    var exp = (tex.match(/\^\{[^}]*\}/g) || []).join("").replace(/[\^{}]/g, "").length;
    var vis = tex.replace(/\^\{[^}]*\}/g, "").replace(/\\[a-zA-Z]+/g, "").replace(/[{}^&\\]/g, "").replace(/\s+/g, "");
    var ops = (vis.match(/[+=-]/g) || []).length;
    return 9.25 * vis.length + 11 * ops + 8.5 * exp;
  }

  // Cadena de igualdades e0 = e1 = e2 = ... Si e0 y la más ancha de las
  // demás caben juntas en un teléfono de 360 px, se alinean en los "=";
  // si no, la expresión original queda sola en la primera línea.
  var ANCHO_LINEA = 255;
  function cadena(partes) {
    var derecha = Math.max.apply(null, partes.slice(1).map(ancho));
    var cabe = ancho(partes[0]) + derecha + 20 <= ANCHO_LINEA;
    if (partes.length === 2 && cabe) return partes[0] + " = " + partes[1];
    var resto = partes.slice(1).map(function (e) { return "&= " + e; });
    return "\\begin{aligned} " + (cabe ? partes[0] + " " + resto.join(" \\\\ ") : "&" + partes[0] + " \\\\ " + resto.join(" \\\\ ")) + " \\end{aligned}";
  }

  // Mayor factor común de un polinomio. Si `negativo` y el primer
  // coeficiente es negativo, el factor se toma con signo negativo.
  function factorComun(p, negativo) {
    var g = mcdLista(p.map(function (m) { return m.c; }));
    if (negativo && p[0].c < 0) g = -g;
    var v = {};
    Object.keys(p[0].v).forEach(function (x) {
      var menor = Math.min.apply(null, p.map(function (m) { return m.v[x] || 0; }));
      if (menor > 0) v[x] = menor;
    });
    return mono(g, v);
  }

  global.Algebra = {
    aleatorio: aleatorio, elegir: elegir, mezclar: mezclar, signo: signo, mcd: mcd, mcdLista: mcdLista,
    mono: mono, termino: termino, literal: literal, grado: grado,
    texMono: texMono, texPoli: texPoli, paren: paren, texFactor: texFactor, num: num,
    multiplicar: multiplicar, dividir: dividir, reducir: reducir, ordenar: ordenar, producto: producto,
    evaluar: evaluar, factorComun: factorComun, ancho: ancho, cadena: cadena
  };

  // Registro de métodos: cada archivo de método llama a Practica.registrar.
  global.Practica = global.Practica || { metodos: [] };
  global.Practica.registrar = function (metodo) { global.Practica.metodos.push(metodo); };
})(typeof window !== "undefined" ? window : globalThis);
