---
layout: post
title: "Introducción a la lógica"
description: "Un recorrido por los fundamentos de la lógica matemática que se usan al escribir demostraciones: proposiciones, conectores y tablas de verdad, la condicional y sus variaciones, condiciones necesarias y suficientes, predicados y cuantificadores, argumentos, reglas de inferencia y el álgebra de proposiciones."
subtitle: "Los fundamentos de la lógica matemática que se usan a diario al escribir demostraciones: proposiciones, conectores, cuantificadores y reglas de inferencia."
date: 2025-04-25T08:00:00-06:00
author: edalorzo
image: '/images/143.png'
tags: [lógica]
keywords: [lógica proposicional, tablas de verdad, implicación material, condición necesaria y suficiente, cuantificadores, reglas de inferencia, modus ponens, álgebra de proposiciones]
toc: true
---

Un breve estudio de algunos de los aspectos más elementales y fundamentales de la lógica matemática será muy útil para comprender algunas de las reglas de la lógica que a menudo se usan en los argumentos matemáticos. Las demostraciones geométricas se suelen escribir en lenguaje natural; no obstante, es común estudiar la lógica usando un lenguaje formal llamado *álgebra de proposiciones*. Los mismos principios presentes en el álgebra de proposiciones se pueden extrapolar a la hora de escribir demostraciones geométricas en lenguaje natural.

## Proposición

Una **proposición** es un enunciado que se caracteriza como una afirmación de algo que puede ser "verdadero" o "falso".

Por ejemplo:

* _"El número $$\sqrt{2}$$ es irracional"_, es una proposición verdadera.
* _"Un triángulo isósceles tiene tres lados desiguales"_, es una proposición falsa.

Las proposiciones se denotan con variables como $$p$$, $$q$$, $$r$$, etc. Por ejemplo:

* $$p$$: El número 5 es un número primo.
* $$q$$: El número 6 es un número compuesto.

Donde $$p$$ y $$q$$ son proposiciones verdaderas.

## Proposición compuesta

Una **proposición compuesta** es aquella en donde hay una yuxtaposición de dos o más proposiciones conectadas por un **conector lógico**. El valor de verdad de la proposición compuesta depende del valor de verdad de las proposiciones que la componen y del comportamiento de los conectores lógicos involucrados en la expresión. Por lo tanto, es importante comprender el comportamiento de los conectores lógicos, a saber:

* $$\neg$$ (negación, no)
* $$\vee$$ (disyunción, o)
* $$\veebar$$ (disyunción exclusiva, o)
* $$\wedge$$ (conjunción, y)
* $$\rightarrow$$ (condicional, si...entonces)
* $$\leftrightarrow$$ (bicondicional o equivalencia, si y solo si)

## Negación

La **negación** de una proposición $$p$$ se simboliza con $$\neg p$$ (que se lee "no $$p$$") y su comportamiento se representa en la siguiente **tabla de verdad**:

| $$p$$ | $$\neg p$$ |
| :---: | :---: |
| V | F |
| F | V |

Por ejemplo:

* $$p$$: Pedro es astuto.
* $$\neg p$$: Pedro no es astuto.

## Disyunción

La **disyunción** de dos proposiciones $$p$$ y $$q$$ se simboliza como $$p \lor q$$ (que se lee "$$p$$ o $$q$$") y su comportamiento se representa en la siguiente tabla de verdad:

| $$p$$ | $$q$$ | $$p \lor q$$ |
| :---: | :---: | :---: |
| V | V | V |
| V | F | V |
| F | V | V |
| F | F | F |

Por ejemplo:

* $$p$$: Pedro es astuto.
* $$q$$: Pedro es afortunado.
* $$p \lor q$$: Pedro es astuto o Pedro es afortunado.

Es importante hacer notar que una disyunción es verdadera si una o ambas proposiciones son verdaderas. Es importante señalar esto porque en el lenguaje natural, a menudo, se usa la conjunción disyuntiva "o" para distinguir entre dos opciones mutuamente exclusivas. Por ejemplo, en oraciones como "¿prefieres café o té?" o "¿el televisor está encendido o apagado?".

## Disyunción exclusiva

La **disyunción exclusiva** de dos proposiciones $$p$$ y $$q$$ se simboliza como $$p \veebar q$$ (que se lee "o bien $$p$$ o bien $$q$$") y su comportamiento se representa en la siguiente tabla de verdad:

| $$p$$ | $$q$$ | $$p \veebar q$$ |
| :---: | :---: | :---: |
| V | V | F |
| V | F | V |
| F | V | V |
| F | F | F |

Por ejemplo:

* $$p$$: El bombillo está apagado.
* $$q$$: El bombillo está encendido.
* $$p \veebar q$$: O bien el bombillo está apagado, o bien está encendido.

La disyunción exclusiva es verdadera si una, pero no ambas proposiciones es verdadera.

## Conjunción

La **conjunción** de dos proposiciones $$p$$ y $$q$$ se simboliza como $$p \land q$$ (que se lee "$$p$$ y $$q$$") y su comportamiento se representa en la siguiente tabla de verdad:

| $$p$$ | $$q$$ | $$p \land q$$ |
| :---: | :---: | :---: |
| V | V | V |
| V | F | F |
| F | V | F |
| F | F | F |

Por ejemplo:

* $$p$$: Pedro es astuto.
* $$q$$: Pedro es afortunado.
* $$p \land q$$: Pedro es astuto y Pedro es afortunado.

## Condicional o implicación

La **condicional** de dos proposiciones $$p$$ y $$q$$ se simboliza como $$p \rightarrow q$$ (que se lee "si $$p$$ entonces $$q$$" o "$$p$$ implica $$q$$") y su comportamiento se representa en la siguiente tabla de verdad:

