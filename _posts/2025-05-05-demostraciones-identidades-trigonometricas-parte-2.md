---
layout: post
title: "Demostraciones de identidades trigonométricas (parte 2)"
description: Demostraciones geométricas del seno y el coseno de la suma y de la diferencia de dos ángulos.
date: 2025-05-05T16:00:00-06:00
last_modified_at: 2026-12-02T20:00:00-06:00
author: edalorzo
image: '/images/150.png'
tags: [trigonometría, demostraciones]
keywords: [identidades trigonométricas, suma de ángulos, diferencia de ángulos, seno, coseno, demostración geométrica]
commissions: [cofoma]
toc: true
sen: true
archive: true
---

En la enseñanza tradicional, las identidades trigonométricas suelen presentarse a los estudiantes como fórmulas a memorizar, sin detenerse en el razonamiento geométrico o histórico que las sustenta. Sin embargo, estas relaciones no surgieron de manera arbitraria, más bien tienen un origen común en la interpretación de la circunferencia unitaria y en las demostraciones clásicas basadas en triángulos inscritos. Explorar el génesis de cada identidad no solo clarifica su sentido, sino que convierte el aprendizaje en un proceso lógico de derivación. De este modo, como estudiantes, y también como docentes, podremos generar identidades nuevas a partir de unas pocas relaciones elementales, reduciendo la dependencia de la memorización y fomentando una comprensión más profunda y flexible de su origen y su aplicación.

*¿Solo necesitas las fórmulas? Están todas, listas para copiar, en el [formulario de identidades trigonométricas]({{ site.baseurl }}/formulas/identidades-trigonometricas/).*

En este segundo artículo exploraremos dos demostraciones geométricas para las identidades trigonométricas del seno y del coseno de la suma y de la diferencia de dos ángulos, que en la [primera parte]({% post_url 2025-05-05-demostraciones-identidades-trigonometricas-parte-1 %}) usamos para derivar las de ángulo doble, reducción de potencia y ángulo medio.

## Suma de ángulos

En esta sección demostraremos que, si $$\alpha$$ y $$\beta$$ son ángulos agudos cuya suma también es aguda ($$\alpha + \beta < 90^{\circ}$$):

$$
\begin{align*}
\sin(\alpha + \beta) &= \sin \alpha \cos \beta + \cos \alpha \sin \beta \\[4pt]
\cos(\alpha + \beta) &= \cos \alpha \cos \beta - \sin \alpha \sin \beta
\end{align*}
$$

Primero, consideremos la siguiente figura en donde se representa la suma de dos ángulos $$\alpha$$ y $$\beta$$, y algunos triángulos que se derivan de su relación, inscritos en un círculo unitario, del cual solo podemos ver su primer cuadrante.

{% figure caption:"Suma de ángulos" label:ang-sum-ident %}
![Suma de ángulos]({{site.baseurl}}/images/suma-angulos.png)
{% endfigure %}

Como se trata de un círculo unitario, los segmentos $$\mathrm{\overline{OP}}$$ y $$\mathrm{\overline{OQ}}$$ son radios de longitud 1. El punto $$\mathrm{P}$$ es, entonces, $$(\cos(\alpha+\beta), \sin(\alpha+\beta))$$, y las longitudes que buscamos son las de los segmentos $$\mathrm{\overline{PT}}$$ y $$\mathrm{\overline{OT}}$$:

$$
\begin{align*}
\sin(\alpha+\beta) &= \mathrm{PT} \\
\cos(\alpha+\beta) &= \mathrm{OT}
\end{align*}
$$

Nótese que el ángulo $$\measuredangle{\mathrm{POT}}$$ es la suma $$\alpha + \beta$$.

Además, el segmento $$\mathrm{\overline{PR}}$$ es perpendicular a $$\mathrm{\overline{OQ}}$$ y forma un triángulo $$\triangle{\mathrm{POR}}$$, rectángulo en $$\mathrm{R}$$, cuya hipotenusa es el radio $$\mathrm{\overline{OP}}$$ y cuyo ángulo en $$\mathrm{O}$$ mide $$\alpha$$. En $$\triangle{\mathrm{POR}}$$ se cumple que $$\sin \alpha = \frac{\mathrm{PR}}{\mathrm{OP}}$$ y $$\cos \alpha = \frac{\mathrm{OR}}{\mathrm{OP}}$$; como $$\mathrm{OP} = 1$$:

$$
\begin{align}
\mathrm{PR} &= \sin \alpha \label{eq:pr} \\
\mathrm{OR} &= \cos \alpha \label{eq:or}
\end{align}
$$

