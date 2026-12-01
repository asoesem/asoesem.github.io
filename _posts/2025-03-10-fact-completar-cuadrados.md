---
layout: post
title: "Factorización por completado de cuadrados"
description: "Cómo factorizar completando el cuadrado: sumar y restar el término que forma un trinomio cuadrado perfecto para obtener una diferencia de cuadrados. Trinomios de segundo grado, factores irracionales, expresiones que no se pueden factorizar, el caso de x⁴ + 4, errores comunes y ejercicios con soluciones."
subtitle: "Sumar y restar el término adecuado convierte la expresión en una diferencia de cuadrados, que siempre se sabe factorizar."
date: 2025-03-10T08:00:00-06:00
last_modified_at: 2026-12-01T12:00:00-06:00
author: edalorzo
image: '/images/146.png'
tags: [precálculo, factorización]
keywords: [completar cuadrados, trinomio cuadrado perfecto, diferencia de cuadrados, factores irracionales, factorización de polinomios, ejercicios resueltos]
commissions: [cofoma]
archive: true
toc: true
practice: /recursos/practica-factorizacion/#completar-cuadrados
---

Completar el cuadrado consiste en sumar y restar un mismo término para que una parte de la expresión se convierta en un trinomio cuadrado perfecto. Sumar y restar lo mismo no cambia el valor de la expresión, pero sí su forma: lo que queda suele ser una **diferencia de cuadrados**, que siempre se sabe factorizar {% cite precalc2019 --file factoring %}. El método sirve para cualquier trinomio de segundo grado, incluso cuando la [inspección](/articulos/fact-inspeccion) no encuentra números enteros, y para algunas expresiones de cuarto grado que ningún otro método resuelve.

## Dos productos notables

El método se apoya en dos productos notables. El primero es el **trinomio cuadrado perfecto**, el cuadrado de un binomio:

$$\begin{gathered} (a + b)^2 = a^2 + 2ab + b^2 \\ (a - b)^2 = a^2 - 2ab + b^2 \end{gathered}$$

Un trinomio es cuadrado perfecto cuando sus extremos son cuadrados y el término central es el doble del producto de sus raíces. Por ejemplo, $$x^2 + 10x + 25 = (x + 5)^2$$, porque $$25 = 5^2$$ y $$10x = 2 \cdot x \cdot 5$$; y $$4x^2 - 12x + 9 = (2x - 3)^2$$, porque $$4x^2 = (2x)^2$$, $$9 = 3^2$$ y $$12x = 2 \cdot 2x \cdot 3$$.

El segundo es la **diferencia de cuadrados**:

$$a^2 - b^2 = (a + b)(a - b)$$

Por ejemplo, $$x^2 - 9 = (x + 3)(x - 3)$$ y $$4x^2 - 25 = (2x + 5)(2x - 5)$$.

## Completar el cuadrado en un trinomio

En $$x^2 + bx + c$$, los dos primeros términos son el comienzo del cuadrado de $$x + \frac{b}{2}$$, porque $$\left(x + \frac{b}{2}\right)^2 = x^2 + bx + \left(\frac{b}{2}\right)^2$$. Para completarlo, se suma y se resta el cuadrado de la mitad del coeficiente de $$x$$.

Factoricemos $$x^2 + 6x + 5$$. La mitad de 6 es 3 y su cuadrado es 9; lo sumamos y lo restamos:

$$
\begin{aligned}
x^2 + 6x + 5 &= x^2 + 6x + 9 - 9 + 5 \\
&= (x + 3)^2 - 4
\end{aligned}
$$

Como $$4 = 2^2$$, es una diferencia de cuadrados con $$a = x + 3$$ y $$b = 2$$:

$$
\begin{aligned}
&(x + 3)^2 - 2^2 \\
&= \big[(x + 3) + 2\big]\big[(x + 3) - 2\big] \\
&= (x + 5)(x + 1)
\end{aligned}
$$

Si el primer término es un cuadrado como $$4x^2 = (2x)^2$$, se completa el cuadrado de $$2x + q$$, cuyo término central es $$4qx$$. En $$4x^2 + 4x - 15$$, el término central $$4x$$ indica que $$q = 1$$:

