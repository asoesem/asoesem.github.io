# Figuras del póster «Álgebra y Trigonometría»

Fuentes TikZ de las figuras de `images/formulas/`, tomadas del póster de la
Comisión de Fortalecimiento Matemático (`plots/` del proyecto del póster).
`plantilla.tex` las compila por separado, con el dibujo a la mitad de su
tamaño en el póster para que el texto se lea en una página web:

    pdflatex "\def\figura{ambiguous3}\input{plantilla}"
    pdftocairo -png -singlefile -r 220 plantilla.pdf caso-ambiguo-ejemplo

| Fuente | Imagen |
|---|---|
| triglines-1 | lineas-trigonometricas |
| obsangle | angulos-elevacion-depresion |
| refang-1, refang-2, refang-3 | angulo-referencia-ii, -iii, -iv |
| sine-law | ley-de-senos |
| ambiguous1 | caso-ambiguo |
| ambiguous3 | caso-ambiguo-ejemplo |
| radians, degrees | circulo-radianes, circulo-grados |