| $$p$$ | $$q$$ | $$p \rightarrow q$$ |
| :---: | :---: | :---: |
| V | V | V |
| V | F | F |
| F | V | V |
| F | F | V |

En la expresión $$p \rightarrow q$$, a $$p$$ se lo conoce como el _antecedente, hipótesis o suposición_, mientras que a $$q$$ como el _consecuente, tesis o conclusión_.

Por ejemplo:

* $$p$$: 2 es un número par.
* $$q$$: 2 + 1 es un número impar.
* $$p \rightarrow q$$: Si 2 es un número par, entonces 2 + 1 es un número impar.

La implicación suele ser motivo de gran confusión al inicio porque la mayoría estamos acostumbrados a lo que se conoce como la _implicación lógica_, donde el consecuente depende lógicamente del antecedente, pero la implicación arriba descrita se conoce como _implicación material_, que es una forma mucho más general del concepto lógico donde el antecedente y consecuente son dos proposiciones cualesquiera, sin que tenga que mediar alguna relación causal entre ellas.

### Implicación lógica

Por lo general, implicaciones como las siguientes son intuitivamente lógicas para todo el mundo:

* Si un número es divisible entre 4, entonces es par.
* Si un triángulo es equilátero, entonces es isósceles.
* Si $$x > 3$$, entonces $$x > 1$$.
* Si todos los filósofos son pensadores y Juan es un filósofo, entonces Juan es un pensador.

En este tipo de implicación el consecuente se sigue necesariamente del antecedente: es imposible que el antecedente sea verdadero y el consecuente falso. Esa necesidad no proviene de una relación de causa y efecto ("si no bebes agua, te deshidratarás") ni de un compromiso ("si donas, tu empresa igualará la cantidad"), sino de las definiciones y de las reglas de la lógica.

Usualmente este tipo de implicación se suele representar como $$p \Rightarrow q$$ para distinguirla de la implicación material.

### Implicación material

La implicación material es una forma más general de representar expresiones de la forma "si...entonces" en donde las proposiciones son independientes y no existe una obligación de que guarden alguna relación causal entre sí. Algunas implicaciones materiales pueden sonar ilógicas en lenguaje natural, pero son verdaderas. Por ejemplo:

* Si en Marte hay cebras, entonces el número 7 es primo.
* Si 2 + 2 = 5, entonces la velocidad de la luz es de 100 metros por segundo.

Al analizar la tabla de verdad de una condicional de la forma $$p \rightarrow q$$ podemos ver que esta solo es falsa si la hipótesis $$p$$ es verdadera, pero la conclusión $$q$$ es falsa. En todos los demás casos la condicional es verdadera.

Curiosamente, las dos implicaciones del ejemplo anterior son verdaderas. En ambas el antecedente es falso (en Marte no hay cebras y 2 + 2 no es 5) y, por el principio de _verdad vacua_, si el antecedente es falso la condicional es verdadera sin importar el valor de verdad del consecuente. En la primera el consecuente es verdadero; en la segunda es falso, y aun así la condicional es verdadera.

La clave para diferenciar entre la implicación material y la implicación lógica reside en reconocer que:

* La implicación material es un operador del lenguaje formal definido por una tabla de verdad y no implica necesariamente una conexión semántica o causal entre el antecedente y el consecuente.
* La implicación lógica es una relación meta-lingüística de consecuencia necesaria, que asegura que la conclusión se sigue ineludiblemente de las premisas en cualquier modelo.

Esta distinción es fundamental tanto para la correcta interpretación de fórmulas en lógica proposicional y de primer orden, como para el análisis de la validez de argumentos en contextos formales y en la escritura de demostraciones.

Para comprender este tipo de condicional un poco mejor, a veces, ayuda pensar en la condicional como una promesa que se debe cumplir. Mientras la promesa no se rompa, la condicional es verdadera. Solo se torna falsa si la promesa se rompe.

* $$p$$: hoy me pagan.
* $$q$$: hoy cancelo mis deudas.
* $$p \rightarrow q$$: Si hoy me pagan, entonces hoy cancelo mis deudas.

Si consideramos a la condicional $$p \rightarrow q$$ como una promesa, entonces podemos interpretar su valor de verdad de la siguiente manera:

| $$p$$ | $$q$$ | $$p \rightarrow q$$ | Descripción |
| :---: | :---: | :---: | :--- |
| V | V | V | Hoy me pagaron y cancelé mis deudas. La promesa se cumplió. |
| V | F | F | Hoy me pagaron, pero no cancelé mis deudas. Se rompió la promesa. |
| F | V | V | Hoy no me pagaron, por lo que no estoy obligado a pagar mis deudas (aunque igual las cancelé). La promesa no se rompió. |
| F | F | V | Hoy no me pagaron, por lo que no estoy obligado a cancelar mis deudas (así que no las cancelé). La promesa no se rompió. |

Nótese que el individuo solo puede romper la promesa si le pagan (_hipótesis verdadera_), pero si no le pagan (_hipótesis falsa_), no puede romper su promesa, porque la _hipótesis_ de la condicional no se cumplió. Es por eso que si no le pagan, sin importar lo que haga (pague o no pague las deudas), su promesa no se rompe y la condicional sigue siendo verdadera.

