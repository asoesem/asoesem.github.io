---
layout: post
title: "Factorización por factor común"
description: "Cómo factorizar por factor común: la propiedad distributiva al revés, el máximo común divisor y el menor exponente, factores negativos, fraccionarios y polinómicos, factorización por agrupación, errores comunes y ejercicios con soluciones."
subtitle: "El primer método que conviene intentar al factorizar: reconocer lo que todos los términos tienen en común y extraerlo."
seo_title: "Factor común: qué es y cómo factorizar, con ejercicios resueltos"
seo_description: "Qué es el factor común y cómo factorizar un polinomio extrayéndolo: máximo común divisor, menor exponente, agrupación y ejercicios resueltos."
date: 2024-04-04T11:00:00-06:00
last_modified_at: 2026-12-01T12:00:00-06:00
author: axell
image: '/images/144.png'
tags: [precálculo, factorización]
keywords: [factor común, factorización de polinomios, máximo común divisor, propiedad distributiva, factorización por agrupación, ejercicios resueltos]
commissions: [cofoma]
archive: true
toc: true
practice: /recursos/practica-factorizacion/#factor-comun
featured: true
---

El **factor común** de una expresión algebraica es un número, una variable o una expresión que divide a todos sus términos, y factorizar por factor común consiste en extraerlo: en $$6x + 12$$, el 6 es un factor común, y $$6x + 12 = 6(x + 2)$$. En general, factorizar es reescribir una expresión como un producto, así como el número 12 puede escribirse como $$4 \cdot 3$$. El objetivo es representar un polinomio como el producto de otros más simples {% cite precalc2019 --file factoring %}, lo que permite simplificar fracciones algebraicas, resolver ecuaciones y descubrir la estructura que una expresión esconde. De todos los métodos de factorización, el del factor común es el más sencillo y el primero que conviene intentar siempre.

## La propiedad distributiva al revés

La propiedad distributiva establece que

$$a(b + c) = ab + ac$$

Factorizar por factor común es aplicar esta propiedad en sentido inverso:

$$ab + ac = a(b + c)$$

En general, si cada término de una suma $$A_1 + A_2 + \cdots + A_n$$ puede escribirse como el producto de un mismo factor $$F$$ por otra expresión, $$A_i = F \cdot B_i$$, entonces

$$
\begin{aligned}
&A_1 + A_2 + \cdots + A_n \\
&= F(B_1 + B_2 + \cdots + B_n)
\end{aligned}
$$

y decimos que $$F$$ es un **factor común** de la expresión.

## Cómo encontrar el factor común

Para que la factorización sea completa, buscamos el **mayor** factor común posible:

1. **La parte numérica** es el máximo común divisor (MCD) de los coeficientes.
2. **La parte literal** está formada por las variables que aparecen en *todos* los términos, cada una elevada al **menor** exponente con que aparece.
3. **Lo que queda dentro del paréntesis** se obtiene dividiendo cada término entre el factor común.

Siempre se puede comprobar el resultado multiplicando: al aplicar la propiedad distributiva al resultado, debe obtenerse la expresión original.

## Factor común numérico

Factoricemos $$18x + 24$$. Para hallar el MCD de 18 y 24, descomponemos ambos números en factores primos:

$$18 = 2 \cdot 3^2 \qquad 24 = 2^3 \cdot 3$$

El MCD es el producto de los factores primos comunes con su menor exponente: $$2 \cdot 3 = 6$$. Al dividir cada término entre 6 obtenemos $$3x$$ y $$4$$, así que

$$18x + 24 = 6(3x + 4)$$

## Factor común con variables y exponentes

Cuando una variable aparece en todos los términos, se extrae con el menor de sus exponentes. Por ejemplo, en $$zx^3 + yx^5$$ ambos términos contienen al menos $$x^3 = x \cdot x \cdot x$$, de modo que

$$zx^3 + yx^5 = x^3(z + yx^2)$$

Las variables $$z$$ y $$y$$ no forman parte del factor común, porque cada una aparece en un solo término.

Veamos un caso con coeficientes y varias variables: $$12x^4y^3 + 18x^2y^5$$.

