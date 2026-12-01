---
layout: post
title: "Factorización por cambio de variable"
description: "Cómo factorizar por cambio de variable: sustituir por u la expresión que se repite, factorizar el trinomio en u, regresar a la variable original y seguir factorizando. Expresiones bicuadradas, binomios y trinomios que se repiten, coeficiente principal distinto de 1, errores comunes y ejercicios con soluciones."
subtitle: "Cuando una expresión se repite, llamarla u convierte un polinomio de aspecto difícil en un trinomio de segundo grado que ya sabemos factorizar."
date: 2025-03-07T20:00:00-06:00
last_modified_at: 2026-12-01T12:00:00-06:00
author: edalorzo
image: '/images/147.png'
tags: [precálculo, factorización]
keywords: [cambio de variable, sustitución, polinomios bicuadrados, factorización de polinomios, diferencia de cuadrados, ejercicios resueltos]
commissions: [cofoma]
archive: true
toc: true
practice: /recursos/practica-factorizacion/#cambio-de-variable
---

A primera vista, $$x^4 - 5x^2 + 4$$ no se parece a nada conocido: es de cuarto grado, y los métodos que hemos visto en esta serie trabajan con trinomios de segundo grado. Pero si observamos que $$x^4 = (x^2)^2$$, la expresión es $$(x^2)^2 - 5(x^2) + 4$$: un trinomio de segundo grado en el que el papel de la variable lo juega $$x^2$$. El cambio de variable consiste en hacer explícita esa observación, llamando $$u$$ a la expresión que se repite, para factorizar con los métodos que ya conocemos {% cite precalc2019 --file factoring %}.

## El procedimiento

1. **Identificar la expresión que se repite** y llamarla $$u$$. Las señales más comunes son un término cuyo exponente es el doble del de otro ($$x^4$$ y $$x^2$$, $$x^8$$ y $$x^4$$) y un binomio o trinomio que aparece varias veces.

   El nombre $$u$$ es solo una costumbre: sirve cualquier letra, siempre que no aparezca ya en la expresión ni se preste a confusión con otra (por ejemplo, $$a$$, $$b$$ y $$c$$ suelen reservarse para los coeficientes). En este artículo usamos $$u$$.