Un ejemplo similar sería una condicional como la siguiente: el profesor le dijo a Pedro que "si sacaba un 100 en la tarea comprensiva pasaría el curso". La única forma para que esta condicional sea falsa sería que Pedro saque un 100 en la comprensiva y que el profesor lo repruebe de todas maneras. No obstante, si Pedro saca un 100, y aprueba el curso, entonces la promesa se cumple y la condicional es verdadera. Por otro lado, si Pedro no saca un 100 en la comprensiva (_hipótesis falsa_), entonces el profesor no está en la obligación de aprobarlo: puede aprobarlo o reprobarlo sin faltar a su promesa. Si decide aprobar a Pedro (por cualesquiera otras razones) o si decide reprobarlo (p.ej. por no obtener suficientes puntos en la comprensiva), la promesa no se rompe (pues estaba _condicionada_ a que Pedro obtuviera un 100 en la tarea comprensiva). Por lo tanto, si Pedro no saca 100 en la comprensiva, la condicional sería verdadera sin importar lo que decida hacer el profesor.

### Recíproca o conversa

Dada una proposición de la forma $$p \rightarrow q$$, decimos que la condicional recíproca o conversa sería $$q \rightarrow p$$. La recíproca y la condicional no siempre coinciden en su valor de verdad.

Por ejemplo:

* Condicional: Si es perro, entonces es mamífero.
* Recíproca: Si es mamífero, entonces es perro.

Claramente, la condicional siempre es verdadera, pero la recíproca no, pues existen muchos mamíferos que no son perros.

### Contrapositiva

Dada una proposición de la forma $$p \rightarrow q$$, decimos que la contrapositiva (también llamada contrarrecíproca) es $$\neg q \rightarrow \neg p$$. La contrapositiva conserva el mismo valor de verdad que la condicional original.

Por ejemplo:

* Condicional: Si es perro, entonces es mamífero.
* Contrapositiva: Si no es mamífero, entonces no es perro.

Podemos ver que ambas proposiciones son verdaderas.

### Inversa

Dada una proposición de la forma $$p \rightarrow q$$, decimos que la inversa es $$\neg p \rightarrow \neg q$$. Al igual que la recíproca, la inversa no siempre coincide en su valor de verdad con la condicional.

Por ejemplo:

* Condicional: Si es perro, entonces es mamífero.
* Inversa: Si no es perro, entonces no es mamífero.

La inversa es falsa, pues un gato no es perro y sin embargo es mamífero. Nótese que la inversa es la contrapositiva de la recíproca, por lo que la inversa y la recíproca siempre tienen el mismo valor de verdad.

### Variaciones de la condicional

| $$p$$ | $$q$$ | Condicional<br>$$p \rightarrow q$$ | Recíproca<br>$$q \rightarrow p$$ | Inversa<br>$$\neg p \rightarrow \neg q$$ | Contrapositiva<br>$$\neg q \rightarrow \neg p$$ |
| :---: | :---: | :---: | :---: | :---: | :---: |
| V | V | V | V | V | V |
| V | F | F | V | V | F |
| F | V | V | F | F | V |
| F | F | V | V | V | V |

## Bicondicional o equivalencia

La bicondicional (también conocida como equivalencia) de dos proposiciones $$p$$ y $$q$$ se simboliza como $$p \leftrightarrow q$$ (que se lee "$$p$$ si y solo si $$q$$") y su comportamiento se representa en la siguiente tabla de verdad:

| $$p$$ | $$q$$ | $$p \leftrightarrow q$$ |
| :---: | :---: | :---: |
| V | V | V |
| V | F | F |
| F | V | F |
| F | F | V |

Por ejemplo:

* $$p$$: Pedro es astuto.
* $$q$$: Pedro saca buenas notas.
* $$p \leftrightarrow q$$: Pedro es astuto si y solo si Pedro saca buenas notas.

El uso del símbolo $$\leftrightarrow$$ sugiere que una bicondicional es equivalente con la proposición $$(p \rightarrow q) \land (q \rightarrow p)$$, es decir, la bicondicional equivale a la condicional y su recíproca, como se evidencia en la siguiente tabla de verdad:

| $$p$$ | $$q$$ | $$p \rightarrow q$$ | $$q \rightarrow p$$ | $$(p \rightarrow q) \land (q \rightarrow p)$$ |
| :---: | :---: | :---: | :---: | :---: |
| V | V | V | V | V |
| V | F | F | V | F |
| F | V | V | F | F |
| F | F | V | V | V |

Nótese que la bicondicional es verdadera cuando ambas proposiciones tienen el mismo valor de verdad: si las dos son verdaderas o si las dos son falsas. En este último caso, tanto la condicional como su recíproca tienen el antecedente falso, así que ambas son verdaderas por verdad vacua.

Al igual que con el caso de la condicional, una bicondicional lógica es aquella en donde las proposiciones guardan alguna relación lógica entre sí.

Por ejemplo:

* $$p$$: El triángulo es equilátero.
* $$q$$: El triángulo es equiángulo.
* $$p \iff q$$: El triángulo es equilátero si y solo si es equiángulo.

Mientras que una bicondicional material no tiene tal restricción, y las proposiciones en la bicondicional no necesariamente guardan alguna relación lógica entre sí.

Por ejemplo:

* $$p$$: El número 4 es primo.
* $$q$$: Hay cebras en Marte.
* $$p \leftrightarrow q$$: El número 4 es primo si y solo si hay cebras en Marte.

En este último ejemplo, ambas proposiciones son falsas, por lo tanto la bicondicional $$p \leftrightarrow q$$ es verdadera.

## Suficiencia y necesidad

Los enunciados condicionales son especialmente importantes en lógica porque expresan la relación entre condiciones necesarias y suficientes.

Se dice que $$p$$ es una _condición suficiente_ para $$q$$ cuando la ocurrencia de $$p$$ es todo lo que se necesita para la ocurrencia de $$q$$. Por ejemplo, ser un perro es una condición suficiente para ser un mamífero. Por otro lado, se dice que $$q$$ es una _condición necesaria_ para $$p$$ cuando $$p$$ no puede ocurrir sin la ocurrencia de $$q$$. Por ejemplo, para encender el vehículo, el vehículo debe tener combustible.