Seguidamente, en el triángulo $$\triangle{\mathrm{ORS}}$$, rectángulo en $$\mathrm{S}$$, el ángulo en $$\mathrm{O}$$ mide $$\beta$$. Como sus ángulos suman $$180^{\circ}$$:

$$
\begin{gather*}
90^{\circ} + \beta + \measuredangle{\mathrm{ORS}} = 180^{\circ} \\
\boxed{\measuredangle{\mathrm{ORS}} = 90^{\circ}-\beta}
\end{gather*}
$$

Ahora bien, como $$\mathrm{\overline{PV}}$$ es perpendicular a $$\mathrm{\overline{OQ}}$$, el ángulo $$\measuredangle{\mathrm{ORV}} = 90^{\circ}$$. Luego:

$$
\begin{gather*}
\measuredangle{\mathrm{ORV}} = \measuredangle{\mathrm{ORS}} + \measuredangle{\mathrm{SRV}} \\
90^{\circ} = 90^{\circ}-\beta + \measuredangle{\mathrm{SRV}} \\
\boxed{\measuredangle{\mathrm{SRV}} = \beta}
\end{gather*}
$$

De seguido, observemos que las rectas $$\mathrm{PT}$$ y $$\mathrm{RS}$$ son paralelas, porque ambas son perpendiculares al eje $$x$$, y que la recta $$\mathrm{PV}$$ las corta. Los ángulos $$\angle{\mathrm{UPR}}$$ y $$\angle{\mathrm{SRV}}$$ son correspondientes, y por lo tanto son congruentes. Así pues, se cumple que:

$$
\measuredangle{\mathrm{UPR}} = \measuredangle{\mathrm{SRV}} = \beta
$$

Ahora bien, en $$\triangle{\mathrm{UPR}}$$, rectángulo en $$\mathrm{U}$$, se cumple que $$\cos \beta = \frac{\mathrm{PU}}{\mathrm{PR}}$$ y $$\sin \beta = \frac{\mathrm{UR}}{\mathrm{PR}}$$. Como su hipotenusa mide $$\mathrm{PR} = \sin\alpha$$, según $$\eqref{eq:pr}$$:

$$
\begin{align}
\mathrm{PU} &= \sin \alpha \cos \beta \label{eq:pu} \\
\mathrm{UR} &= \sin \alpha \sin \beta \label{eq:ur}
\end{align}
$$

Seguidamente, en el $$\triangle{\mathrm{ORS}}$$ se cumple que $$\sin \beta = \frac{\mathrm{RS}}{\mathrm{OR}}$$ y $$\cos \beta = \frac{\mathrm{OS}}{\mathrm{OR}}$$. Como su hipotenusa mide $$\mathrm{OR} = \cos\alpha$$, según $$\eqref{eq:or}$$:

$$
\begin{align}
\mathrm{RS} &= \cos \alpha \sin \beta \label{eq:rs} \\
\mathrm{OS} &= \cos \alpha \cos \beta \label{eq:os}
\end{align}
$$

Dado el rectángulo $$\square{\mathrm{TSRU}}$$, sus lados opuestos son iguales: $$\mathrm{UT}=\mathrm{RS}$$ y $$\mathrm{TS}=\mathrm{UR}$$.

Finalmente, en $$\triangle{\mathrm{POT}}$$, el segmento $$\mathrm{\overline{PT}}$$ está formado por $$\mathrm{\overline{PU}}$$ y $$\mathrm{\overline{UT}}$$, así que, según $$\eqref{eq:pu}$$ y $$\eqref{eq:rs}$$:

$$
\begin{align*}
\sin(\alpha+\beta) &= \mathrm{PT} = \mathrm{PU} + \mathrm{UT} \\
&= \mathrm{PU} + \mathrm{RS} \\
&= \boxed{\sin \alpha \cos \beta + \cos \alpha \sin \beta}
\end{align*}
$$

De la misma figura sale el coseno de la suma: el segmento $$\mathrm{\overline{OT}}$$ es lo que queda de $$\mathrm{\overline{OS}}$$ al quitarle $$\mathrm{\overline{TS}}$$, así que, según $$\eqref{eq:os}$$ y $$\eqref{eq:ur}$$:

$$
\begin{align*}
\cos(\alpha+\beta) &= \mathrm{OT} = \mathrm{OS} - \mathrm{TS} \\
&= \mathrm{OS} - \mathrm{UR} \\
&= \boxed{\cos \alpha \cos \beta - \sin \alpha \sin \beta}
\end{align*}
$$

