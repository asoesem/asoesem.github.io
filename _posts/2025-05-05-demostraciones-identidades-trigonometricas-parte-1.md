---
layout: post
title: "Demostraciones de identidades trigonométricas (parte 1)"
description: Demostraciones de las identidades pitagóricas, de ángulo doble, de reducción de potencia y de ángulo medio, a partir del círculo unitario.
date: 2025-05-05T16:00:00-06:00
last_modified_at: 2026-12-02T20:00:00-06:00
author: edalorzo
image: '/images/149.png'
tags: [trigonometría, demostraciones]
keywords: [identidades trigonométricas, círculo unitario, identidades pitagóricas, ángulo doble, reducción de potencia, demostraciones]
commissions: [cofoma]
toc: true
sen: true
estilos: [graficos/circulo]
---

En la enseñanza tradicional, las identidades trigonométricas suelen presentarse a los estudiantes como fórmulas a memorizar, sin detenerse en el razonamiento geométrico o histórico que las sustenta. Sin embargo, estas relaciones no surgieron de manera arbitraria: las identidades pitagóricas, de ángulo doble y de ángulo medio tienen un origen común en la interpretación de la circunferencia unitaria y en las demostraciones clásicas basadas en triángulos inscritos. Explorar el génesis de cada identidad —desde la ecuación fundamental $$\sin^2 \theta + \cos^2 \theta = 1$$, hasta las fórmulas para $$\sin 2\theta$$ y $$\cos 2\theta$$, y la deducción de las fórmulas de ángulo medio— no solo clarifica su sentido, sino que convierte el aprendizaje en un proceso lógico de derivación. De este modo, como estudiantes, y también como docentes, podremos generar identidades nuevas a partir de unas pocas relaciones elementales, reduciendo la dependencia de la memorización y fomentando una comprensión más profunda y flexible de su origen y su aplicación.

*¿Solo necesitas las fórmulas? Están todas, listas para copiar, en el [formulario de identidades trigonométricas]({{ site.baseurl }}/formulas/identidades-trigonometricas/).*

## Círculo unitario

Consideremos un círculo unitario (radio $$r=1$$) con centro en el origen $$\mathrm{O}=(0,0)$$ y un ángulo $$\theta$$ cuyo lado terminal lo corta en el punto $$\mathrm{P}$$, como en el siguiente círculo trigonométrico. Puedes mover el punto $$\mathrm{P}$$ para ver cómo cambian el seno, el coseno y la tangente.

{% include graficos/circulo-trigonometrico.html %}

El segmento $$\mathrm{\overline{OP}}$$ es un radio del círculo y por lo tanto su longitud es 1. Cuando $$\theta$$ es agudo, como al principio, se forma un triángulo $$\mathrm{\triangle{OQP}}$$, rectángulo en $$\mathrm{Q}$$, cuya hipotenusa es $$\mathrm{\overline{OP}}$$ y cuyos catetos miden $$x$$ y $$y$$, las coordenadas del punto $$\mathrm{P}$$.

Podemos sacar las siguientes conclusiones:

$$
\begin{align*}
\cos \theta &= \frac{x}{r} = \frac{x}{1} \implies \boxed{x = \cos \theta} \\[6pt]
\sin \theta &= \frac{y}{r} = \frac{y}{1} \implies \boxed{y = \sin \theta}
\end{align*}
$$

Es decir, el punto $$\mathrm{P}$$ es $$(\cos\theta, \sin\theta)$$: en el triángulo $$\mathrm{\triangle{OQP}}$$ que se forma dentro del círculo unitario, la longitud del cateto horizontal es el coseno del ángulo $$\theta$$, y la del cateto vertical, su seno.

Aunque lo dedujimos con un ángulo agudo, esta es precisamente la definición del seno y del coseno de un ángulo cualquiera: para todo $$\theta$$, $$\cos\theta$$ y $$\sin\theta$$ son las coordenadas del punto donde el lado terminal de $$\theta$$ corta al círculo unitario. Por eso, en el segundo cuadrante el coseno es negativo, en el tercero lo son ambos, y así sucesivamente. Las demás funciones se definen a partir de estas dos, donde el denominador no se anula:

$$
\begin{align*}
\tan\theta &= \frac{\sin\theta}{\cos\theta}, & \cot\theta &= \frac{\cos\theta}{\sin\theta}, \\[6pt]
\sec\theta &= \frac{1}{\cos\theta}, & \csc\theta &= \frac{1}{\sin\theta}.
\end{align*}
$$