Para aclarar más la idea, supongamos que te dan una caja de cartón grande y cerrada. Además, supongamos que te dicen que hay un perro en la caja. Entonces sabes con certeza que hay un mamífero en la caja. No se necesita información adicional para sacar esta conclusión. Esto significa que ser un perro es suficiente para ser un mamífero. Sin embargo, ser un perro no es necesario para ser un mamífero, porque si te dicen que la caja contiene un gato, puedes concluir con la misma certeza que contiene un mamífero. En otras palabras, no es necesario que la caja contenga un perro para que contenga un mamífero. Podría igualmente contener un gato, un ratón, una ardilla o cualquier otro mamífero.

Por otra parte, supongamos que te dicen que cualquier cosa que haya en la caja no es un mamífero. Entonces sabes con certeza que no hay ningún perro en la caja. La razón por la que puedes llegar a esta conclusión es que ser un mamífero es necesario para ser un perro. Si no hay ningún mamífero, tampoco hay perro. Sin embargo, ser un mamífero no es suficiente para ser un perro, porque si te dicen que la caja contiene un mamífero, no puedes, a partir de esta sola información, concluir que contiene un perro. Podría contener un gato, un ratón, una ardilla, etcétera.

En una condicional del tipo $$p \Rightarrow q$$, se dice que $$p$$ es suficiente para $$q$$, y que $$q$$ es necesario para $$p$$.

Si al analizar la recíproca $$q \Rightarrow p$$ se cumple que $$q$$ es suficiente para $$p$$, y que $$p$$ es necesario para $$q$$, entonces estamos ante una equivalencia $$p \Leftrightarrow q$$, que significa que $$p$$ es condición suficiente y necesaria para $$q$$.

Veamos algunos otros ejemplos:

* Ser un cuadrado es suficiente (mas no necesaria) condición para ser un rectángulo.
* Ser un rectángulo es necesaria (mas no suficiente) condición para ser un cuadrado.

En la primera, la condición es suficiente, pero no necesaria, porque todos los cuadrados son rectángulos, pero no todos los rectángulos son cuadrados. Es decir, $$p \Rightarrow q$$ es verdad siempre, pero la recíproca $$q \Rightarrow p$$ no siempre es verdadera.

En la segunda, ser un rectángulo es necesario para ser un cuadrado, pues todo cuadrado es un rectángulo; pero no es suficiente, pues hay rectángulos que no son cuadrados.

* Que dos triángulos sean congruentes es suficiente y necesaria condición para que tengan las medidas de su lados y ángulos correspondientes iguales.
* Que dos triángulos tengan las medidas de su lados y ángulos correspondientes iguales es necesaria y suficiente condición para que sean congruentes.

En este caso, estamos ante una equivalencia $$p \Leftrightarrow q$$. Es decir dos triángulos son congruentes si y solo si las medidas de sus lados y ángulos correspondientes son iguales. Como es una equivalencia, también es válida en la dirección opuesta: los lados y ángulos correspondientes de dos triángulos son iguales si y solo si los dos triángulos son congruentes.

Al hacer demostraciones es muy importante poder hacer este tipo de distinciones en la redacción de postulados, definiciones y axiomas, pues esto permite discernir si éstos se pueden utilizar en una sola dirección o ambas direcciones a la hora de realizar deducciones lógicas en las demostraciones.

## Tautología

Se denomina tautología a una proposición que es cierta para cualquier valor de verdad de sus componentes.

Por ejemplo, la expresión $$(p \land q) \rightarrow p$$ es una tautología:

| $$p$$ | $$q$$ | $$p \land q$$ | $$(p \land q) \rightarrow p$$ |
| :---: | :---: | :---: | :---: |
| V | V | V | V |
| V | F | F | V |
| F | V | F | V |
| F | F | F | V |

## Contradicción

Una contradicción o falacia es la negación de una tautología; es decir, es una proposición falsa sin importar cuál sea el valor de verdad de sus componentes.

Por ejemplo, la expresión $$p \land \neg p$$ es una contradicción:

| $$p$$ | $$\neg p$$ | $$p \land \neg p$$ |
| :---: | :---: | :---: |
| V | F | F |
| F | V | F |

## Contingencia

Una contingencia es una proposición que, en algunas ocasiones, es verdadera y falsa en otras.

Por ejemplo, la expresión $$(p \lor r) \leftrightarrow (r \land q)$$ es una contingencia:

| $$p$$ | $$r$$ | $$q$$ | $$p \lor r$$ | $$r \land q$$ | $$(p \lor r) \leftrightarrow (r \land q)$$ |
| :---: | :---: | :---: | :---: | :---: | :---: |
| V | V | V | V | V | V |
| V | V | F | V | F | F |
| V | F | V | V | F | F |
| V | F | F | V | F | F |
| F | V | V | V | V | V |
| F | V | F | V | F | F |
| F | F | V | F | F | V |
| F | F | F | F | F | V |

## Equivalencia lógica

Si dos proposiciones compuestas $$A$$ y $$B$$ tienen tablas de verdad idénticas, entonces se dice que son lógicamente equivalentes. Dicho de otro modo, $$A$$ y $$B$$ son equivalentes cuando la bicondicional $$A \leftrightarrow B$$ es una tautología. Se denota como:

$$A \equiv B$$

Por ejemplo, como vimos al estudiar la contrapositiva, $$p \rightarrow q \equiv \neg q \rightarrow \neg p$$.

## Predicados

