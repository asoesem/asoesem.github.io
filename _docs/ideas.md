# Ideas para más adelante

Ideas que discutimos y que todavía no queremos implementar: la lista de la que vamos tomando trabajo, de a una. Antes de retomar una, revisa qué dicen los datos de uso (`_docs/analytics.md`) sobre lo que ya está publicado: varias dependen de cómo se usen las herramientas de LaTeX.

Cuando una idea se implemente o se descarte, quítala de aquí (y, si se descarta, anota por qué).

## Urgente: los archivos en OneDrive

**Descargar los materiales enlazados desde OneDrive y reemplazar los enlaces.** Los artículos de cursos enlazan a archivos en el OneDrive de la UNED de un estudiante (`unedcr-my.sharepoint.com`); cuando se gradúe, se perderá el acceso y los enlaces dejarán de funcionar. Son 82 enlaces en cuatro artículos (a diciembre de 2026):

| Artículo | PDF | Videos |
|---|---|---|
| `_posts/2023-12-23-logica-y-teoria-de-conjuntos-rev.md` | 19 | 4 |
| `_posts/2024-01-04-geometria-euclidea-1.md` | 21 | 1 |
| `_posts/2025-10-17-geometria-euclidea-2.md` | 18 | — |
| `_posts/2026-01-31-calculo-diferencial.md` | 19 | — |

- Los PDF pueden ir a `documentos/<curso>/`, como los del taller de geometría (`documentos/concites/`).
- Los videos no conviene subirlos al repositorio (GitHub limita cada archivo a 100 MB y el sitio a 1 GB): mejor a YouTube o a un almacenamiento de la asociación, y enlazarlos desde ahí.
- Hay que descargar los archivos mientras el estudiante conserve el acceso, y confirmar que la asociación puede publicarlos (son solucionarios y ejemplos de instrumentos de evaluación).

## LaTeX

**Antes de extender las herramientas, ver cómo se usan.** Las áreas, la referencia y el probador se publicaron el 2 de diciembre de 2026. Conviene esperar unas semanas de datos reales (`latex_probar`, `latex_probador`, `latex_copiar`, `latex_ejemplo`, `latex_sin_resultados`) antes de llevarlas a otras partes del sitio.

- **El probador en `/latex/` y en los artículos con el tema `latex`.** Hoy solo está en las áreas y en la referencia. Retomarla si los datos muestran que el probador se usa: si `latex_probar` y `latex_probador` aparecen con frecuencia y no solo `origen: escribir`.
- **Botón «Probar» en los bloques de código de los artículos** de LaTeX (el de Moodle, el de APA): abrir una fórmula del artículo en el probador. Depende de la idea anterior.
- **Las expresiones de Euclidio en «Para ti»:** una sección de `/para-ti/` con el historial del probador (`asoesem.latex.historial`), donde el lector pueda ver, editar, borrar y abrir en Euclidio sus expresiones guardadas.
- **Autocompletado en el probador:** escribir `\para` y que sugiera `\forall (para todo)`, a partir de los nombres y sinónimos de `comandos.yml`.
- **Comandos de LaTeX para el curso de Física:** un área como las de matemática (`_data/latex/areas.yml`), con unidades, vectores, derivadas respecto del tiempo, notación de física y ejemplos completos (por ejemplo, con el paquete `siunitx` para las unidades). Necesita comandos nuevos en `comandos.yml`.
- **Gráficas de funciones con LaTeX y tkz-fct:** una galería como Geometría con LaTeX (tkz-euclide), con los diagramas de tkz-fct que sirvieron en el curso de Cálculo: gráficas de funciones, asíntotas, áreas bajo la curva, rectas tangentes. Se puede reutilizar casi todo: la página, el panel con el código, «Abrir en Overleaf», «Descargar .tex» y el script que compila los ejemplos y genera sus imágenes (`_scripts/geometria_latex.py`).
- **Compilar con TeXLive.net y un laboratorio interactivo:** compilar un documento completo, no solo una fórmula con MathJax.
- **Un editor de documentos LaTeX en línea.**
- **Una plantilla APA para Overleaf,** que acompañe al artículo «Cómo escribir un documento APA en LaTeX».
- **Revisar qué versión de MathJax usan los foros de la UNED:** el probador anterior mostraba una advertencia sobre `\require`; confirmar que lo que el probador da por bueno también funciona en Moodle.

## Formularios

Hay 14 formularios en `/formulas/` (diciembre de 2026): el póster «Álgebra y Trigonometría», funciones, función lineal y cuadrática, binomio de Newton, lógica y conjuntos.