En el círculo también aparece la tangente: el segmento $$\mathrm{\overline{RT}}$$, sobre la recta tangente al círculo en $$\mathrm{R}=(1,0)$$, mide $$\tan\theta$$. Los triángulos $$\mathrm{\triangle{OQP}}$$ y $$\mathrm{\triangle{ORT}}$$ son semejantes, así que $$\frac{\mathrm{RT}}{\mathrm{OR}} = \frac{\mathrm{QP}}{\mathrm{OQ}}$$, es decir, $$\mathrm{RT} = \frac{\sin\theta}{\cos\theta} = \tan\theta$$. De ahí viene su nombre.

Todas las identidades de este artículo valen para cualquier ángulo, siempre que sus dos lados estén definidos: las que contienen una tangente, una secante, una cosecante o una cotangente, o que dividen entre una función, excluyen los ángulos en que el denominador es cero. Lo indicamos en cada caso.

## Identidades pitagóricas

Consideremos ahora el teorema de Pitágoras:

$$
a^2 + b^2 = c^2
$$

donde $$a,b$$ son las longitudes de los catetos de un triángulo rectángulo y $$c$$ la de su hipotenusa.

En el triángulo $$\mathrm{\triangle{OQP}}$$ de la figura anterior, los catetos miden $$x$$ y $$y$$, y la hipotenusa mide $$r=1$$. Luego, el teorema se convierte en:

$$
x^2 + y^2 = 1
$$

Esta es también la ecuación del círculo unitario, que cumple cualquier punto $$(x,y)$$ del círculo, no solo los del primer cuadrante. Pero habíamos establecido que $$x=\cos \theta$$ y que $$y=\sin \theta$$; entonces, para cualquier ángulo $$\theta$$, lo siguiente también es verdad:

$$
\begin{equation}\label{eq:pit1}
\boxed{\cos^2 \theta + \sin^2 \theta = 1}
\end{equation}
$$

Basta con despejar la ecuación $$\eqref{eq:pit1}$$ para obtener algunas identidades pitagóricas interesantes:

$$
\begin{align}
\cos^2 \theta &= 1 - \sin^2 \theta \label{eq:pit2} \\
\sin^2 \theta &= 1 - \cos^2 \theta \label{eq:pit3}
\end{align}
$$

y, sacando raíz cuadrada:

$$
\begin{align*}
\cos \theta &= \pm \sqrt{1 - \sin^2 \theta} \\
\sin \theta &= \pm \sqrt{1 - \cos^2 \theta}
\end{align*}
$$

El signo ± es el que tiene el coseno o el seno en el cuadrante en el que se encuentra el ángulo $$\theta$$. Por ejemplo, si $$\theta$$ está en el segundo cuadrante, $$\cos\theta = -\sqrt{1 - \sin^2\theta}$$.

También es posible tomar la ecuación $$\eqref{eq:pit1}$$ y dividir ambos lados por $$\cos^2 \theta$$ (si $$\cos\theta \neq 0$$) o por $$\sin^2 \theta$$ (si $$\sin\theta \neq 0$$) para producir otras identidades pitagóricas fundamentales:

$$
\begin{gather*}
\frac{\cos^2 \theta}{\cos^2 \theta} + \frac{\sin^2 \theta}{\cos^2 \theta} = \frac{1}{\cos^2 \theta} \\[4pt]
\boxed{1 + \tan^2 \theta = \sec^2 \theta}
\end{gather*}
$$

$$
\begin{gather*}
\frac{\cos^2 \theta}{\sin^2 \theta} + \frac{\sin^2 \theta}{\sin^2 \theta} = \frac{1}{\sin^2 \theta} \\[4pt]
\boxed{\cot^2 \theta + 1 = \csc^2 \theta}
\end{gather*}
$$

Así que estas variaciones también se pueden escribir como:

$$
\begin{gather*}
\boxed{\sec^2 \theta - \tan^2 \theta = 1} \\[4pt]
\boxed{\csc^2 \theta - \cot^2 \theta = 1}
\end{gather*}
$$