Un enunciado como "$$x$$ es par" no se considera una proposición, pues su valor de verdad no se puede determinar sin conocer el valor de la variable $$x$$. Sin embargo, la escritura matemática casi siempre tiene que lidiar con este tipo de enunciados donde se expresan ideas matemáticas en términos de una o más variables desconocidas.

Un predicado (o función proposicional) es un enunciado cuyo valor de verdad depende de una o más variables. Una vez que le asignamos valores a dichas variables el enunciado se convierte en una proposición.

Se utiliza una notación de función para denotar un predicado.

Por ejemplo:

* $$p(x)$$: $$x$$ es par.
* $$q(x,y)$$: $$x$$ es más pesado que $$y$$.

Luego, la proposición $$p(8)$$ es verdadera, mientras que la proposición $$q(\text{pluma, ladrillo})$$ es falsa.

Implícito en el predicado está el dominio (o universo) de valores que la(s) variable(s) puede(n) tomar. Para $$p(x)$$ el dominio podría ser el conjunto de los números enteros; para $$q(x,y)$$ su dominio podría ser una colección de objetos físicos. Usualmente se especifica el dominio junto con el predicado, a menos que sea evidente de su contexto.

Las ecuaciones son predicados. Por ejemplo, podríamos decir que $$e(x): x^2-x-6=0$$. En cuyo caso $$e(3)$$ es verdadero, y $$e(4)$$ es falso.

## Cuantificadores lógicos

Por sí solos, los predicados no son proposiciones, pues contienen variables libres. Los podemos convertir en proposiciones por medio de asignarles valores específicos de su dominio, pero, a menudo, nos gustaría poder describir un conjunto de valores específico para las variables de un predicado. Un cuantificador modifica un predicado para describir si algunos o todos los elementos del dominio satisfacen el predicado.

| Cuantificador | Operador | Ejemplo | Significado |
| :--- | :---: | :---: | :--- |
| Universal | $$\forall$$ | $$\forall{x}$$ | Para todo $$x$$ |
| Existencial | $$\exists$$ | $$\exists{x}$$ | Existe un $$x$$ |
| Existencial único | $$\exists!$$ | $$\exists!{x}$$ | Existe un único $$x$$ |

El cuantificador universal "para todo" se denota con el símbolo $$\forall$$. Así, la proposición

$$\begin{equation*}
    \forall{x},p(x)
\end{equation*}$$

significa que el predicado $$p(x)$$ es verdadero para todo $$x$$ en el dominio.

El cuantificador existencial "existe un" se denota con el símbolo $$\exists$$. Así, la proposición

$$\begin{equation*}
    \exists{x},p(x)
\end{equation*}$$

significa que existe un elemento $$x$$ del dominio tal que el predicado $$p(x)$$ es verdadero.

Por ejemplo, si $$e(x): x^2-x-6=0$$, entonces la expresión $$\exists{x},e(x)$$ nos dice que existe un número real $$x$$ tal que $$x^2-x-6=0$$, o simplemente que la ecuación $$x^2-x-6=0$$ tiene una solución.

Con el uso del cuantificador, la variable $$x$$ deja de ser una variable libre ya que el cuantificador cambia el rol que juega en el enunciado.

## Cuantificador universal implícito

Supongamos que $$p(x)$$ y $$q(x)$$ son predicados sobre un elemento $$x \in X$$, la expresión $$p(x) \rightarrow q(x)$$ se interpreta como si tuviera un cuantificador universal implícito.

Es decir, la expresión $$p(x) \rightarrow q(x)$$ se entiende como $$\forall{x \in X},\, (p(x) \rightarrow q(x))$$.

Por ejemplo:

Usando el conjunto de todos los carros como el dominio de $$x$$:

$$\begin{equation*}
    \begin{split}
        p(x) &: \textit{x produce un buen kilometraje.} \\
        q(x) &: \textit{x es grande.} \\
    \end{split}
\end{equation*}$$

Entonces la expresión $$q(x) \rightarrow \neg p(x)$$ se entiende como $$\forall{x},\, (q(x) \rightarrow \neg p(x))$$, que se puede traducir como:

"Para todos los carros x, si x es grande, entonces x no produce un buen kilometraje."

Aunque lo común es encontrarse este tipo de enunciados expresados de formas diferentes.

Por ejemplo:

"Todos los carros grandes tienen mal kilometraje."

O alternativamente:

"No existe un carro grande que tenga buen kilometraje."

Este tipo de traducciones de la lógica de predicados al lenguaje natural ejemplifica que la implicación o condicional no siempre es una traducción literal, o que no siempre es visiblemente obvia. Tener presente este aspecto resulta fundamental en el desarrollo de las demostraciones, pues, a menudo, los postulados, definiciones y teoremas se expresan en lenguaje natural y se requiere de cierta perspicacia y práctica para distinguir que, en el fondo, se tratan de una implicación.

Adicionalmente, supongamos que $$X$$ es un conjunto y que $$q(x)$$ es una función proposicional tal que $$\forall{x \in X}, q(x)$$, entonces, podemos decir, de forma equivalente que:

$$(x \in X) \rightarrow q(x)$$

## Negación de cuantificadores

Usualmente una expresión escrita con un cuantificador de un tipo puede ser negada al expresarse en función del cuantificador del tipo opuesto.

Por ejemplo, si decimos que "todas las personas son mentirosas", su negación "no todas las personas son mentirosas" equivale a decir que "existe una persona que no es mentirosa". A esto se le llama negación universal y se representa simbólicamente como:

$$\neg (\forall{x},p(x)) \equiv \exists{x},\neg p(x)$$

Por otro lado si decimos que "existe un estudiante extranjero en la clase", su negación "no existe un estudiante extranjero en la clase" equivale a decir que "ningún estudiante de la clase es extranjero". A esto se le llama negación existencial y se representa simbólicamente como:

$$\neg(\exists{x},p(x)) \equiv \forall{x},\neg p(x)$$

## Argumentos

Un argumento, en su forma más básica, es un grupo de afirmaciones, de las cuales una o más premisas respaldan a una de las otras (la conclusión) o dan razones para creer en ella. Todos los argumentos pueden clasificarse en uno de dos grupos básicos: aquellos en los que las premisas realmente respaldan la conclusión y aquellos en las que no lo hacen. Se dice que los primeros son buenos argumentos, y los segundos, malos argumentos. El propósito de la lógica, como ciencia que evalúa los argumentos, es, por tanto, desarrollar métodos y técnicas que nos permitan distinguir los buenos argumentos de los malos.

Los enunciados que componen un argumento se dividen en una o más premisas y una y sólo una conclusión. Las premisas son los enunciados que exponen las razones o evidencias, y la conclusión es el enunciado que las evidencias implican o afirman respaldar. En otras palabras, la conclusión es el enunciado que afirma lo que se desprende de las premisas. A continuación se muestra un ejemplo de un argumento:

$$\begin{array}{l}
\text{Todos los estudiantes leen libros.} \\
\text{Alfredo es un estudiante.} \\
\hline
\text{Alfredo lee libros.}
\end{array}$$

La línea horizontal se puede leer como "_por lo tanto_".

Es posible seguir este mismo patrón y construir un argumento en donde las premisas no soportan la conclusión, es decir, un mal argumento:

$$\begin{array}{l}
\text{Algunas estrellas de cine son hombres.} \\
\text{Cameron Diaz es una estrella de cine.} \\
\hline
\text{Cameron Diaz es un hombre.}
\end{array}$$

Este tipo de argumento, donde las premisas no soportan la conclusión, se conoce como argumento inválido.

Un argumento se considera válido solo si la conclusión se desprende lógicamente de las premisas. Por otro lado, un argumento se considera sólido si es válido y además todas sus premisas son verdaderas. Si un argumento es sólido, se garantiza que la conclusión es verdadera.

No obstante, es importante señalar que un argumento válido puede tener premisas falsas. Por ejemplo:

$$\begin{array}{l}
\text{Todos los seres humanos son inmortales. (premisa falsa)} \\
\text{Sócrates es un ser humano. (premisa verdadera)} \\
\hline
\text{Sócrates es inmortal. (conclusión falsa)}
\end{array}$$

Este argumento es válido porque si las premisas fueran verdaderas, la conclusión necesariamente se desprendería de ellas. Sin embargo, no es sólido porque la primera premisa es falsa.

Al proceso de razonamiento que se usa para derivar una conclusión de un conjunto de afirmaciones se le conoce también como inferencia. En el sentido amplio del término, “inferencia” y “argumento” se puede utilizar indistintamente. De las premisas del ejemplo anterior se infiere que Sócrates es inmortal.

### Validez argumental

Dado un conjunto de premisas $$p_1, p_2, \dotsc, p_n$$ que llevan a una conclusión $$q$$ se suele representar como:

$$p_1, p_2, \dotsc, p_n \vdash q$$

Se dice que el argumento $$p_1, p_2, \dotsc, p_n \vdash q$$ es válido si $$q$$ es verdadero cuando todas las premisas $$p_1, p_2, \dotsc, p_n$$ son verdaderas.

Por ejemplo, consideremos las proposiciones:

* Si dos lados de un triángulo son congruentes, entonces los ángulos opuestos son congruentes.
* Dos lados de un triángulo no son congruentes.
* Por lo tanto, los ángulos opuestos no son congruentes.

¿Es este argumento válido?

Bueno, podemos representar este argumento como:

$$p \rightarrow q, \neg p \vdash \neg q$$

Y analizar su tabla de verdad para comprobar si se cumple que siempre que las premisas sean verdaderas, la conclusión también lo es:

| $$p$$ | $$q$$ | $$\neg p$$ | $$p \rightarrow q$$ | $$\neg q$$ |
| :---: | :---: | :---: | :---: | :---: |
| V | V | F | V | F |
| V | F | F | F | V |
| F | V | V | V | F |
| F | F | V | V | V |

En la tercera fila ($$p$$ falsa y $$q$$ verdadera) ambas premisas, $$p \rightarrow q$$ y $$\neg p$$, son verdaderas, pero la conclusión $$\neg q$$ es falsa. Por lo tanto, este argumento es inválido: se trata de una falacia conocida como _negación del antecedente_.

## Condicional y argumento

Una proposición condicional no es un argumento, porque no cumple con la definición dada anteriormente. En un argumento, al menos un enunciado debe afirmar presentar evidencia, y debe haber también una afirmación de que esta evidencia implica algo. Sin embargo, en un enunciado condicional, no hay ninguna afirmación de que, ni el antecedente ni el consecuente, presenten evidencia. Es decir, no hay ninguna afirmación de que ni el antecedente ni el consecuente sean verdaderos. Solo hay la afirmación de que si el antecedente fuera verdadero, también lo sería el consecuente. Es decir, el condicional (la "promesa") es la afirmación.

El vínculo entre el antecedente y el consecuente se asemeja al vínculo inferencial entre las premisas y la conclusión de un argumento. Sin embargo, existe una diferencia, ya que se afirma que las premisas de un argumento son verdaderas, mientras que no se hace tal afirmación en el caso del antecedente de una condicional. En consecuencia, las condicionales no son argumentos.

Por supuesto, una condicional puede representar evidencia, porque afirma una relación entre dos proposiciones, entonces su contenido inferencial se puede utilizar para formar argumentos válidos. Por ejemplo:

* Si Atlántida está desarrollando armas nucleares, entonces Atlántida es una amenaza para la paz mundial. (Premisa condicional)
* Atlántida está desarrollando armas nucleares. (Afirmación del antecedente de la premisa)
* Por lo tanto, Atlántida es una amenaza para la paz mundial. (Conclusión inferencial)

Nótese que el argumento se compone de dos premisas que afirman evidencia: una es la proposición condicional, y la otra es la afirmación de su antecedente. Esto nos permite utilizar el contenido inferencial de la proposición condicional para derivar una conclusión a partir de las premisas y formar un argumento válido.

## Deducción e inducción

Los argumentos se clasifican en deductivos e inductivos. Un argumento deductivo es un argumento que incorpora la afirmación de que es imposible que la conclusión sea falsa dado que las premisas son verdaderas. Los argumentos deductivos son aquellos que implican un razonamiento necesario. Por otro lado, un argumento inductivo es un argumento que incorpora la afirmación de que es improbable que la conclusión sea falsa dado que las premisas son verdaderas. Los argumentos inductivos implican un razonamiento probabilístico.

El razonamiento inductivo se usa para construir conjeturas (explicaciones) a partir de un conjunto de observaciones. La conjetura es una afirmación no comprobada basada en patrones u observaciones, y se considera probable que sea verdad, aunque no haya sido rigurosamente probada. Por ejemplo, todos los cisnes que Emilia conoce son blancos. Emilia asume entonces que todos los cisnes son blancos.

Un contraejemplo es una excepción al patrón o al conjunto de observaciones que demuestra que la conjetura es falsa. Por ejemplo, si Emilia se topa por primera vez con un cisne negro, su conjetura de que todos los cisnes son blancos quedará demostrada como falsa.

El razonamiento deductivo, por otra parte, utiliza hechos y afirmaciones para llegar a una conclusión de forma lógica.

El factor que influye en nuestra interpretación de un argumento como inductivo o deductivo es la fuerza real del vínculo inferencial entre las premisas y la conclusión. Si la conclusión realmente se sigue con estricta necesidad de las premisas, el argumento es claramente deductivo. En un argumento de este tipo es imposible que las premisas sean verdaderas y la conclusión falsa. Por otra parte, si la conclusión no se sigue con estricta necesidad pero sí con probabilidad, a menudo es mejor considerar el argumento como inductivo.

Ejemplo 1:

* Todos los artistas son extrovertidos.
* David Letterman es un artista.
* Por lo tanto, David Letterman es extrovertido.

Ejemplo 2:

* La gran mayoría de los artistas son extrovertidos.
* David Letterman es un artista.
* Por lo tanto, David Letterman es extrovertido.

En el primer ejemplo, la conclusión se sigue con estricta necesidad de las premisas. Si suponemos que todos los artistas son extrovertidos y que David Letterman es un artista, entonces es imposible que David Letterman no sea extrovertido. Por lo tanto, debemos interpretar este argumento como deductivo. En el segundo ejemplo, la conclusión no se sigue de las premisas con estricta necesidad, pero sí con cierto grado de probabilidad. Si suponemos que las premisas son verdaderas, entonces, basándonos en esa suposición, es probable que la conclusión sea verdadera. Por lo tanto, es mejor interpretar el segundo argumento como inductivo. En este caso, la conjetura se asume como verdadera hasta que se encuentre un contraejemplo que demuestre lo contrario.

## Reglas de inferencia

Una regla de inferencia es un principio o patrón lógico que permite derivar una conclusión a partir de una o más premisas. Es una herramienta formal que se utiliza para justificar los pasos dentro de un argumento. Las reglas de inferencia son utilizadas para asegurar que, si las premisas son verdaderas, la conclusión derivada mediante la aplicación de la regla también será verdadera. Un argumento es el conjunto completo (premisas y conclusión), mientras que la inferencia es el proceso que lleva de las premisas a la conclusión, en otras palabras, el razonamiento que conecta las partes. La inferencia es el mecanismo para demostrar que la conclusión de un argumento realmente se deriva de sus premisas.

### Modus ponens

_Modus ponens_ es una regla de inferencia fundamental en la lógica proposicional. Su nombre proviene del latín y significa "modo que afirma" y es una de las formas más básicas y fundamentales de razonamiento deductivo. El modus ponens tiene la siguiente estructura lógica:

$$\begin{array}{r}
    p \rightarrow q \\
    p \\
    \hline
    \therefore q
\end{array}$$

### Modus tollens

Modus tollens es otra regla de inferencia fundamental en la lógica proposicional. Su nombre proviene del latín y significa "_modo que niega_" y es otra de las formas más básicas y fundamentales de razonamiento deductivo. Modus tollens tiene la siguiente estructura lógica:

$$\begin{array}{r}
    p \rightarrow q \\
    \neg q \\
    \hline
    \therefore \neg p
\end{array}$$

### Otras reglas de inferencia