$$
\begin{aligned}
4x^2 + 4x - 15 &= 4x^2 + 4x + 1 - 1 - 15 \\
&= (2x + 1)^2 - 4^2 \\
&= (2x + 5)(2x - 3)
\end{aligned}
$$

Cuando el coeficiente de $$x$$ es impar aparecen fracciones, pero el procedimiento es el mismo. En $$x^2 + 3x + 2$$, la mitad de 3 es $$\frac{3}{2}$$:

$$
\begin{aligned}
&x^2 + 3x + 2 \\
&= \left(x + \tfrac{3}{2}\right)^2 - \tfrac{9}{4} + 2 \\
&= \left(x + \tfrac{3}{2}\right)^2 - \left(\tfrac{1}{2}\right)^2 \\
&= \left(x + \tfrac{3}{2} + \tfrac{1}{2}\right)\left(x + \tfrac{3}{2} - \tfrac{1}{2}\right) \\
&= (x + 2)(x + 1)
\end{aligned}
$$

### Factores irracionales

El término que queda no siempre es el cuadrado de un entero. En $$x^2 + 4x + 1$$:

$$
\begin{aligned}
&x^2 + 4x + 1 \\
&= x^2 + 4x + 4 - 4 + 1 \\
&= (x + 2)^2 - 3
\end{aligned}
$$

El 3 no es un cuadrado perfecto, pero es el cuadrado de $$\sqrt{3}$$, así que la diferencia de cuadrados sigue funcionando:

$$
\begin{aligned}
&x^2 + 4x + 1 \\
&= (x + 2)^2 - \left(\sqrt{3}\right)^2 \\
&= \left(x + 2 + \sqrt{3}\right)\left(x + 2 - \sqrt{3}\right)
\end{aligned}
$$