2. **Factorizar el trinomio en $$u$$** por [inspección](/articulos/fact-inspeccion): buscando dos números con la suma y el producto adecuados o, si el coeficiente principal no es 1, con el [método ac](/articulos/fact-inspeccion#trinomios-de-la-forma-ax--bx--c) que se explica en ese mismo artículo.
3. **Regresar a la variable original**, sustituyendo $$u$$ por la expresión que representa.
4. **Seguir factorizando**: los factores que resultan a menudo son diferencias de cuadrados o trinomios que se pueden factorizar a su vez.

## Expresiones bicuadradas

Una expresión de la forma $$x^4 + bx^2 + c$$ se llama bicuadrada. Factoricemos $$x^4 - 5x^2 + 4$$. Con $$u = x^2$$, se convierte en $$u^2 - 5u + 4$$. Buscamos dos números con producto 4 y suma $$-5$$: son $$-1$$ y $$-4$$, así que

$$u^2 - 5u + 4 = (u - 1)(u - 4)$$

Al regresar a $$x$$ obtenemos $$(x^2 - 1)(x^2 - 4)$$. La factorización todavía no está completa: los dos factores son [diferencias de cuadrados](/articulos/fact-completar-cuadrados#dos-productos-notables). Por lo tanto,

$$
\begin{aligned}
&x^4 - 5x^2 + 4 \\
&= (x - 1)(x + 1)(x - 2)(x + 2)
\end{aligned}
$$

No siempre todos los factores siguen factorizándose. En $$x^4 + x^2 - 2$$, con $$u = x^2$$:

$$
\begin{aligned}
&x^4 + x^2 - 2 \\
&= u^2 + u - 2 \\
&= (u + 2)(u - 1) \\
&= (x^2 + 2)(x^2 - 1) \\
&= (x^2 + 2)(x - 1)(x + 1)
\end{aligned}
$$

El factor $$x^2 + 2$$ es una suma: no se puede factorizar con números reales.

El mismo razonamiento sirve con otros exponentes. En $$x^8 - 17x^4 + 16$$, con $$u = x^4$$, el trinomio $$u^2 - 17u + 16 = (u - 1)(u - 16)$$ da $$(x^4 - 1)(x^4 - 16)$$, y cada factor es una diferencia de cuadrados que produce otra:

$$
\begin{aligned}
&x^8 - 17x^4 + 16 \\
&= (x^4 - 1)(x^4 - 16) \\
&= (x^2 + 1)(x^2 - 1)(x^2 + 4)(x^2 - 4) \\
&= (x^2 + 1)(x - 1)(x + 1) \\
&\phantom{=} \cdot (x^2 + 4)(x - 2)(x + 2)
\end{aligned}
$$

### Con coeficiente principal distinto de 1

Si el coeficiente de $$x^4$$ no es 1, el trinomio en $$u$$ se factoriza con el [método ac](/articulos/fact-inspeccion#trinomios-de-la-forma-ax--bx--c) del artículo de inspección. En $$4x^4 - 5x^2 + 1$$, con $$u = x^2$$, el trinomio $$4u^2 - 5u + 1$$ tiene $$ac = 4$$; los números con producto 4 y suma $$-5$$ son $$-4$$ y $$-1$$:

$$
\begin{aligned}
4u^2 - 5u + 1 &= 4u^2 - 4u - u + 1 \\
&= 4u(u - 1) - (u - 1) \\
&= (u - 1)(4u - 1)
\end{aligned}
$$

Al regresar, $$(x^2 - 1)(4x^2 - 1)$$, y como $$4x^2 - 1 = (2x)^2 - 1^2$$:

$$
\begin{aligned}
&4x^4 - 5x^2 + 1 \\
&= (x - 1)(x + 1)(2x - 1)(2x + 1)
\end{aligned}
$$

## Un binomio que se repite

En $$(x + 1)^2 - 5(x + 1) + 6$$ se repite el binomio $$x + 1$$. Con $$u = x + 1$$, la expresión es $$u^2 - 5u + 6 = (u - 2)(u - 3)$$. Al regresar hay que simplificar cada paréntesis:

$$
\begin{aligned}
&(x + 1)^2 - 5(x + 1) + 6 \\
&= (x + 1 - 2)(x + 1 - 3) \\
&= (x - 1)(x - 2)
\end{aligned}
$$

Sin el cambio de variable habría que desarrollar el cuadrado, reducir términos semejantes y factorizar $$x^2 - 3x + 2$$; con él, el trabajo se hace directamente sobre la estructura de la expresión.

A veces, al simplificar, uno de los factores se reduce a un monomio. En $$(x^2 + 1)^2 - 3(x^2 + 1) + 2$$, con $$u = x^2 + 1$$:

$$
\begin{aligned}
&(x^2 + 1)^2 - 3(x^2 + 1) + 2 \\
&= (u - 1)(u - 2) \\
&= (x^2 + 1 - 1)(x^2 + 1 - 2) \\
&= x^2(x^2 - 1) \\
&= x^2(x - 1)(x + 1)
\end{aligned}
$$

## Un trinomio que se repite

Cuando lo que se repite es un trinomio, el cambio de variable produce factores que suelen factorizarse otra vez por inspección. En $$(x^2 - 2x)^2 - 11(x^2 - 2x) + 24$$, con $$u = x^2 - 2x$$, el trinomio $$u^2 - 11u + 24 = (u - 3)(u - 8)$$ da

$$
\begin{aligned}
&(x^2 - 2x - 3)(x^2 - 2x - 8) \\
&= (x + 1)(x - 3)(x + 2)(x - 4)
\end{aligned}
$$

porque $$x^2 - 2x - 3 = (x + 1)(x - 3)$$ y $$x^2 - 2x - 8 = (x + 2)(x - 4)$$.

## Errores comunes

**Olvidar regresar a la variable original.** $$(u - 1)(u - 4)$$ no es la factorización de $$x^4 - 5x^2 + 4$$: hay que sustituir $$u$$ de nuevo.

**Detenerse demasiado pronto.** $$(x^2 - 1)(x^2 - 4)$$ todavía se puede factorizar; la respuesta completa es $$(x - 1)(x + 1)(x - 2)(x + 2)$$.

**Sustituir mal las potencias.** Si $$u = x^2$$, entonces $$x^4 = u^2$$, no $$u^4$$; y si $$u = x^4$$, entonces $$x^8 = u^2$$.

**No simplificar al regresar.** $$(x + 1 - 2)(x + 1 - 3)$$ es correcto, pero la respuesta debe escribirse como $$(x - 1)(x - 2)$$.

## Ejercicios

Factoriza completamente cada expresión.

1. $$x^4 - 10x^2 + 9$$
2. $$x^4 + 3x^2 - 4$$
3. $$(x - 1)^2 - 4(x - 1) + 3$$
4. $$x^4 - 13x^2 + 36$$
5. $$(2x + 3)^2 - 7(2x + 3) + 12$$
6. $$4x^4 - 17x^2 + 4$$
7. $$x^4 + 5x^2 + 4$$
8. $$(x^2 + x)^2 - 8(x^2 + x) + 12$$
9. $$x^8 - 82x^4 + 81$$
10. $$(x^2 - 2x)^2 - 2(x^2 - 2x) - 3$$

<details class="post-references" markdown="1">
<summary class="post-references__toggle">Ver las soluciones</summary>

1. Con $$u = x^2$$:

   $$\begin{aligned} &x^4 - 10x^2 + 9 \\ &= (u - 1)(u - 9) \\ &= (x^2 - 1)(x^2 - 9) \\ &= (x - 1)(x + 1)(x - 3)(x + 3) \end{aligned}$$

2. Con $$u = x^2$$:

   $$\begin{aligned} &x^4 + 3x^2 - 4 \\ &= (u + 4)(u - 1) \\ &= (x^2 + 4)(x^2 - 1) \\ &= (x^2 + 4)(x - 1)(x + 1) \end{aligned}$$

3. Con $$u = x - 1$$:

   $$\begin{aligned} &(x - 1)^2 - 4(x - 1) + 3 \\ &= (u - 1)(u - 3) \\ &= (x - 1 - 1)(x - 1 - 3) \\ &= (x - 2)(x - 4) \end{aligned}$$

4. Con $$u = x^2$$:

   $$\begin{aligned} &x^4 - 13x^2 + 36 \\ &= (u - 4)(u - 9) \\ &= (x^2 - 4)(x^2 - 9) \\ &= (x - 2)(x + 2)(x - 3)(x + 3) \end{aligned}$$

5. Con $$u = 2x + 3$$:

   $$\begin{aligned} &(2x + 3)^2 - 7(2x + 3) + 12 \\ &= (u - 3)(u - 4) \\ &= (2x + 3 - 3)(2x + 3 - 4) \\ &= 2x(2x - 1) \end{aligned}$$

6. Con $$u = x^2$$ y el método ac ($$ac = 16$$, números $$-16$$ y $$-1$$):

   $$\begin{aligned} &4x^4 - 17x^2 + 4 \\ &= (4u - 1)(u - 4) \\ &= (4x^2 - 1)(x^2 - 4) \\ &= (2x - 1)(2x + 1)(x - 2)(x + 2) \end{aligned}$$

7. Con $$u = x^2$$. Ambos factores son sumas, así que no se pueden factorizar más con números reales:

   $$\begin{aligned} &x^4 + 5x^2 + 4 \\ &= (u + 1)(u + 4) \\ &= (x^2 + 1)(x^2 + 4) \end{aligned}$$

8. Con $$u = x^2 + x$$:

   $$\begin{aligned} &(x^2 + x)^2 - 8(x^2 + x) + 12 \\ &= (u - 2)(u - 6) \\ &= (x^2 + x - 2)(x^2 + x - 6) \\ &= (x + 2)(x - 1)(x + 3)(x - 2) \end{aligned}$$

9. Con $$u = x^4$$:

   $$\begin{aligned} &x^8 - 82x^4 + 81 \\ &= (u - 1)(u - 81) \\ &= (x^4 - 1)(x^4 - 81) \\ &= (x^2 + 1)(x - 1)(x + 1) \\ &\phantom{=} \cdot (x^2 + 9)(x - 3)(x + 3) \end{aligned}$$

10. Con $$u = x^2 - 2x$$:

    $$\begin{aligned} &(x^2 - 2x)^2 - 2(x^2 - 2x) - 3 \\ &= (u - 3)(u + 1) \\ &= (x^2 - 2x - 3)(x^2 - 2x + 1) \\ &= (x + 1)(x - 3)(x - 1)^2 \end{aligned}$$

</details>

¿Quieres más práctica? En nuestro [generador de ejercicios de factorización](/recursos/practica-factorizacion/#cambio-de-variable) puedes resolver ejercicios de cambio de variable generados al azar, en varios niveles de dificultad, con su solución paso a paso.

## Bibliografía consultada

{% bibliography --file factoring --cited %}