- **Un formulario de cálculo diferencial:** límites, continuidad, derivadas de tabla, reglas de derivación (producto, cociente, cadena), derivada implícita, aplicaciones (rectas tangentes, máximos y mínimos, concavidad). Puede apoyarse en el artículo del curso de Cálculo Diferencial de la UNED (`_posts/2026-01-31-calculo-diferencial.md`) y en el de demostraciones de límites.
- **Más formularios:** otros temas (integrales de tabla, geometría, probabilidad) y los otros pósteres. Gráficos que podrían sumarse: la exponencial y el logaritmo con un deslizador para la base, las cónicas con sus parámetros.
- **Navegar entre formularios y artículos relacionados:** desde cada formulario, enlaces a los formularios del mismo tema (o que lo complementan: lógica ↔ conjuntos, funciones ↔ función lineal y cuadrática) y a los artículos del sitio sobre ese tema, por ejemplo con un campo `relacionados` en los datos del formulario. Hoy solo algunos tienen la caja del final (`formulario__ver`) y enlaces sueltos en las notas.
- **Guardar formularios en «Para ti»:** que el lector guarde un formulario como guarda un artículo (`asoesem.guardados` y la pestaña «Guardados» de `/para-ti/`).
- **Buscar en los formularios y marcar los favoritos:** con más formularios cuesta encontrar el que se busca. Una búsqueda en el índice `/formulas/` (por título, sección y nombre de fórmula, ignorando tildes como la de las áreas de LaTeX) y una estrella para marcar favoritos, que se muestren primero en el índice.

## Geometría con LaTeX

- **Los talleres como retos** (fase 2 de la galería): ejercicios para construir un diagrama, con la solución en la galería.
- **La foto original de la pirámide:** hoy se usa una imagen fija de reemplazo (`imagen_fija` en `ejemplos.json`).
- **Miniaturas WebP más livianas** en la galería.

## Contenido

- **Páginas a partir de los pósteres de los cursos de la UNED.** Hay una colección de pósteres en LaTeX con el material y las fórmulas de varios cursos de matemática; cada uno puede convertirse en formularios (ver «Más formularios»). La descarga del póster (PDF y `.tex`) espera a que el autor lo adapte al sitio.
- **Demostraciones:** contenido sobre cómo demostrar (directa, por contradicción, contrarrecíproca, por inducción, por casos), con plantillas para escribirlas, tomando como referencia *The Book of Proof* (Richard Hammack, de libre acceso). Se complementa con el área de LaTeX de Lógica y demostraciones.
- **Una serie sobre división de polinomios** (división larga y sintética, teorema del residuo y del factor), como la serie de factorización, con su práctica.
- **Versiones prácticas de los artículos formales.** Los artículos de identidades trigonométricas (partes 1 y 2) y el de demostraciones de límites están escritos para el público formal (demostraciones completas) y casi no tienen lectores, mientras que la mayoría de las visitas son del público práctico. Escribir para cada uno una versión práctica (qué dice la identidad o el límite, cómo se usa, ejemplos resueltos, errores comunes, práctica), enlazada con la formal en ambos sentidos («Ver la demostración» / «Cómo se usa»). Empezar por trigonometría, que además completa la serie de trigonometría de abajo.
- **Una serie sobre trigonometría.** Las áreas de LaTeX ya cubren la notación; faltan los artículos.
- **Libros recomendados:** una sección con libros por curso o por tema, y una columna de reseñas de libros.

## Herramientas interactivas

Recursos independientes en `recursos/` (ver «Resources» en `CLAUDE.md`).

- **Tablas de verdad y diagramas de Venn como recursos propios:** ya existen como gráficos en los formularios de lógica y conjuntos (`tabla-verdad`, `diagrama-venn`). Faltaría, si se usan: copiar el código de LaTeX de la tabla de verdad, y definir los conjuntos por extensión (`A = {1, 2, 3}`) para ver sus elementos en cada región.
- **Una calculadora científica básica:** operaciones, potencias y raíces, trigonométricas (en grados y radianes), logaritmos, memoria e historial, para los lectores que resuelven ejercicios en el sitio.

## El sitio

- **Fórmulas anchas en el teléfono:** algunas fórmulas centradas con `aligned` (por ejemplo, en `demostraciones-identidades-trigonometricas-parte-1`) miden el doble del ancho de la pantalla y su primera fila queda fuera de la vista. Opciones: el salto de línea automático de MathJax 4 para fórmulas centradas (`displayOverflow: 'linebreak'`), un desplazamiento horizontal visible, o reescribirlas en más líneas.
- **El organigrama de `/organizacion/` como diagrama Mermaid** en lugar de la imagen `images/125.png` (`_pages/organization.md`): se puede editar como texto cuando cambie la Junta Directiva, se ve nítido en cualquier pantalla y se adapta al modo oscuro. El sitio ya carga Mermaid (`jekyll-mermaid`).

- **Conectar los artículos de un mismo tema:** hay artículos sobre los mismos temas que no se enlazan entre sí. Revisarlos por tema y agregar enlaces en el texto, o una serie (`_data/series.yml`) donde tengan un orden de lectura.
- **Más artículos en «Sigue leyendo»:** la sección del final del artículo (`_includes/more-from-topic.html`) parece tener espacio para mostrar más artículos.

## Google Analytics

- **Registrar como dimensiones** los parámetros que hoy no aparecen en los informes (`total`, `tipo`, `temas`, `nuevos`), si una pregunta los necesita.
- **Revisar el formato de copia** cuando haya datos de `latex_copiar`: desde diciembre de 2026, «Solo el código» es el formato predeterminado de Euclidio y el único de los formularios. Si muchos lectores cambian a `\(…\)` para Moodle, reconsiderar el predeterminado.