* El MCD de 12 y 18 es 6.
* Entre $$x^4$$ y $$x^2$$, el menor exponente es 2: tomamos $$x^2$$.
* Entre $$y^3$$ e $$y^5$$, el menor exponente es 3: tomamos $$y^3$$.

El factor común es $$6x^2y^3$$. Al dividir cada término entre él:

$$\frac{12x^4y^3}{6x^2y^3} = 2x^2 \qquad \frac{18x^2y^5}{6x^2y^3} = 3y^2$$

Por lo tanto,

$$12x^4y^3 + 18x^2y^5 = 6x^2y^3(2x^2 + 3y^2)$$

Con el mismo procedimiento:

$$
\begin{aligned}
&8x^6y^5z^7 + 16x^3y^7z^4 \\
&= 8x^3y^5z^4(x^3z^3 + 2y^2)
\end{aligned}
$$

## Factor común negativo

Cuando el primer término es negativo, suele convenir extraer el factor común con signo negativo, para que el polinomio dentro del paréntesis empiece con un término positivo. Al hacerlo, cambian los signos de todos los términos que quedan dentro:

$$
\begin{aligned}
&-5x^3 + 10x^2 - 15x \\
&= -5x(x^2 - 2x + 3)
\end{aligned}
$$

Para comprobarlo, basta multiplicar: $$-5x \cdot x^2 = -5x^3$$, $$-5x \cdot (-2x) = 10x^2$$ y $$-5x \cdot 3 = -15x$$.

## Factor común fraccionario

El factor común también puede ser una fracción. En $$\frac{3}{4}x^2 + \frac{9}{8}x$$, ambos coeficientes son múltiplos de $$\frac{3}{8}$$, pues $$\frac{3}{4} = 2 \cdot \frac{3}{8}$$ y $$\frac{9}{8} = 3 \cdot \frac{3}{8}$$. Además, ambos términos contienen $$x$$. Entonces

$$\frac{3}{4}x^2 + \frac{9}{8}x = \frac{3}{8}x(2x + 3)$$

## Factor común polinómico

A veces lo que se repite no es un número ni una variable, sino un polinomio completo. En la expresión

$$(x + 2)(x - 5) + 3(x + 2)$$

ambos términos contienen el binomio $$(x + 2)$$, que podemos extraer como cualquier otro factor:

$$
\begin{aligned}
&(x + 2)(x - 5) + 3(x + 2) \\
&= (x + 2)\big[(x - 5) + 3\big] \\
&= (x + 2)(x - 2)
\end{aligned}
$$

## Factorización por agrupación

Cuando no hay un factor común en todos los términos, a veces se pueden agrupar de manera que cada grupo tenga su propio factor común y, después, aparezca un factor común polinómico. Por ejemplo:

$$
\begin{aligned}
&ax + ay + bx + by \\
&= (ax + ay) + (bx + by) \\
&= a(x + y) + b(x + y) \\
&= (x + y)(a + b)
\end{aligned}
$$

El mismo procedimiento funciona con coeficientes y exponentes:

$$
\begin{aligned}
&6x^2 - 9xy + 4x - 6y \\
&= (6x^2 - 9xy) + (4x - 6y) \\
&= 3x(2x - 3y) + 2(2x - 3y) \\
&= (2x - 3y)(3x + 2)
\end{aligned}
$$

La clave está en agrupar los términos de modo que, después de factorizar cada grupo, quede el mismo binomio en ambos. Si no ocurre, conviene probar otra agrupación.

## Para qué sirve

Extraer el factor común suele ser el primer paso para resolver otros problemas. Por ejemplo, permite **simplificar fracciones algebraicas**:

$$
\begin{aligned}
\frac{12x^2y - 18xy^2}{6xy} &= \frac{6xy(2x - 3y)}{6xy} \\
&= 2x - 3y
\end{aligned}
$$

siempre que $$x \neq 0$$ y $$y \neq 0$$.

También permite **resolver ecuaciones**. Si un producto es cero, alguno de sus factores debe ser cero. Así, para resolver $$5x^3 - 10x^2 = 0$$ factorizamos:

$$5x^2(x - 2) = 0$$

