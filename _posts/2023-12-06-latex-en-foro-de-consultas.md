---
layout: post
title: Cómo escribir fórmulas con LaTeX en los foros de Moodle (UNED)
subtitle: "Para escribir matemática en los foros de Moodle, como los de la UNED, basta saber qué delimitadores usar y qué comando escribir. Aquí está lo primero; para lo segundo, nuestra referencia de comandos."
seo_title: "LaTeX en los foros de Moodle: cómo escribir fórmulas (UNED)"
description: Cómo escribir fórmulas matemáticas con LaTeX en los foros de Moodle, como los de la UNED, qué delimitadores funcionan y cómo cancelar términos, usar colores y alinear un desarrollo.
seo_description: "Cómo escribir fórmulas con LaTeX en los foros de Moodle (UNED): qué delimitadores funcionan, ejemplos, cancelar, colores, cajas y errores comunes."
date: 2023-12-06T18:00:00-06:00
last_modified_at: 2026-12-02T12:00:00-06:00
author: edalorzo
image: '/images/42.jpg'
tags: [latex]
keywords: [LaTeX en Moodle, fórmulas en foros, foros de consulta UNED, MathJax, delimitadores de LaTeX, cancelar términos en LaTeX, aligned]
commissions: [cofoma]
toc: true
archive: true
---

En los foros de Moodle, la plataforma de los entornos virtuales de la UNED, puedes escribir fórmulas con LaTeX directamente en tu mensaje. Escribe la fórmula entre `\(` y `\)` para que aparezca dentro del texto, o entre `\[` y `\]` para que aparezca centrada en su propia línea. El foro la dibuja al publicar el mensaje. Los signos de dólar, `$ $` y `$$ $$`, no funcionan en los foros de la UNED.

Así no hace falta fotografiar el cuaderno ni subir imágenes para hacer una consulta de matemática. Para saber qué comando escribir en cada caso, por ejemplo `\forall` para «para todo» o `\leq` para «menor o igual que», usa nuestra [referencia de comandos de LaTeX](/comandos-latex/): buscas el símbolo por su nombre en español y copias el código, ya con los delimitadores que usa Moodle.

## Fórmulas en línea y fórmulas centradas

Una fórmula **en línea** forma parte de una oración. Escríbela entre `\(` y `\)`:

```tex
Por el teorema de Pitágoras, \(c = \sqrt{a^2 + b^2}\).
```

En el foro se ve así: Por el teorema de Pitágoras, $$c = \sqrt{a^2 + b^2}$$.

Una fórmula **centrada** va sola, en su propia línea. Escríbela entre `\[` y `\]`:

```tex
\[A = \frac{b \cdot h}{2}\]
```

En el foro se ve así:

$$A = \frac{b \cdot h}{2}$$

Usa siempre estos delimitadores. Los signos de dólar, `$ $` y `$$ $$`, que se usan en otros programas, no funcionan en los foros de la UNED: el foro muestra el texto tal cual.

## Un ejemplo de consulta

Este es un mensaje completo, como el que escribirías para preguntar por un ejercicio:

```tex
Hola. En el ejercicio 3 hay que calcular \(\lim_{x \to 2} \frac{x^2 - 4}{x - 2}\).
Lo resolví así:

\[\begin{aligned}
\lim_{x \to 2} \frac{x^2 - 4}{x - 2} &= \lim_{x \to 2} \frac{(x - 2)(x + 2)}{x - 2} \\
&= \lim_{x \to 2} (x + 2) \\
&= 4
\end{aligned}\]

¿Puedo cancelar \(x - 2\) aunque \(x\) tienda a 2?
```

Y así lo ven tus compañeros y el tutor:

<div class="post__mensaje" markdown="1">
Hola. En el ejercicio 3 hay que calcular $$\lim_{x \to 2} \frac{x^2 - 4}{x - 2}$$. Lo resolví así:

$$\begin{aligned} \lim_{x \to 2} \frac{x^2 - 4}{x - 2} &= \lim_{x \to 2} \frac{(x - 2)(x + 2)}{x - 2} \\ &= \lim_{x \to 2} (x + 2) \\ &= 4 \end{aligned}$$

¿Puedo cancelar $$x - 2$$ aunque $$x$$ tienda a 2?
</div>

## Desarrollos paso a paso

Para mostrar un desarrollo con una igualdad por línea, como en el ejemplo anterior, escribe las líneas dentro de `\begin{aligned}` y `\end{aligned}`, y todo eso entre `\[` y `\]`:

```tex
\[\begin{aligned}
(a + b)^2 &= (a + b)(a + b) \\
&= a^2 + ab + ba + b^2 \\
&= a^2 + 2ab + b^2
\end{aligned}\]
```

$$\begin{aligned}
(a + b)^2 &= (a + b)(a + b) \\
&= a^2 + ab + ba + b^2 \\
&= a^2 + 2ab + b^2
\end{aligned}$$

- `\\` termina una línea y empieza la siguiente.
- `&` marca el punto donde se alinean las líneas; aquí, justo antes de cada signo `=`.

Con un segundo `&` puedes agregar una columna con la justificación de cada paso, como en una demostración:

```tex
\[\begin{aligned}
1 + S(n) &= S(1 + n) & &\text{[Def. 1, (b)]} \\
&= S(n + 1) & &\text{[Hipótesis inductiva]} \\
&= (n + 1) + 1 & &\text{[Def. 1, (a)]} \\
&= S(n) + 1 & &\text{[Def. 1, (a)]}
\end{aligned}\]
```

$$\begin{aligned}
1 + S(n) &= S(1 + n) & &\text{[Def. 1, (b)]} \\
&= S(n + 1) & &\text{[Hipótesis inductiva]} \\
&= (n + 1) + 1 & &\text{[Def. 1, (a)]} \\
&= S(n) + 1 & &\text{[Def. 1, (a)]}
\end{aligned}$$

## Extensiones del foro: cancelar, colores y cajas

Moodle dibuja las fórmulas con MathJax, que trae algunas funciones en *extensiones* que hay que cargar antes de usarlas. Para cargar una extensión, escribe `\require{…}` entre `\(` y `\)` al principio de tu mensaje. No se ve nada en el mensaje publicado, pero a partir de ahí puedes usar sus comandos.

### Cancelar términos

Carga la extensión `cancel`:

```tex
\(\require{cancel}\)
```

Con `\cancel{…}` puedes mostrar una simplificación:

```tex
\[\frac{x^2 - 1}{(x + 2)(x - 1)} = \frac{\cancel{(x - 1)}(x + 1)}{(x + 2)\cancel{(x - 1)}}\]
```

$$\frac{x^2 - 1}{(x + 2)(x - 1)} = \frac{\cancel{(x - 1)}(x + 1)}{(x + 2)\cancel{(x - 1)}}$$

Y con `\cancelto{…}{…}` puedes indicar el valor que queda después de simplificar:

```tex
\[\frac{\cancelto{1}{2}}{\cancelto{1}{5}} \cdot \frac{\cancelto{3}{15}}{\cancelto{3}{6}} = \frac{3}{3} = 1\]
```

$$\frac{\cancelto{1}{2}}{\cancelto{1}{5}} \cdot \frac{\cancelto{3}{15}}{\cancelto{3}{6}} = \frac{3}{3} = 1$$

### Colores

Carga la extensión `color`:

```tex
\(\require{color}\)
```

Con `\color{…}{…}` puedes destacar partes de una expresión. Los colores se escriben con su nombre en inglés: `red`, `blue`, `green`, `brown`…

```tex
\[\frac{\color{blue}{x^2 - 1}}{\color{red}{(x + 1)}\color{brown}{(x - 2)}}\]
```

$$\frac{\color{blue}{x^2 - 1}}{\color{red}{(x + 1)}\color{brown}{(x - 2)}}$$

### Cajas

Para encerrar un resultado en una caja no hace falta ninguna extensión: usa `\boxed{…}`.

```tex
\[\boxed{\cos^2 \theta + \sin^2 \theta = 1}\]
```

$$\boxed{\cos^2 \theta + \sin^2 \theta = 1}$$

Si quieres elegir el margen, el grosor o el color del borde, carga la extensión `bbox`:

```tex
\(\require{bbox}\)
```

y usa `\bbox[…]{…}`. Este ejemplo deja un margen de 10 píxeles y dibuja un borde rojo de 2 píxeles:

```tex
\[\bbox[10px, border: 2px solid red]{\frac{r}{R} = \frac{1}{\sqrt{2}} = \frac{\sqrt{2}}{2}}\]
```

$$\bbox[10px, border: 2px solid red]{\frac{r}{R} = \frac{1}{\sqrt{2}} = \frac{\sqrt{2}}{2}}$$

## Errores comunes

- **Usar `$ $` o `$$ $$`.** En los foros de la UNED los signos de dólar no funcionan. Usa `\(` y `\)` para fórmulas en línea, y `\[` y `\]` para fórmulas centradas.
- **Olvidar una llave.** Si una fórmula aparece como texto, sin dibujar, casi siempre falta cerrar una llave `}` o un delimitador.
- **Escribir `%`, `$` o `#` sin barra invertida.** Dentro de una fórmula tienen un significado especial. Para que se vean, escribe `\%`, `\$` o `\#`; por ejemplo, `\(25\%\)`.
- **Usar las extensiones sin cargarlas.** `\cancel`, `\color` y `\bbox` necesitan su `\require{…}` al principio del mensaje.
- **Pegar desde un procesador de textos.** Si copias la fórmula desde Word u otro programa, el editor del foro puede agregar formato que rompe el código. Pégala como texto sin formato: en la mayoría de los navegadores, con `Ctrl+Mayús+V`, o `Cmd+Mayús+V` en Mac.

## Antes de publicar: prueba tu fórmula

Para no descubrir un error recién al publicar el mensaje, escribe primero la fórmula en **TeXtico**, el ayudante de LaTeX de nuestra [referencia de comandos de LaTeX](/comandos-latex/): ábrelo con el botón «TeXtico», abajo a la derecha. La dibuja mientras escribes, explica los errores en español, te sugiere el comando correcto si te equivocas (por ejemplo, `\alpha` si escribiste `\alfa`) y la copia con los delimitadores de Moodle, lista para pegar en el foro.
