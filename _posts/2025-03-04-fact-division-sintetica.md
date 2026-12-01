---
layout: post
title: "Factorización por división sintética"
description: "Cómo factorizar polinomios de grado 3 o mayor con división sintética: el teorema del residuo, el teorema del factor, dónde buscar las raíces (teorema de las raíces racionales), la tabla de la división sintética y cómo repetirla hasta factorizar completamente. Errores comunes y ejercicios con soluciones."
subtitle: "Encontrar una raíz del polinomio revela uno de sus factores; la división sintética da el otro, y repetir el proceso lo factoriza completamente."
seo_title: "División sintética (regla de Ruffini): cómo factorizar polinomios"
seo_description: "Cómo usar la división sintética o regla de Ruffini para factorizar polinomios de grado 3 o mayor: teorema del factor, raíces racionales y ejercicios resueltos."
date: 2025-03-04T10:00:00-06:00
last_modified_at: 2026-12-01T12:00:00-06:00
author: edalorzo
image: '/images/148.png'
tags: [precálculo, factorización]
keywords: [división sintética, regla de Ruffini, teorema del residuo, teorema del factor, teorema de las raíces racionales, factorización de polinomios]
commissions: [cofoma]
toc: true
practice: /recursos/practica-factorizacion/#division-sintetica
archive: true
---

Los métodos anteriores de esta serie sirven, sobre todo, para trinomios de segundo grado. Para un polinomio como $$x^3 - 6x^2 + 11x - 6$$ hace falta otra idea: si encontramos un número $$r$$ que anule el polinomio, entonces $$x - r$$ es uno de sus factores, y la **división sintética** (también llamada regla de Ruffini) permite obtener el otro factor con unas pocas sumas y multiplicaciones {% cite precalc2019 --file factoring %}. Repitiendo el proceso, el grado baja hasta llegar a un trinomio que ya sabemos factorizar.

## El teorema del residuo

Al dividir un polinomio $$P(x)$$ entre $$x - r$$ se obtiene un cociente $$Q(x)$$ y un residuo $$R$$, que es un número:

$$P(x) = (x - r)\,Q(x) + R$$

Si en esta igualdad sustituimos $$x = r$$, el primer término se anula y queda $$P(r) = R$$. Es decir, **el residuo de dividir $$P(x)$$ entre $$x - r$$ es $$P(r)$$**. Por ejemplo, para $$P(x) = 2x^3 - 3x^2 - 2x + 3$$:

$$P(2) = 2 \cdot 8 - 3 \cdot 4 - 2 \cdot 2 + 3 = 3$$

así que al dividir $$P(x)$$ entre $$x - 2$$ el residuo es 3.

## El teorema del factor

Cuando $$P(r) = 0$$, el residuo es cero y la igualdad anterior queda $$P(x) = (x - r)\,Q(x)$$: **$$x - r$$ es un factor de $$P(x)$$ si y solo si $$P(r) = 0$$**. Un número $$r$$ que anula el polinomio se llama una **raíz** (o un cero) del polinomio.

En nuestro ejemplo, $$P(1) = 2 - 3 - 2 + 3 = 0$$, así que $$x - 1$$ es un factor de $$2x^3 - 3x^2 - 2x + 3$$.

## Dónde buscar las raíces

No hace falta probar números al azar. El **teorema de las raíces racionales** dice que, si un polinomio con coeficientes enteros tiene una raíz racional $$\frac{p}{q}$$ (en su forma más simple), entonces $$p$$ divide al término independiente y $$q$$ divide al coeficiente principal.

En particular, si el coeficiente principal es 1, las raíces enteras posibles son los divisores del término independiente. En $$2x^3 - 3x^2 - 2x + 3$$, los divisores de 3 son $$\pm 1$$ y $$\pm 3$$, y los de 2 son $$\pm 1$$ y $$\pm 2$$, así que las raíces racionales posibles son

$$\pm 1, \quad \pm 3, \quad \pm \tfrac{1}{2}, \quad \pm \tfrac{3}{2}$$

Conviene probar primero las enteras más pequeñas, que son las más fáciles de evaluar.

## La división sintética

La división sintética es una forma abreviada de dividir entre $$x - r$$ usando solo los coeficientes. Para dividir $$2x^3 - 3x^2 - 2x + 3$$ entre $$x - 1$$:

1. Se escribe la raíz $$r = 1$$ a la izquierda y los coeficientes en orden, de mayor a menor grado: $$2, -3, -2, 3$$. Si falta alguna potencia de $$x$$, se escribe un 0 en su lugar.
2. Se baja el primer coeficiente.
3. Se multiplica ese número por $$r$$, se escribe el resultado bajo el siguiente coeficiente y se suman.
4. Se repite hasta el final.

$$
\begin{array}{r|rrrr}
1 & 2 & -3 & -2 & 3 \\
  &   & 2 & -1 & -3 \\ \hline
  & 2 & -1 & -3 & 0
\end{array}
$$

Los números de la última fila son los coeficientes del cociente, que tiene un grado menos que el polinomio, y el último es el residuo: 0, como ya sabíamos. Entonces

$$
\begin{aligned}
&2x^3 - 3x^2 - 2x + 3 \\
&= (x - 1)(2x^2 - x - 3)
\end{aligned}
$$

## Factorizar completamente

La factorización todavía no está completa: el cociente $$2x^2 - x - 3$$ es un trinomio que se factoriza por [inspección](/articulos/fact-inspeccion), con el método ac, como $$(x + 1)(2x - 3)$$. Por lo tanto,