Este trinomio no se puede factorizar con números enteros, como explica el artículo de [inspección](/articulos/fact-inspeccion#cuándo-no-se-puede), pero sí con números reales.

### Cuando queda una suma

Si al completar el cuadrado queda una suma, la expresión no se puede factorizar con números reales. En $$x^2 + 6x + 13$$:

$$
\begin{aligned}
&x^2 + 6x + 13 \\
&= x^2 + 6x + 9 - 9 + 13 \\
&= (x + 3)^2 + 4
\end{aligned}
$$

Como un cuadrado nunca es negativo, $$(x + 3)^2 + 4$$ vale al menos 4: nunca es cero, así que no tiene factores de primer grado con coeficientes reales.

Completar el cuadrado funciona con cualquier trinomio de segundo grado; de hecho, es el razonamiento con el que se deduce la fórmula general de la ecuación cuadrática.

## Sumar y restar el término central

En algunas expresiones de cuarto grado, los extremos son cuadrados pero falta el término central. Es el caso de $$x^4 + 4$$, que no tiene factor común ni se puede factorizar por inspección. Sus extremos son $$x^4 = (x^2)^2$$ y $$4 = 2^2$$, y el trinomio cuadrado perfecto con esos extremos es $$(x^2 + 2)^2 = x^4 + 4x^2 + 4$$. Sumamos y restamos el término que falta, $$4x^2$$, que es el cuadrado de $$2x$$:

$$
\begin{aligned}
x^4 + 4 &= x^4 + 4x^2 + 4 - 4x^2 \\
&= (x^2 + 2)^2 - (2x)^2 \\
&= (x^2 + 2x + 2)(x^2 - 2x + 2)
\end{aligned}
$$

Lo mismo ocurre cuando el término central existe pero no es el que el cuadrado necesita. En $$x^4 + x^2y^2 + y^4$$, el cuadrado $$(x^2 + y^2)^2$$ tiene término central $$2x^2y^2$$: falta $$x^2y^2$$, que es el cuadrado de $$xy$$.

$$
\begin{aligned}
&x^4 + x^2y^2 + y^4 \\
&= x^4 + 2x^2y^2 + y^4 - x^2y^2 \\
&= (x^2 + y^2)^2 - (xy)^2 \\
&= (x^2 + xy + y^2)(x^2 - xy + y^2)
\end{aligned}
$$

La clave es que el término que se suma y se resta sea un cuadrado perfecto; si no lo es, como en $$x^4 + 1 = (x^2 + 1)^2 - 2x^2$$, la diferencia de cuadrados produce coeficientes irracionales. Los factores obtenidos ya no se pueden factorizar con números reales: como trinomios en $$x$$, su discriminante es negativo.

## Errores comunes

**Olvidar restar lo que se suma.** $$x^2 + 6x + 5$$ no es igual a $$x^2 + 6x + 9 = (x + 3)^2$$: hay que restar el 9 que se agregó, $$x^2 + 6x + 5 = (x + 3)^2 - 4$$.

**Usar el coeficiente en lugar de su mitad.** Para completar $$x^2 + 6x$$ se suma $$\left(\frac{6}{2}\right)^2 = 9$$, no $$6^2 = 36$$.

**Equivocarse con el signo.** En $$x^2 - 8x$$ se completa $$(x - 4)^2 = x^2 - 8x + 16$$, no $$(x + 4)^2$$.

**Confundir una suma de cuadrados con una diferencia.** $$x^2 - 9 = (x + 3)(x - 3)$$, pero $$x^2 + 9$$ no se puede factorizar con números reales.

## Ejercicios

Factoriza completamente cada expresión, o explica por qué no se puede con números reales.

1. $$x^2 + 8x + 7$$
2. $$x^2 - 10x + 16$$
3. $$x^2 + 2x - 24$$
4. $$9x^2 + 6x - 8$$
5. $$4x^2 - 12x + 5$$
6. $$x^2 - 6x + 4$$
7. $$x^2 + 2x + 5$$
8. $$x^4 + 64$$
9. $$x^4 + 3x^2 + 4$$
10. $$4x^4 + 1$$

<details class="post-references" markdown="1">
<summary class="post-references__toggle">Ver las soluciones</summary>

1. $$\begin{aligned} &x^2 + 8x + 7 \\ &= (x + 4)^2 - 9 \\ &= (x + 7)(x + 1) \end{aligned}$$
2. $$\begin{aligned} &x^2 - 10x + 16 \\ &= (x - 5)^2 - 9 \\ &= (x - 2)(x - 8) \end{aligned}$$
3. $$\begin{aligned} &x^2 + 2x - 24 \\ &= (x + 1)^2 - 25 \\ &= (x + 6)(x - 4) \end{aligned}$$
4. $$\begin{aligned} &9x^2 + 6x - 8 \\ &= (3x + 1)^2 - 9 \\ &= (3x + 4)(3x - 2) \end{aligned}$$
5. $$\begin{aligned} &4x^2 - 12x + 5 \\ &= (2x - 3)^2 - 4 \\ &= (2x - 1)(2x - 5) \end{aligned}$$
6. $$\begin{aligned} &x^2 - 6x + 4 \\ &= (x - 3)^2 - 5 \\ &= \left(x - 3 + \sqrt{5}\right)\left(x - 3 - \sqrt{5}\right) \end{aligned}$$
7. $$x^2 + 2x + 5 = (x + 1)^2 + 4$$ es una suma: no se puede factorizar con números reales.
8. $$\begin{aligned} &x^4 + 64 \\ &= (x^2 + 8)^2 - (4x)^2 \\ &= (x^2 + 4x + 8)(x^2 - 4x + 8) \end{aligned}$$
9. $$\begin{aligned} &x^4 + 3x^2 + 4 \\ &= (x^2 + 2)^2 - x^2 \\ &= (x^2 + x + 2)(x^2 - x + 2) \end{aligned}$$
10. $$\begin{aligned} &4x^4 + 1 \\ &= (2x^2 + 1)^2 - (2x)^2 \\ &= (2x^2 + 2x + 1)(2x^2 - 2x + 1) \end{aligned}$$

</details>

¿Quieres más práctica? En nuestro [generador de ejercicios de factorización](/recursos/practica-factorizacion/#completar-cuadrados) puedes completar cuadrados en ejercicios generados al azar, en varios niveles de dificultad, con su solución paso a paso.

## Bibliografía consultada

{% bibliography --file factoring --cited %}
