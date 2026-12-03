#!/bin/sh
# Genera las portadas de los formularios (images/formulas/portada-<id>.png)
# con formulario.tex. Uso: sh _docs/portadas/formularios.sh <carpeta-temporal>
set -e
T=${1:-/tmp/portadas}; mkdir -p "$T"; cp "$(dirname "$0")/formulario.tex" "$T/"
R=$(cd "$(dirname "$0")/../.." && pwd)
portada() {
  (cd "$T" && pdflatex -interaction=nonstopmode -halt-on-error -jobname="$1" "\def\tema{$2}\def\formulas{$3}\input{formulario}" >/dev/null \
    && pdftocairo -png -singlefile -scale-to-x 1200 -scale-to-y 900 "$1.pdf" "$1")
  cp "$T/$1.png" "$R/images/formulas/portada-$1.png"
}
portada algebra "Álgebra" '$(a+b)^2 = a^2 + 2ab + b^2$\\[18pt]$a^2 - b^2 = (a+b)(a-b)$\\[18pt]$a^3 - b^3 = (a-b)(a^2 + ab + b^2)$\\[18pt]$\dfrac{a}{b} + \dfrac{c}{d} = \dfrac{ad + bc}{bd}$'
portada exponentes-y-radicales "Álgebra" '$x^m \cdot x^n = x^{m+n}$\\[18pt]$(x^m)^n = x^{mn}$\\[18pt]$x^{-n} = \dfrac{1}{x^n}$\\[18pt]$x^{\frac{m}{n}} = \sqrt[n]{x^m}$'
portada logaritmos "Álgebra" '$y = \log_b x \iff b^y = x$\\[18pt]$\log_b(xy) = \log_b x + \log_b y$\\[18pt]$\log_b(x^n) = n \log_b x$\\[18pt]$\log_b x = \dfrac{\log_c x}{\log_c b}$'
portada desigualdades-y-valor-absoluto "Álgebra" '$a > b,\ c < 0 \implies ac < bc$\\[18pt]$|a + b| \leq |a| + |b|$\\[18pt]$|a| < b \iff -b < a < b$\\[18pt]$|a| > b \iff a < -b \text{ o } a > b$'
portada numeros-complejos "Álgebra" '$i^2 = -1$\\[18pt]$(a+bi)(c+di) = (ac-bd) + (ad+bc)i$\\[18pt]$\overline{a+bi} = a - bi$\\[18pt]$|a+bi| = \sqrt{a^2+b^2}$'
portada binomio-de-newton "Álgebra" '$(x+y)^n = \displaystyle\sum_{k=0}^{n} \binom{n}{k} x^{n-k} y^k$\\[18pt]$\dbinom{n}{k} = \dfrac{n!}{k!\,(n-k)!}$\\[18pt]$\dbinom{n}{k} + \dbinom{n}{k+1} = \dbinom{n+1}{k+1}$\\[18pt]$n! = n \cdot (n-1)!$'
portada funcion-lineal "Funciones" '$f(x) = mx + b$\\[18pt]$m = \dfrac{y_2 - y_1}{x_2 - x_1}$\\[18pt]$\left(-\dfrac{b}{m},\, 0\right)$\\[18pt]$m_1 \cdot m_2 = -1$'
portada funcion-cuadratica "Funciones" '$f(x) = ax^2 + bx + c$\\[18pt]$x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}$\\[18pt]$V = \left(-\dfrac{b}{2a},\, -\dfrac{\Delta}{4a}\right)$\\[18pt]$\Delta = b^2 - 4ac$'
portada funciones "Funciones" '$f\colon A \to B$\\[18pt]$f(-x) = f(x)$\\[18pt]$(f \circ g)(x) = f(g(x))$\\[18pt]$f^{-1}(f(x)) = x$'
portada geometria-analitica "Geometría analítica" '$d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$\\[18pt]$m = \dfrac{y_2 - y_1}{x_2 - x_1}$\\[18pt]$y - y_1 = m(x - x_1)$\\[18pt]$\dfrac{(x-h)^2}{a^2} + \dfrac{(y-k)^2}{b^2} = 1$'
portada trigonometria "Trigonometría" '$\pi \text{ rad} = 180^\circ$\\[18pt]$\dfrac{a}{\sin\alpha} = \dfrac{b}{\sin\beta} = \dfrac{c}{\sin\gamma}$\\[18pt]$c^2 = a^2 + b^2 - 2ab\cos\gamma$\\[18pt]$\theta_r = \pi - \theta$'
portada logica "Lógica" '$p \to q \equiv \neg q \to \neg p$\\[18pt]$\neg(p \land q) \equiv \neg p \lor \neg q$\\[18pt]$\neg(\forall x,\ P(x)) \equiv \exists x,\ \neg P(x)$\\[18pt]$p \to q,\ p \vdash q$'
portada conjuntos "Teoría de conjuntos" '$A \cup B = \{x : x \in A \lor x \in B\}$\\[18pt]$\overline{A \cap B} = \overline{A} \cup \overline{B}$\\[18pt]$|\mathcal{P}(A)| = 2^{|A|}$\\[18pt]$|A \cup B| = |A| + |B| - |A \cap B|$'