[Regresar al índice](#toc)

## Diferencia de ángulos

En esta sección demostraremos que, si $$\alpha$$ y $$\beta$$ son ángulos agudos con $$\beta < \alpha$$:

$$
\begin{align*}
\sin(\alpha - \beta) &= \sin \alpha \cos \beta - \cos \alpha \sin \beta \\[4pt]
\cos(\alpha - \beta) &= \cos \alpha \cos \beta + \sin \alpha \sin \beta
\end{align*}
$$

Primero, consideremos la siguiente figura en donde se representa la diferencia de dos ángulos $$\alpha$$ y $$\beta$$, y algunos triángulos que se derivan de su relación, inscritos en un círculo unitario, del cual solo podemos ver su primer cuadrante.

{% figure caption:"Diferencia de ángulos" label:ang-dif-ident %}
![Diferencia de ángulos]({{site.baseurl}}/images/diferencia-angulos.png)
{% endfigure %}

Nótese que los segmentos $$\mathrm{\overline{OP}}$$ y $$\mathrm{\overline{OQ}}$$ son radios de longitud 1.

Según se muestra en la {% figref ang-dif-ident %}:

$$
\begin{align*}
\measuredangle{\mathrm{QOT}} &= \alpha \\
\measuredangle{\mathrm{QOP}} &= \beta \\
\measuredangle{\mathrm{POT}} &= \measuredangle{\mathrm{QOT}} - \measuredangle{\mathrm{QOP}} \\
&= \alpha - \beta
\end{align*}
$$

Con esta información podemos analizar los catetos de $$\triangle{\mathrm{POT}}$$, cuya hipotenusa es el radio $$\mathrm{\overline{OP}}$$: $$\sin(\alpha-\beta) = \frac{\mathrm{PT}}{\mathrm{OP}}$$ y $$\cos(\alpha-\beta) = \frac{\mathrm{OT}}{\mathrm{OP}}$$. Como $$\mathrm{OP} = 1$$:

$$
\begin{align}
\mathrm{PT} &= \sin(\alpha-\beta) \label{eq:pt2} \\
\mathrm{OT} &= \cos(\alpha-\beta) \label{eq:ot2}
\end{align}
$$

Consideremos ahora el segmento $$\overline{\mathrm{PR}}$$, que es perpendicular a $$\overline{\mathrm{OQ}}$$ en $$\mathrm{R}$$ y que forma el triángulo $$\triangle{\mathrm{ORP}}$$, rectángulo en $$\mathrm{R}$$, cuya hipotenusa es $$\mathrm{\overline{OP}}$$ y cuyo ángulo en $$\mathrm{O}$$ mide $$\beta$$. De $$\triangle{\mathrm{ORP}}$$ podemos afirmar que $$\sin \beta = \frac{\mathrm{RP}}{\mathrm{OP}}$$ y $$\cos \beta = \frac{\mathrm{OR}}{\mathrm{OP}}$$; como $$\mathrm{OP} = 1$$:

$$
\begin{align}
\mathrm{RP} &= \sin \beta \label{eq:rp2} \\
\mathrm{OR} &= \cos \beta \label{eq:or2}
\end{align}
$$

Consideremos ahora el segmento $$\mathrm{\overline{RS}}$$, perpendicular al eje $$x$$ en $$\mathrm{S}$$, que forma el triángulo $$\triangle{\mathrm{OSR}}$$, rectángulo en $$\mathrm{S}$$, cuya hipotenusa es el segmento $$\mathrm{\overline{OR}}$$, de longitud $$\cos\beta$$ según $$\eqref{eq:or2}$$. En $$\triangle{\mathrm{OSR}}$$ se cumple que $$\sin \alpha = \frac{\mathrm{RS}}{\mathrm{OR}}$$ y $$\cos \alpha = \frac{\mathrm{OS}}{\mathrm{OR}}$$, así que:

$$
\begin{align}
\mathrm{RS} &= \sin \alpha \cos \beta \label{eq:rs2} \\
\mathrm{OS} &= \cos \alpha \cos \beta \label{eq:os2}
\end{align}
$$

Además, como sabemos que la suma de los ángulos de un triángulo es $$180^{\circ}$$, y en $$\triangle{\mathrm{OSR}}$$ el ángulo en $$\mathrm{S}$$ es recto y el ángulo en $$\mathrm{O}$$ mide $$\alpha$$, se cumple que:

$$
\begin{gather}
90^{\circ} + \alpha + \measuredangle{\mathrm{SRO}} = 180^{\circ} \notag \\
\boxed{\measuredangle{\mathrm{SRO}} = 90^{\circ} - \alpha} \label{eq:sro2}
\end{gather}
$$

Seguidamente, podemos determinar la medida del ángulo $$\angle{\mathrm{SRP}}$$ de la siguiente manera, ya que $$\measuredangle{\mathrm{PRO}} = 90^{\circ}$$ y según $$\eqref{eq:sro2}$$:

$$
\begin{gather*}
\measuredangle{\mathrm{PRO}} = \measuredangle{\mathrm{SRO}} + \measuredangle{\mathrm{SRP}} \\
90^{\circ} = 90^{\circ} - \alpha + \measuredangle{\mathrm{SRP}} \\
\boxed{\measuredangle{\mathrm{SRP}} = \alpha}
\end{gather*}
$$

Consideremos ahora el segmento $$\mathrm{\overline{PU}}$$, perpendicular a $$\mathrm{\overline{RS}}$$ en $$\mathrm{U}$$, que forma el triángulo $$\triangle{\mathrm{RUP}}$$, rectángulo en $$\mathrm{U}$$, cuya hipotenusa es el segmento $$\mathrm{\overline{RP}}$$, de longitud $$\sin\beta$$ según $$\eqref{eq:rp2}$$. En $$\triangle{\mathrm{RUP}}$$, el ángulo en $$\mathrm{R}$$ mide $$\alpha$$, así que $$\cos \alpha = \frac{\mathrm{RU}}{\mathrm{RP}}$$ y $$\sin \alpha = \frac{\mathrm{UP}}{\mathrm{RP}}$$; entonces:

$$
\begin{align}
\mathrm{RU} &= \cos \alpha \sin \beta \label{eq:ru2} \\
\mathrm{UP} &= \sin \alpha \sin \beta \label{eq:up2}
\end{align}
$$

Finalmente, el cuadrilátero $$\square{\mathrm{UPTS}}$$ es un rectángulo, así que $$\mathrm{PT} = \mathrm{US}$$ y $$\mathrm{ST} = \mathrm{UP}$$. El segmento $$\mathrm{\overline{US}}$$ es lo que queda de $$\mathrm{\overline{RS}}$$ al quitarle $$\mathrm{\overline{RU}}$$; entonces, según $$\eqref{eq:pt2}$$, $$\eqref{eq:rs2}$$ y $$\eqref{eq:ru2}$$:

$$
\begin{align*}
\sin(\alpha - \beta) &= \mathrm{PT} = \mathrm{US} \\
&= \mathrm{RS} - \mathrm{RU} \\
&= \boxed{\sin \alpha \cos \beta - \cos \alpha \sin \beta}
\end{align*}
$$

Del mismo modo, el segmento $$\mathrm{\overline{OT}}$$ está formado por $$\mathrm{\overline{OS}}$$ y $$\mathrm{\overline{ST}}$$; según $$\eqref{eq:ot2}$$, $$\eqref{eq:os2}$$ y $$\eqref{eq:up2}$$:

$$
\begin{align*}
\cos(\alpha - \beta) &= \mathrm{OT} = \mathrm{OS} + \mathrm{ST} \\
&= \mathrm{OS} + \mathrm{UP} \\
&= \boxed{\cos \alpha \cos \beta + \sin \alpha \sin \beta}
\end{align*}
$$

[Regresar al índice](#toc)

## Para cualquier par de ángulos

Las dos figuras suponen ángulos agudos: en la suma, además, que $$\alpha + \beta < 90^{\circ}$$, para que el punto $$\mathrm{P}$$ quede en el primer cuadrante; en la diferencia, que $$\beta < \alpha$$. Las cuatro identidades, sin embargo, valen para cualquier par de ángulos, y así las usamos en la [primera parte]({% post_url 2025-05-05-demostraciones-identidades-trigonometricas-parte-1 %}). Para demostrarlo hace falta un argumento que no dependa de la posición de los puntos en una figura. Uno clásico calcula de dos formas la distancia entre dos puntos del círculo unitario.

### El coseno de una diferencia

Sean $$\alpha$$ y $$\beta$$ dos ángulos cualesquiera, y sean $$\mathrm{A} = (\cos\alpha, \sin\alpha)$$ y $$\mathrm{B} = (\cos\beta, \sin\beta)$$ los puntos del círculo unitario en esos ángulos. Por la fórmula de la distancia entre dos puntos:

$$
\begin{align*}
\mathrm{AB}^2 &= (\cos\alpha - \cos\beta)^2 \\
&\qquad + (\sin\alpha - \sin\beta)^2 \\
&= (\cos^2\alpha + \sin^2\alpha) \\
&\qquad + (\cos^2\beta + \sin^2\beta) \\
&\qquad - 2(\cos\alpha\cos\beta + \sin\alpha\sin\beta) \\
&= 2 - 2(\cos\alpha\cos\beta + \sin\alpha\sin\beta)
\end{align*}
$$

donde, en el último paso, usamos la identidad pitagórica $$\cos^2 x + \sin^2 x = 1$$ con $$x = \alpha$$ y con $$x = \beta$$.

Ahora giremos el plano un ángulo $$-\beta$$ alrededor del origen. Un giro no cambia las distancias, y resta $$\beta$$ al ángulo de cada punto del círculo: $$\mathrm{B}$$ va a parar a $$\mathrm{C} = (1, 0)$$, en el ángulo $$0$$, y $$\mathrm{A}$$ a $$\mathrm{D} = (\cos(\alpha - \beta), \sin(\alpha - \beta))$$. Entonces $$\mathrm{AB} = \mathrm{DC}$$, y

$$
\begin{align*}
\mathrm{DC}^2 &= (\cos(\alpha-\beta) - 1)^2 + \sin^2(\alpha-\beta) \\
&= \cos^2(\alpha-\beta) + \sin^2(\alpha-\beta) \\
&\qquad - 2\cos(\alpha-\beta) + 1 \\
&= 2 - 2\cos(\alpha-\beta)
\end{align*}
$$

Igualando las dos expresiones de la misma distancia, $$2 - 2\cos(\alpha-\beta) = 2 - 2(\cos\alpha\cos\beta + \sin\alpha\sin\beta)$$, es decir, para cualesquiera ángulos $$\alpha$$ y $$\beta$$:

$$
\boxed{\cos(\alpha - \beta) = \cos\alpha\cos\beta + \sin\alpha\sin\beta}
$$

### Las otras tres

Las demás se deducen de esta fórmula del coseno de una diferencia. Necesitamos dos hechos que también valen para cualquier ángulo:

- **Paridad:** el punto del ángulo $$-\beta$$ es el reflejo, respecto al eje $$x$$, del punto del ángulo $$\beta$$; por eso $$\cos(-\beta) = \cos\beta$$ y $$\sin(-\beta) = -\sin\beta$$.
- **Cofunciones:** con $$\alpha = 90^{\circ}$$ en esa fórmula, como $$\cos 90^{\circ} = 0$$ y $$\sin 90^{\circ} = 1$$, queda $$\cos(90^{\circ} - \beta) = \sin\beta$$ para todo $$\beta$$. Aplicada al ángulo $$90^{\circ} - \beta$$, da también $$\sin(90^{\circ} - \beta) = \cos(90^{\circ} - (90^{\circ} - \beta)) = \cos\beta$$.

**Coseno de una suma.** Escribimos $$\alpha + \beta = \alpha - (-\beta)$$ y usamos la paridad:

$$
\begin{align*}
\cos(\alpha + \beta) &= \cos\alpha\cos(-\beta) \\
&\qquad + \sin\alpha\sin(-\beta) \\
&= \cos\alpha\cos\beta - \sin\alpha\sin\beta
\end{align*}
$$

**Seno de una diferencia.** Por las cofunciones, $$\sin(\alpha - \beta) = \cos(90^{\circ} - (\alpha - \beta)) = \cos((90^{\circ} - \alpha) + \beta)$$; con la fórmula anterior:

$$
\begin{align*}
\sin(\alpha - \beta) &= \cos(90^{\circ}-\alpha)\cos\beta \\
&\qquad - \sin(90^{\circ}-\alpha)\sin\beta \\
&= \sin\alpha\cos\beta - \cos\alpha\sin\beta
\end{align*}
$$

**Seno de una suma.** Por último, con $$-\beta$$ en lugar de $$\beta$$ y la paridad:

$$
\begin{align*}
\sin(\alpha + \beta) &= \sin\alpha\cos(-\beta) \\
&\qquad - \cos\alpha\sin(-\beta) \\
&= \sin\alpha\cos\beta + \cos\alpha\sin\beta
\end{align*}
$$

Así, las cuatro identidades valen para cualquier par de ángulos, en grados o en radianes ($$90^{\circ} = \frac{\pi}{2}$$).

[Regresar al índice](#toc)

## Todas las fórmulas

A partir de estas cuatro identidades, en la [primera parte]({% post_url 2025-05-05-demostraciones-identidades-trigonometricas-parte-1 %}) se derivan la tangente de una suma y las identidades de ángulo doble, de reducción de potencia y de ángulo medio. Todas ellas, junto con muchas otras, están reunidas en el [formulario de identidades trigonométricas]({{ site.baseurl }}/formulas/identidades-trigonometricas/), cada una con su código de LaTeX para copiar.

[Regresar al índice](#toc)