de donde $$5x^2 = 0$$ o $$x - 2 = 0$$; es decir, $$x = 0$$ o $$x = 2$$.

## Errores comunes

**No extraer el mayor factor común.** Escribir $$12x + 8 = 2(6x + 4)$$ no es incorrecto, pero la factorización está incompleta, porque $$6x + 4$$ todavía tiene el factor común 2. Lo completo es $$12x + 8 = 4(3x + 2)$$. Del mismo modo, $$6x + 9 = 6(x + 1.5)$$ es cierto, pero no es una factorización útil: el factor común de 6 y 9 es 3, y $$6x + 9 = 3(2x + 3)$$.

**Olvidar dividir cada término.** El factor común debe dividir a todos los términos, y dentro del paréntesis quedan los cocientes. Escribir $$12x + 8 = 4(12x + 8)$$ es un error: al multiplicar se obtiene $$48x + 32$$.

**Olvidar el 1.** Cuando un término coincide exactamente con el factor común, en el paréntesis queda un 1, no un cero ni nada: $$3x^2 + 3x = 3x(x + 1)$$, y no $$3x(x)$$.

**No factorizar completamente.** Después de extraer el factor común, la expresión que queda puede admitir otro método de factorización. Por ejemplo, $$2x^2 - 8 = 2(x^2 - 4)$$, pero $$x^2 - 4$$ es una diferencia de cuadrados, así que la factorización completa es $$2(x - 2)(x + 2)$$.

## Ejercicios

Factoriza completamente cada expresión.

1. $$8x + 12$$
2. $$15a^2 + 25a$$
3. $$18m^3n^2 - 12m^2n$$
4. $$7x^2y - 14xy^2 + 21xy$$
5. $$\frac{3}{5}x^2 + \frac{9}{10}x$$
6. $$(x + 3)(x - 2) - 5(x + 3)$$
7. $$4x^3 - 12x^2 + 9x - 27$$
8. $$6a^2b - 9ab^2 + 12a - 18b$$
9. $$10x^4y^3 - 15x^3y^5 + 25x^2y^3$$
10. $$3(x - 2)^3 - 6(x - 2)^2 + 9(x - 2)$$

<details class="post-references" markdown="1">
<summary class="post-references__toggle">Ver las soluciones</summary>

1. $$4(2x + 3)$$
2. $$5a(3a + 5)$$
3. $$6m^2n(3mn - 2)$$
4. $$7xy(x - 2y + 3)$$
5. $$\frac{3}{10}x(2x + 3)$$
6. El factor común es el binomio $$x + 3$$:

   $$\begin{aligned} &(x + 3)(x - 2) - 5(x + 3) \\ &= (x + 3)\big[(x - 2) - 5\big] \\ &= (x + 3)(x - 7) \end{aligned}$$

7. Por agrupación:

   $$\begin{aligned} &4x^3 - 12x^2 + 9x - 27 \\ &= 4x^2(x - 3) + 9(x - 3) \\ &= (x - 3)(4x^2 + 9) \end{aligned}$$

8. Primero el factor común 3, luego agrupación:

   $$\begin{aligned} &6a^2b - 9ab^2 + 12a - 18b \\ &= 3(2a^2b - 3ab^2 + 4a - 6b) \\ &= 3\big[ab(2a - 3b) + 2(2a - 3b)\big] \\ &= 3(2a - 3b)(ab + 2) \end{aligned}$$

9. $$5x^2y^3(2x^2 - 3xy^2 + 5)$$
10. El factor común es $$3(x - 2)$$:

    $$\begin{aligned} &3(x - 2)^3 - 6(x - 2)^2 + 9(x - 2) \\ &= 3(x - 2)\big[(x - 2)^2 - 2(x - 2) + 3\big] \\ &= 3(x - 2)(x^2 - 6x + 11) \end{aligned}$$


</details>

¿Quieres más práctica? Nuestro [generador de ejercicios de factorización](/recursos/practica-factorizacion/#factor-comun) crea ejercicios de factor común al azar, en varios niveles de dificultad, y muestra su solución paso a paso.

## Bibliografía consultada

{% bibliography --file factoring --cited %}
