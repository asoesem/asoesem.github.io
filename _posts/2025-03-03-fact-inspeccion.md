---
layout: post
title: "Factorización por inspección"
description: "Cómo factorizar trinomios de segundo grado por inspección: dos números con una suma y un producto dados, la regla de los signos, el método ac con agrupación, trinomios con dos variables, cuándo un trinomio no se puede factorizar, errores comunes y ejercicios con soluciones."
subtitle: "Para factorizar un trinomio de segundo grado basta con encontrar dos números cuya suma y cuyo producto coincidan con sus coeficientes."
date: 2025-03-03T11:00:00-06:00
last_modified_at: 2026-12-01T12:00:00-06:00
author: edalorzo
image: '/images/145.png'
tags: [precálculo, factorización]
keywords: [factorización por inspección, trinomio de segundo grado, método ac, suma y producto, factorización por agrupación, ejercicios resueltos]
commissions: [cofoma]
archive: true
toc: true
practice: /recursos/practica-factorizacion/#inspeccion
---

Para factorizar $$x^2 + 5x + 6$$ basta con encontrar dos números que multiplicados den 6 y sumados den 5. Son 2 y 3, así que $$x^2 + 5x + 6 = (x + 2)(x + 3)$$. En eso consiste factorizar por inspección: reconocer, a partir de los coeficientes de un trinomio de segundo grado, los binomios que lo producen {% cite precalc2019 --file factoring %}. Con práctica, en muchos casos los números se ven casi de inmediato; cuando no, el método ofrece un procedimiento ordenado para encontrarlos. Después de extraer el [factor común](/articulos/factorizacion-por-factor-comun), es el método más usado para factorizar trinomios.

## Por qué funciona

Al multiplicar dos binomios de la forma $$(x + m)(x + n)$$ se obtiene

$$
\begin{aligned}
&(x + m)(x + n) \\
&= x^2 + nx + mx + mn \\
&= x^2 + (m + n)x + mn
\end{aligned}
$$

El coeficiente de $$x$$ es la **suma** $$m + n$$ y el término independiente es el **producto** $$mn$$. Por lo tanto, para factorizar un trinomio $$x^2 + bx + c$$ buscamos dos números $$m$$ y $$n$$ tales que

$$m + n = b \qquad m \cdot n = c$$

y entonces $$x^2 + bx + c = (x + m)(x + n)$$.

## Trinomios de la forma x² + bx + c

Factoricemos $$x^2 + 7x + 12$$. Buscamos dos números cuyo producto sea 12 y cuya suma sea 7. En lugar de adivinar, conviene recorrer en orden las parejas de factores de 12 y calcular su suma:

| Números | Suma |
| :---: | :---: |
| 1 y 12 | 13 |
| 2 y 6 | 8 |
| 3 y 4 | 7 |

Los números son 3 y 4, así que

$$x^2 + 7x + 12 = (x + 3)(x + 4)$$

Si existe una pareja con la suma y el producto buscados, es única; por eso, en cuanto aparece, la búsqueda termina. Y siempre se puede comprobar el resultado multiplicando:

$$
\begin{aligned}
&(x + 3)(x + 4) \\
&= x^2 + 4x + 3x + 12 \\
&= x^2 + 7x + 12
\end{aligned}
$$

### La regla de los signos

Antes de listar parejas conviene decidir sus signos, lo que reduce la búsqueda a la mitad:

* **Si el producto $$c$$ es positivo**, los dos números tienen el mismo signo, y es el signo de la suma $$b$$.
* **Si el producto $$c$$ es negativo**, los números tienen signos opuestos, y el de mayor valor absoluto tiene el signo de la suma $$b$$.

Por ejemplo, en $$x^2 - 7x + 10$$ el producto es positivo y la suma negativa, así que ambos números son negativos. Las parejas son $$-1$$ y $$-10$$, cuya suma es $$-11$$, y $$-2$$ y $$-5$$, cuya suma es $$-7$$. Por lo tanto,

$$x^2 - 7x + 10 = (x - 2)(x - 5)$$

En $$x^2 - 7x - 18$$, en cambio, el producto es negativo: los números tienen signos opuestos y, como la suma es negativa, el mayor en valor absoluto es el negativo.

| Números | Suma |
| :---: | :---: |
| 1 y −18 | −17 |
| 2 y −9 | −7 |
| 3 y −6 | −3 |

Los números son 2 y −9, así que

$$x^2 - 7x - 18 = (x + 2)(x - 9)$$

## Primero, el factor común

Antes de buscar números conviene extraer el factor común, si lo hay: los coeficientes quedan más pequeños y la factorización queda completa. Por ejemplo, en $$3x^2 - 3x - 36$$ todos los coeficientes son múltiplos de 3:

$$3x^2 - 3x - 36 = 3(x^2 - x - 12)$$

Para el trinomio del paréntesis buscamos dos números con producto $$-12$$ y suma $$-1$$: son 3 y $$-4$$. Entonces

$$3x^2 - 3x - 36 = 3(x + 3)(x - 4)$$

Si el coeficiente principal es negativo, conviene extraer $$-1$$, de modo que el trinomio del paréntesis empiece con $$x^2$$:

$$
\begin{aligned}
&-x^2 + 5x - 6 \\
&= -(x^2 - 5x + 6) \\
&= -(x - 2)(x - 3)
\end{aligned}
$$

## Trinomios de la forma ax² + bx + c

Cuando el coeficiente principal $$a$$ no es 1 (y no hay factor común que extraer), los números se buscan a partir del producto $$ac$$. Es el llamado **método ac**:

1. Calcular el producto $$ac$$ del coeficiente principal por el término independiente.
2. Buscar dos números $$r$$ y $$s$$ cuyo producto sea $$ac$$ y cuya suma sea $$b$$.
3. Reescribir el término central como $$rx + sx$$ y factorizar por [agrupación](/articulos/factorizacion-por-factor-comun#factorización-por-agrupación).

Factoricemos $$2x^2 + 7x + 3$$. El producto es $$ac = 2 \cdot 3 = 6$$, y los números con producto 6 y suma 7 son 1 y 6. Entonces

$$
\begin{aligned}
2x^2 + 7x + 3 &= 2x^2 + x + 6x + 3 \\
&= (2x^2 + x) + (6x + 3) \\
&= x(2x + 1) + 3(2x + 1) \\
&= (2x + 1)(x + 3)
\end{aligned}
$$

En $$6x^2 - 7x - 3$$, el producto es $$ac = 6 \cdot (-3) = -18$$ y buscamos dos números con ese producto y suma $$-7$$: como en el ejemplo de la sección anterior, son 2 y $$-9$$. Al agrupar, en el segundo grupo extraemos el factor con signo negativo para que quede el mismo binomio:

$$
\begin{aligned}
6x^2 - 7x - 3 &= 6x^2 + 2x - 9x - 3 \\
&= (6x^2 + 2x) + (-9x - 3) \\
&= 2x(3x + 1) - 3(3x + 1) \\
&= (3x + 1)(2x - 3)
\end{aligned}
$$

¿Por qué funciona? Si $$ax^2 + bx + c = (px + m)(qx + n)$$, al multiplicar se obtiene $$a = pq$$, $$b = pn + qm$$ y $$c = mn$$. Los números $$pn$$ y $$qm$$ suman $$b$$ y su producto es $$pn \cdot qm = pq \cdot mn = ac$$: son exactamente los que el método busca, y al agrupar reaparecen los dos binomios.

### Un atajo: probar combinaciones

Cuando los coeficientes son pequeños, a veces es más rápido probar directamente los binomios posibles y comprobar solo el término central. Para $$2x^2 + 7x + 3$$, los primeros términos deben ser $$2x$$ y $$x$$, y los últimos, 1 y 3:

* $$(2x + 1)(x + 3)$$ produce el término central $$6x + x = 7x$$, que es el buscado.
* $$(2x + 3)(x + 1)$$ produce $$2x + 3x = 5x$$, que no lo es.

El método ac, en cambio, funciona siempre, sin necesidad de adivinar.

## Trinomios con dos variables

El mismo razonamiento sirve cuando aparece una segunda variable, si se la trata como si fuera un número. En $$x^2 + 5xy + 6y^2$$ buscamos dos números con producto 6 y suma 5, que son 2 y 3; cada uno va acompañado de $$y$$:

$$x^2 + 5xy + 6y^2 = (x + 2y)(x + 3y)$$

## Cuándo no se puede

No todos los trinomios se pueden factorizar con coeficientes enteros. En $$x^2 + x + 1$$ buscamos dos números con producto 1 y suma 1, pero las únicas parejas posibles son 1 y 1, que suman 2, y $$-1$$ y $$-1$$, que suman $$-2$$. No hay factorización.

Para saberlo sin probar parejas hay un criterio: una vez extraído el factor común, el trinomio $$ax^2 + bx + c$$ se puede factorizar con coeficientes enteros si y solo si su **discriminante** $$b^2 - 4ac$$ es un cuadrado perfecto (0, 1, 4, 9, 16…). Por ejemplo:

* En $$x^2 + 7x + 12$$, $$b^2 - 4ac = 49 - 48 = 1$$, que es un cuadrado perfecto: se puede factorizar.
* En $$x^2 + x + 1$$, $$b^2 - 4ac = 1 - 4 = -3$$: no se puede.
* En $$x^2 + 4x + 1$$, $$b^2 - 4ac = 16 - 4 = 12$$, que no es un cuadrado perfecto: no se puede.

## Errores comunes

**Equivocarse con los signos.** En $$x^2 - 5x + 6$$, el producto es positivo y la suma negativa, así que ambos números son negativos: $$x^2 - 5x + 6 = (x - 2)(x - 3)$$, y no $$(x + 2)(x + 3)$$.

**Elegir una pareja que cumple solo una condición.** En $$x^2 + 8x + 12$$, los números 3 y 4 tienen producto 12, pero suman 7: $$(x + 3)(x + 4) = x^2 + 7x + 12$$. Los números correctos son 2 y 6. Comprobar multiplicando evita este error.

**Buscar el producto $$c$$ en lugar de $$ac$$.** En $$2x^2 + 7x + 3$$ no hay dos factores de 3 que sumen 7; los números deben tener producto $$ac = 6$$.

**Olvidar el factor común.** $$2x^2 + 10x + 12 = (2x + 4)(x + 3)$$ es cierto, pero la factorización no está completa, porque $$2x + 4 = 2(x + 2)$$. Lo completo es $$2(x + 2)(x + 3)$$.

## Ejercicios

Factoriza completamente cada expresión, o explica por qué no se puede.

1. $$x^2 + 8x + 15$$
2. $$x^2 - 6x + 8$$
3. $$x^2 + 2x - 15$$
4. $$x^2 - x - 12$$
5. $$2x^2 + 9x + 4$$
6. $$3x^2 - 7x + 2$$
7. $$2x^2 - x - 3$$
8. $$3x^2 + 2x - 8$$
9. $$6x^2 + 19x + 10$$
10. $$2x^2 - 2x - 24$$
11. $$x^2 - 2xy - 15y^2$$
12. $$x^2 + 3x + 5$$

<details class="post-references" markdown="1">
<summary class="post-references__toggle">Ver las soluciones</summary>

1. Números 3 y 5: $$(x + 3)(x + 5)$$
2. Números $$-2$$ y $$-4$$: $$(x - 2)(x - 4)$$
3. Números $$-3$$ y 5: $$(x - 3)(x + 5)$$
4. Números 3 y $$-4$$: $$(x + 3)(x - 4)$$
5. $$ac = 8$$, números 1 y 8:

   $$\begin{aligned} &2x^2 + 9x + 4 \\ &= 2x^2 + x + 8x + 4 \\ &= x(2x + 1) + 4(2x + 1) \\ &= (2x + 1)(x + 4) \end{aligned}$$

6. $$ac = 6$$, números $$-1$$ y $$-6$$:

   $$\begin{aligned} &3x^2 - 7x + 2 \\ &= 3x^2 - x - 6x + 2 \\ &= x(3x - 1) - 2(3x - 1) \\ &= (3x - 1)(x - 2) \end{aligned}$$

7. $$ac = -6$$, números 2 y $$-3$$:

   $$\begin{aligned} &2x^2 - x - 3 \\ &= 2x^2 + 2x - 3x - 3 \\ &= 2x(x + 1) - 3(x + 1) \\ &= (x + 1)(2x - 3) \end{aligned}$$

8. $$ac = -24$$, números $$-4$$ y 6:

   $$\begin{aligned} &3x^2 + 2x - 8 \\ &= 3x^2 - 4x + 6x - 8 \\ &= x(3x - 4) + 2(3x - 4) \\ &= (3x - 4)(x + 2) \end{aligned}$$

9. $$ac = 60$$, números 4 y 15:

   $$\begin{aligned} &6x^2 + 19x + 10 \\ &= 6x^2 + 4x + 15x + 10 \\ &= 2x(3x + 2) + 5(3x + 2) \\ &= (3x + 2)(2x + 5) \end{aligned}$$

10. Primero el factor común:

    $$\begin{aligned} &2x^2 - 2x - 24 \\ &= 2(x^2 - x - 12) \\ &= 2(x + 3)(x - 4) \end{aligned}$$

11. Números 3 y $$-5$$: $$(x + 3y)(x - 5y)$$
12. No se puede factorizar con coeficientes enteros: $$b^2 - 4ac = 9 - 20 = -11$$ no es un cuadrado perfecto.

</details>

¿Quieres más práctica? En nuestro [generador de ejercicios de factorización](/recursos/practica-factorizacion/#inspeccion) puedes resolver trinomios de inspección generados al azar, en varios niveles de dificultad, con su solución paso a paso.

## Bibliografía consultada

{% bibliography --file factoring --cited %}