| Nombre | Inferencia |
| :--- | :---: |
| Modus ponens | $$\begin{array}{r} p \rightarrow q \\ p \\ \hline \therefore q \end{array}$$ |
| Modus tollens | $$\begin{array}{r} p \rightarrow q \\ \neg q \\ \hline \therefore \neg p \end{array}$$ |
| Conjunción | $$\begin{array}{r} p \\ q \\ \hline \therefore p \land q \end{array}$$ |
| Simplificación | $$\begin{array}{r} p \land q \\ \hline \therefore p \end{array} \quad, \quad \begin{array}{r} p \land q \\ \hline \therefore q \end{array}$$ |
| Simplificación disyuntiva | $$\begin{array}{r} p \lor p \\ \hline \therefore p \end{array}$$ |
| Adición | $$\begin{array}{r} p \\ \hline \therefore p \lor q\end{array}$$ |
| Resolución | $$\begin{array}{r} p \lor q \\ \neg p \lor r \\ \hline \therefore q \lor r \end{array}$$ |
| Silogismo disyuntivo | $$\begin{array}{r} p \lor q \\ \neg p \\ \hline \therefore q \end{array}$$ |
| Silogismo hipotético | $$\begin{array}{r} p \rightarrow q \\ q \rightarrow r \\ \hline \therefore p \rightarrow r \end{array}$$ |
| Reductio ad absurdum | $$\begin{array}{r} p \rightarrow q \\ p \rightarrow \neg q \\ \hline \therefore \neg p \end{array}\quad, \quad \begin{array}{r} \neg p \rightarrow q \\ \neg p \rightarrow \neg q \\ \hline \therefore p \end{array}$$ |
| Implicación material | $$\begin{array}{r} p \rightarrow q \\ \hline \therefore \neg p \lor q \end{array}$$ |
| Absorción | $$\begin{array}{r} p \rightarrow q \\ \hline \therefore p \rightarrow (p \land q) \end{array}$$ |
| Exportación | $$\begin{array}{r} (p \land q) \rightarrow r \\ \hline \therefore p \rightarrow (q \rightarrow r) \end{array}$$ |
| Contrapositiva | $$\begin{array}{r} p \rightarrow q \\ \hline \therefore \neg q \rightarrow \neg p \end{array}$$ |
| Doble negación | $$\begin{array}{r} \neg \neg p \\ \hline \therefore p\end{array}$$ |
| Asociativa | $$\begin{array}{r} (p \lor q) \lor r \\ \hline \therefore p \lor (q \lor r) \end{array}$$ |
| Conmutativa | $$\begin{array}{r} p \land q \\ \hline \therefore q \land p \end{array}$$ |
| Distributiva | $$\begin{array}{r} (p \lor q) \land r \\ \hline \therefore (p \land r) \lor (q \land r)\end{array}$$ |
| Ley de De Morgan: negación de la conjunción | $$\begin{array}{r} \neg(p \land q) \\ \hline \therefore \neg p \lor \neg q \end{array}\quad, \quad \begin{array}{r} \neg p \lor \neg q \\ \hline \therefore \neg(p \land q) \end{array}$$ |
| Ley de De Morgan: negación de la disyunción | $$\begin{array}{r} \neg(p \lor q) \\ \hline \therefore \neg p \land \neg q \end{array}\quad, \quad \begin{array}{r} \neg p \land \neg q \\ \hline \therefore \neg(p \lor q) \end{array}$$ |
| Bicondicional | $$\begin{array}{r} p \rightarrow q \\ q \rightarrow p \\ \hline \therefore p \leftrightarrow q\end{array}$$ |
| Eliminación del bicondicional | $$\begin{array}{r} p \leftrightarrow q \\ p \\ \hline \therefore q \end{array} \quad, \quad \begin{array}{r} p \leftrightarrow q \\ q \\ \hline \therefore p \end{array}$$<br>$$\begin{array}{r} p \leftrightarrow q \\ \neg p \\ \hline \therefore \neg q \end{array} \quad, \quad \begin{array}{r} p \leftrightarrow q \\ \neg q \\ \hline \therefore \neg p \end{array}$$<br>$$\begin{array}{r} p \leftrightarrow q \\ p \lor q \\ \hline \therefore p \land q \end{array} \quad, \quad \begin{array}{r} p \leftrightarrow q \\ \neg p \lor \neg q \\ \hline \therefore \neg p \land \neg q \end{array}$$ |

## Álgebra de proposiciones

Las proposiciones equivalentes satisfacen varias leyes que nos permiten reemplazar la aparición de una por otra. En ellas, $$V$$ representa una proposición siempre verdadera y $$F$$, una siempre falsa.

| Ley | Con la disyunción | Con la conjunción |
| :--- | :---: | :---: |
| Idempotencia | $$p \lor p \equiv p$$ | $$p \land p \equiv p$$ |
| Asociatividad | $$(p \lor q) \lor r \equiv p \lor (q \lor r)$$ | $$(p \land q) \land r \equiv p \land (q \land r)$$ |
| Conmutatividad | $$p \lor q \equiv q \lor p$$ | $$p \land q \equiv q \land p$$ |
| Distributividad | $$p \lor (q \land r) \equiv (p \lor q) \land (p \lor r)$$ | $$p \land (q \lor r) \equiv (p \land q) \lor (p \land r)$$ |
| Identidad | $$p \lor F \equiv p$$ | $$p \land V \equiv p$$ |
| Dominación | $$p \lor V \equiv V$$ | $$p \land F \equiv F$$ |
| Complemento | $$p \lor \neg p \equiv V$$ | $$p \land \neg p \equiv F$$ |
| De Morgan | $$\neg(p \lor q) \equiv \neg p \land \neg q$$ | $$\neg(p \land q) \equiv \neg p \lor \neg q$$ |

Y otras equivalencias útiles:

| Ley | Equivalencia |
| :--- | :---: |
| Doble negación | $$\neg \neg p \equiv p$$ |
| Negación de las constantes | $$\neg V \equiv F$$, $$\neg F \equiv V$$ |
| Condicional | $$p \rightarrow q \equiv \neg p \lor q$$ |
| Contrapositiva | $$p \rightarrow q \equiv \neg q \rightarrow \neg p$$ |

## Negación de la condicional

Al desarrollar demostraciones por contradicción puede resultar útil negar alguna premisa. Cuando la premisa es una condicional, es bueno recordar que:

$$p \rightarrow q \equiv \neg p \lor q$$

Entonces, se cumple que:

$$\neg(p \rightarrow q) \equiv p \land \neg q$$