$$
\begin{aligned}
&2x^3 - 3x^2 - 2x + 3 \\
&= (x - 1)(x + 1)(2x - 3)
\end{aligned}
$$

Si hubiéramos empezado por otra raíz, como $$-1$$ o $$\frac{3}{2}$$, el camino sería distinto, pero el resultado final sería el mismo: la factorización completa de un polinomio es única, salvo el orden de los factores. Por eso conviene empezar por las raíces enteras y dejar que las fraccionarias aparezcan al final, como factores del tipo $$2x - 3$$.

Si el polinomio es de grado 4, después de la primera división queda un cociente de grado 3, al que se le aplica de nuevo el procedimiento. Sus raíces también son raíces del polinomio original. Por ejemplo, para $$x^4 - 5x^3 + 5x^2 + 5x - 6$$, que se anula en $$x = 1$$:

$$
\begin{array}{r|rrrrr}
1 & 1 & -5 & 5 & 5 & -6 \\
  &   & 1 & -4 & 1 & 6 \\ \hline
  & 1 & -4 & 1 & 6 & 0
\end{array}
$$

El cociente $$x^3 - 4x^2 + x + 6$$ se anula en $$x = -1$$:

$$
\begin{array}{r|rrrr}
-1 & 1 & -4 & 1 & 6 \\
   &   & -1 & 5 & -6 \\ \hline
   & 1 & -5 & 6 & 0
\end{array}
$$

y el trinomio que queda es $$x^2 - 5x + 6 = (x - 2)(x - 3)$$. En total,

$$
\begin{aligned}
&x^4 - 5x^3 + 5x^2 + 5x - 6 \\
&= (x - 1)(x + 1)(x - 2)(x - 3)
\end{aligned}
$$

### Cuando falta un término

En $$x^3 - 7x + 6$$ no hay término en $$x^2$$, así que en la tabla se escribe un 0 en su lugar. El polinomio se anula en $$x = 1$$:

$$
\begin{array}{r|rrrr}
1 & 1 & 0 & -7 & 6 \\
  &   & 1 & 1 & -6 \\ \hline
  & 1 & 1 & -6 & 0
\end{array}
$$

El cociente es $$x^2 + x - 6 = (x + 3)(x - 2)$$, así que $$x^3 - 7x + 6 = (x - 1)(x + 3)(x - 2)$$.

## Errores comunes

**Olvidar los ceros.** Si falta una potencia de $$x$$, hay que escribir un 0 en su lugar; de lo contrario, los coeficientes se desplazan y el resultado es incorrecto.

**Equivocarse con el signo de la raíz.** Para dividir entre $$x + 2$$ se escribe $$r = -2$$ en la tabla, porque $$x + 2 = x - (-2)$$.

**Detenerse demasiado pronto.** $$(x - 1)(2x^2 - x - 3)$$ no es la factorización completa: el cociente todavía se factoriza.

**Probar candidatos que no pueden ser raíces.** Las raíces enteras de un polinomio con coeficiente principal 1 son divisores del término independiente; probar otros números es perder el tiempo.

## Ejercicios

Factoriza completamente cada polinomio.

1. $$x^3 - 6x^2 + 11x - 6$$
2. $$x^3 + 2x^2 - 5x - 6$$
3. $$x^3 - 7x - 6$$
4. $$x^3 - 4x^2 + x + 6$$
5. $$2x^3 - 3x^2 - 11x + 6$$
6. $$x^3 - 3x + 2$$
7. $$x^3 + 3x^2 - 4$$
8. $$2x^3 + x^2 - 13x + 6$$
9. $$x^3 - 2x^2 + x - 2$$
10. $$x^4 + 2x^3 - 7x^2 - 8x + 12$$

<details class="post-references" markdown="1">
<summary class="post-references__toggle">Ver las soluciones</summary>

1. Raíz 1; cociente $$x^2 - 5x + 6$$: $$(x - 1)(x - 2)(x - 3)$$
2. Raíz $$-1$$; cociente $$x^2 + x - 6$$: $$(x + 1)(x - 2)(x + 3)$$
3. Raíz $$-1$$; cociente $$x^2 - x - 6$$: $$(x + 1)(x + 2)(x - 3)$$
4. Raíz $$-1$$; cociente $$x^2 - 5x + 6$$: $$(x + 1)(x - 2)(x - 3)$$
5. Raíz $$-2$$; cociente $$2x^2 - 7x + 3$$: $$(x + 2)(x - 3)(2x - 1)$$
6. Raíz 1; cociente $$x^2 + x - 2$$: $$(x - 1)^2(x + 2)$$
7. Raíz 1; cociente $$x^2 + 4x + 4$$: $$(x - 1)(x + 2)^2$$
8. Raíz 2; cociente $$2x^2 + 5x - 3$$: $$(x - 2)(x + 3)(2x - 1)$$
9. Raíz 2; cociente $$x^2 + 1$$, que no se factoriza con números reales: $$(x - 2)(x^2 + 1)$$
10. Raíces 1 y $$-2$$; queda $$x^2 + x - 6$$: $$(x - 1)(x + 2)(x - 2)(x + 3)$$

</details>

¿Quieres más práctica? En nuestro [generador de ejercicios de factorización](/recursos/practica-factorizacion/#division-sintetica) puedes resolver polinomios de grado 3 y 4 generados al azar, en varios niveles de dificultad, con su solución paso a paso.

## Bibliografía consultada

{% bibliography --file factoring --cited %}