[Regresar al índice](#toc)

## Identidades de suma y diferencia de ángulos

Las siguientes dos identidades trigonométricas se utilizan cuando tenemos un ángulo que se presenta como la suma o la resta de otros dos. En este artículo las usamos sin demostración: las demostramos en la [segunda parte]({% post_url 2025-05-05-demostraciones-identidades-trigonometricas-parte-2 %}) de esta serie.

$$
\begin{align*}
\sin(\theta \pm \varphi) &= \sin \theta \cos \varphi \pm \cos \theta \sin \varphi \\[4pt]
\cos(\theta \pm \varphi) &= \cos \theta \cos \varphi \mp \sin \theta \sin \varphi
\end{align*}
$$

Los signos se leen en orden: el de arriba con el de arriba y el de abajo con el de abajo. Por ejemplo, $$\cos(\theta + \varphi) = \cos\theta\cos\varphi - \sin\theta\sin\varphi$$.

Es posible combinar estas dos identidades para obtener una versión para la tangente de la suma o diferencia de dos ángulos. Suponemos que $$\cos\theta$$, $$\cos\varphi$$ y $$\cos(\theta \pm \varphi)$$ no son cero, es decir, que existen las tres tangentes:

$$
\begin{align*}
\tan(\theta \pm \varphi)
&= \frac{\sin(\theta \pm \varphi)}{\cos(\theta \pm \varphi)} \\[6pt]
&= \frac{\sin \theta \cos \varphi \pm \cos \theta \sin \varphi}{\cos \theta \cos \varphi \mp \sin \theta \sin \varphi}
\end{align*}
$$

Dividimos el numerador y el denominador por $$\cos \theta \cos \varphi$$. Cada término se simplifica; por ejemplo, $$\frac{\sin\theta\cos\varphi}{\cos\theta\cos\varphi} = \frac{\sin\theta}{\cos\theta} = \tan\theta$$, y el primer término del denominador queda en 1:

$$
\begin{align*}
\tan(\theta \pm \varphi)
&= \frac{\dfrac{\sin \theta}{\cos \theta} \pm \dfrac{\sin \varphi}{\cos \varphi}}{1 \mp \dfrac{\sin \theta}{\cos \theta} \cdot \dfrac{\sin \varphi}{\cos \varphi}} \\[6pt]
&= \boxed{\frac{\tan \theta \pm \tan \varphi}{1 \mp \tan \theta \tan \varphi}}
\end{align*}
$$

[Regresar al índice](#toc)

## Identidades de ángulo doble

Otro caso común en trigonometría es cuando tenemos un ángulo que es el doble de otro. A partir de las identidades de suma de ángulos es posible derivar las identidades de ángulo doble.

### Seno de un ángulo doble

Comencemos con el seno de un ángulo doble, aplicando la identidad del seno de la suma con $$\varphi = \theta$$:

$$
\begin{align*}
\sin(2\theta) &= \sin(\theta + \theta) \\
&= \sin \theta \cos \theta + \cos \theta \sin \theta
\end{align*}
$$

Es decir:

$$
\begin{equation}\label{eq:senodoble}
\boxed{\sin(2\theta) = 2\sin \theta \cos \theta}
\end{equation}
$$

De $$\eqref{eq:senodoble}$$ se pueden derivar algunas variaciones interesantes. Por ejemplo, si sumamos y restamos 1, y escribimos ese 1 como $$\sin^2\theta + \cos^2\theta$$ (por $$\eqref{eq:pit1}$$), aparece un binomio al cuadrado de la forma $$a^2 + 2ab + b^2 = (a+b)^2$$:

$$
\begin{align*}
\sin(2\theta) &= 2\sin \theta \cos \theta + 1 - 1 \\
&= \sin^2 \theta + 2\sin \theta \cos \theta \\
&\qquad + \cos^2 \theta - 1 \\[4pt]
&= \boxed{(\sin \theta + \cos \theta)^2 - 1}
\end{align*}
$$

Otra ingeniosa variación expresa $$\sin(2\theta)$$ solo con la tangente. Si $$\cos\theta \neq 0$$, dividimos $$\eqref{eq:senodoble}$$ entre $$1 = \sin^2\theta + \cos^2\theta$$, y luego el numerador y el denominador entre $$\cos^2\theta$$:

$$
\begin{align*}
\sin(2\theta) &= \frac{2\sin \theta \cos \theta}{\sin^2 \theta + \cos^2 \theta} \\[6pt]
&= \frac{2 \, \dfrac{\sin \theta}{\cos \theta}}{\dfrac{\sin^2 \theta}{\cos^2 \theta} + 1} \\[6pt]
&= \boxed{\frac{2 \tan \theta}{\tan^2 \theta + 1}}
\end{align*}
$$

[Regresar al índice](#toc)

### Coseno de un ángulo doble

Pasemos ahora a considerar el caso del coseno de un ángulo doble, aplicando la identidad del coseno de la suma con $$\varphi = \theta$$:

$$
\begin{align*}
\cos(2\theta) &= \cos(\theta + \theta) \\
&= \cos \theta \cos \theta - \sin \theta \sin \theta
\end{align*}
$$

Es decir:

$$
\begin{equation}\label{eq:cosenodoble}
\boxed{\cos(2\theta) = \cos^2 \theta - \sin^2 \theta}
\end{equation}
$$

Esta ecuación $$\eqref{eq:cosenodoble}$$ también tiene algunas variaciones interesantes. Si reemplazamos $$\sin^2\theta$$ por $$1 - \cos^2\theta$$, según $$\eqref{eq:pit3}$$:

$$
\cos(2\theta) = \cos^2 \theta - (1-\cos^2 \theta)
$$

$$
\begin{equation}\label{eq:cosdoble2}
\boxed{\cos(2\theta) = 2\cos^2 \theta-1}
\end{equation}
$$

De forma similar, si reemplazamos $$\cos^2\theta$$ por $$1 - \sin^2\theta$$, según $$\eqref{eq:pit2}$$:

$$
\cos(2\theta) = (1-\sin^2 \theta) - \sin^2 \theta
$$

$$
\begin{equation}\label{eq:cosdoble3}
\boxed{\cos(2\theta) = 1-2\sin^2 \theta}
\end{equation}
$$

Otra variación de $$\eqref{eq:cosenodoble}$$, un poco más elaborada, la expresa con la tangente. Como en el caso del seno, si $$\cos\theta \neq 0$$, dividimos entre $$1 = \cos^2\theta + \sin^2\theta$$ y luego el numerador y el denominador entre $$\cos^2\theta$$:

$$
\begin{align*}
\cos(2\theta) &= \frac{\cos^2 \theta - \sin^2 \theta}{\cos^2 \theta + \sin^2 \theta} \\[6pt]
&= \frac{1 - \dfrac{\sin^2 \theta}{\cos^2 \theta}}{1 + \dfrac{\sin^2 \theta}{\cos^2 \theta}} \\[6pt]
&= \boxed{\frac{1-\tan^2 \theta}{1+\tan^2 \theta}}
\end{align*}
$$

[Regresar al índice](#toc)

### Tangente de un ángulo doble

Finalmente, consideremos el caso de la tangente de un ángulo doble. Si $$\cos\theta \neq 0$$ y $$\cos(2\theta) \neq 0$$, basta con aplicar la identidad de la tangente de la suma con $$\varphi = \theta$$:

$$
\begin{align*}
\tan(2\theta) &= \tan(\theta + \theta) \\[4pt]
&= \frac{\tan \theta + \tan \theta}{1 - \tan \theta \tan \theta} \\[6pt]
&= \boxed{\frac{2\tan \theta}{1-\tan^2 \theta}}
\end{align*}
$$

El mismo resultado se obtiene al dividir las versiones del seno y del coseno que usan la tangente: en $$\frac{\sin(2\theta)}{\cos(2\theta)}$$, el denominador común $$1 + \tan^2\theta$$ se cancela.

[Regresar al índice](#toc)

## Identidades de reducción de potencia

Las identidades de reducción de potencia expresan el cuadrado de un seno o de un coseno con el coseno del ángulo doble, sin potencias. Son comunes en cálculo para integrar potencias pares de funciones trigonométricas (como $$\int \sin^2 x \, dx$$), simplificar expresiones trigonométricas complejas y convertir potencias de funciones a ángulos dobles.

### Reducción del cuadrado del seno

Despejando $$\sin^2 \theta$$ en $$\eqref{eq:cosdoble3}$$ obtenemos:

$$
\begin{gather}
\cos(2\theta) = 1 - 2 \sin^2 \theta \notag \\
2 \sin^2 \theta = 1 - \cos(2\theta) \notag \\[4pt]
\boxed{\sin^2 \theta = \frac{1 - \cos(2\theta)}{2}} \label{eq:reduxpsin}
\end{gather}
$$

### Reducción del cuadrado del coseno

Despejando $$\cos^2 \theta$$ en $$\eqref{eq:cosdoble2}$$ obtenemos:

$$
\begin{gather}
\cos(2\theta) = 2\cos^2 \theta - 1 \notag \\
2\cos^2 \theta = 1 + \cos(2\theta) \notag \\[4pt]
\boxed{\cos^2 \theta = \frac{1 + \cos(2\theta)}{2}} \label{eq:reduxpcos}
\end{gather}
$$

### Reducción del cuadrado de la tangente

Si $$\cos(2\theta) \neq -1$$ (es decir, si $$\cos\theta \neq 0$$), al dividir $$\eqref{eq:reduxpsin}$$ entre $$\eqref{eq:reduxpcos}$$ obtenemos:

$$
\boxed{\tan^2 \theta = \frac{1 - \cos(2\theta)}{1 + \cos(2\theta)}}
$$

### Reducción del cuadrado del producto de seno por coseno

Primero, debemos recordar que, según $$\eqref{eq:senodoble}$$:

$$
\sin \theta \cos \theta = \frac{\sin(2\theta)}{2}
$$

Luego, podemos derivar una identidad para $$\sin^2 \theta \cos^2 \theta$$ aplicando $$\eqref{eq:reduxpsin}$$ al ángulo $$2\theta$$:

$$
\begin{align*}
\sin^2 \theta \cos^2 \theta &= (\sin \theta \cos \theta)^2 \\[4pt]
&= \left(\frac{\sin(2\theta)}{2}\right)^2 \\[6pt]
&= \frac{\sin^2(2\theta)}{4} \\[6pt]
&= \frac{1}{4} \cdot \frac{1-\cos(2 \cdot 2\theta)}{2} \\[6pt]
&= \boxed{\frac{1-\cos(4\theta)}{8}}
\end{align*}
$$

[Regresar al índice](#toc)

## Identidades de ángulo medio

En este caso, tenemos un ángulo que es la mitad de otro. Curiosamente, estas identidades se pueden derivar de las de ángulo doble, como se muestra a continuación: las de reducción de potencia, que vienen de las de ángulo doble, ya hacen casi todo el trabajo.

### Identidad del ángulo medio del seno

Recordemos que la ecuación $$\eqref{eq:reduxpsin}$$ nos dice que $$\sin^2 \theta = \frac{1 - \cos(2\theta)}{2}$$ para cualquier ángulo $$\theta$$. Entonces, hagamos un [cambio de variable]({% post_url 2025-03-07-fact-cambio-de-variable %}) de la siguiente manera:

$$
\varphi = 2 \theta \implies \theta = \frac{\varphi}{2}
$$

Luego:

$$
\begin{gather*}
\sin^2\left(\frac{\varphi}{2}\right) = \frac{1-\cos\varphi}{2} \\[6pt]
\boxed{\sin\left(\frac{\varphi}{2}\right) = \pm \sqrt{\frac{1-\cos\varphi}{2}}}
\end{gather*}
$$

El signo ± es el de $$\sin\left(\frac{\varphi}{2}\right)$$, que depende del cuadrante en el que se encuentre el ángulo $$\frac{\varphi}{2}$$: positivo en el primero y el segundo, negativo en el tercero y el cuarto.

[Regresar al índice](#toc)

### Identidad del ángulo medio del coseno

De la misma forma, la ecuación $$\eqref{eq:reduxpcos}$$ nos dice que $$\cos^2 \theta = \frac{1 + \cos(2\theta)}{2}$$. Con el mismo cambio de variable, $$\varphi = 2\theta$$:

$$
\begin{gather*}
\cos^2\left(\frac{\varphi}{2}\right) = \frac{1+\cos\varphi}{2} \\[6pt]
\boxed{\cos\left(\frac{\varphi}{2}\right) = \pm \sqrt{\frac{1+\cos\varphi}{2}}}
\end{gather*}
$$

El signo ± es el de $$\cos\left(\frac{\varphi}{2}\right)$$: positivo si el ángulo $$\frac{\varphi}{2}$$ está en el primer o el cuarto cuadrante, negativo si está en el segundo o el tercero.

### Identidad del ángulo medio de la tangente

Claramente, las identidades de la tangente se pueden derivar de las ecuaciones anteriores. La más directa resulta de dividir los cuadrados, si $$\cos \varphi \neq -1$$:

$$
\begin{gather*}
\tan^2\left(\frac{\varphi}{2}\right) = \frac{\sin^2(\varphi/2)}{\cos^2(\varphi/2)} = \frac{1-\cos\varphi}{1+\cos\varphi} \\[6pt]
\boxed{\tan\left(\frac{\varphi}{2}\right) = \pm \sqrt{\frac{1-\cos \varphi}{1+\cos \varphi}}}
\end{gather*}
$$

donde el signo es el de $$\tan\left(\frac{\varphi}{2}\right)$$: positivo si $$\frac{\varphi}{2}$$ está en el primer o el tercer cuadrante, negativo si está en el segundo o el cuarto.

Sin embargo, para el caso de la tangente, hay otras formas más comunes que se pueden derivar. Tienen la ventaja de que se deshacen de la raíz cuadrada y de la ambigüedad del signo, y por eso se vuelven muy útiles y sencillas de utilizar.

La primera consiste en multiplicar el numerador y el denominador por $$2\sin\left(\frac{\varphi}{2}\right)$$. Suponemos que $$\sin\varphi \neq 0$$; como $$\sin\varphi = 2\sin\left(\frac{\varphi}{2}\right)\cos\left(\frac{\varphi}{2}\right)$$, eso garantiza que ni $$\sin\left(\frac{\varphi}{2}\right)$$ ni $$\cos\left(\frac{\varphi}{2}\right)$$ son cero. Veamos:

$$
\begin{align*}
\tan\left(\frac{\varphi}{2}\right)
&= \frac{\sin(\varphi/2)}{\cos(\varphi/2)} \cdot \frac{2\sin(\varphi/2)}{2\sin(\varphi/2)} \\[6pt]
&= \frac{2 \sin^2(\varphi/2)}{2 \sin(\varphi/2)\cos(\varphi/2)} \\[6pt]
&= \boxed{\frac{1-\cos \varphi}{\sin \varphi}}
\end{align*}
$$

En el último paso, el numerador es $$2\sin^2\left(\frac{\varphi}{2}\right) = 1 - \cos\varphi$$, por $$\eqref{eq:cosdoble3}$$ con el cambio de variable $$\varphi = 2\theta$$, y el denominador es $$2\sin\left(\frac{\varphi}{2}\right)\cos\left(\frac{\varphi}{2}\right) = \sin\varphi$$, por $$\eqref{eq:senodoble}$$.

Una segunda alternativa es multiplicar el numerador y el denominador de la tangente por $$2\cos\left(\frac{\varphi}{2}\right)$$. Ahora suponemos que $$\cos\varphi \neq -1$$; como $$\cos\varphi = 2\cos^2\left(\frac{\varphi}{2}\right) - 1$$, eso garantiza que $$\cos\left(\frac{\varphi}{2}\right) \neq 0$$:

$$
\begin{align*}
\tan\left(\frac{\varphi}{2}\right)
&= \frac{\sin(\varphi/2)}{\cos(\varphi/2)} \cdot \frac{2\cos(\varphi/2)}{2\cos(\varphi/2)} \\[6pt]
&= \frac{2\sin(\varphi/2)\cos(\varphi/2)}{2\cos^2(\varphi/2)} \\[6pt]
&= \boxed{\frac{\sin \varphi}{1+\cos \varphi}}
\end{align*}
$$

Aquí, el numerador es $$\sin\varphi$$ por $$\eqref{eq:senodoble}$$, y el denominador es $$2\cos^2\left(\frac{\varphi}{2}\right) = 1 + \cos\varphi$$ por $$\eqref{eq:cosdoble2}$$, con el mismo cambio de variable.

Las dos formas coinciden donde ambas están definidas: $$\frac{1-\cos\varphi}{\sin\varphi} = \frac{\sin\varphi}{1+\cos\varphi}$$ equivale a $$(1-\cos\varphi)(1+\cos\varphi) = \sin^2\varphi$$, que es la identidad pitagórica $$\eqref{eq:pit3}$$.

[Regresar al índice](#toc)

## Todas las fórmulas

Todas estas identidades —y también las recíprocas, las de paridad, las de suma a producto y las fórmulas de reducción— están reunidas en el [formulario de identidades trigonométricas]({{ site.baseurl }}/formulas/identidades-trigonometricas/), cada una con su código de LaTeX para copiar.

[Regresar al índice](#toc)
