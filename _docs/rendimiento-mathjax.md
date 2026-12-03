# Rendimiento de MathJax

Por qué los artículos con muchas fórmulas cargaban lento, qué se cambió, qué se probó y se descartó, y qué hay que cuidar. La configuración está en `_layouts/default.html`.

## El problema (diciembre de 2026)

Los artículos con mucho LaTeX tardaban decenas de segundos en el teléfono. `demostraciones-limites` tiene 323 fórmulas (258 en línea, 96 centradas, 88 entornos y 61 referencias `\eqref`).

Mediciones en un teléfono simulado de gama media (procesador 4 veces más lento):

| Artículo | Antes | Después |
|---|---|---|
| `demostraciones-limites` | 30,5 s (5,9 s de bloqueo, 2 087 KB de MathJax) | **6,4 s** (2,8 s, 996 KB) |
| `identidades-trigonometricas-parte-1` | 13,2 s (4,0 s, 2 121 KB) | **4,9 s** (2,0 s, 1 030 KB) |
| `identidades-trigonometricas-parte-2` | 5,5 s (2,0 s, 1 654 KB) | **3,2 s** (1,4 s, 1 026 KB) |

«Listo» es el momento en que MathJax termina de dibujar todas las fórmulas; el bloqueo, el tiempo en que la página no responde (tareas largas).

### La causa

MathJax 4 activa por defecto funciones de accesibilidad: el **enriquecimiento semántico** de cada fórmula y la generación de su **lectura en voz y en braille**, con un motor que descarga reglas **en inglés** (`sre/speech-worker.js`, `sre/mathmaps/en.json`, `nemeth.json`). Era el 80 % del tiempo de carga, y en un sitio en español esa lectura servía de poco.

## La configuración

```js
MathJax = {
  tex: { tags: 'ams' },
  options: {
    menuOptions: {
      settings: { enrich: false, speech: false, braille: false, assistiveMml: true }
    }
  }
};
```

con `tex-mml-chtml.js` (y la misma configuración en el respaldo de `js/latex/nucleo.js`).

- **`menuOptions.settings`:** apaga el enriquecimiento, la voz y el braille. Las opciones `enableEnrichment`, `enableSpeech` y compañía **no** sirven en MathJax 4: lo que decide es la configuración del menú.
- **`assistiveMml: true`:** una copia invisible de cada fórmula en MathML, que VoiceOver, NVDA y TalkBack leen con su propia voz, en español. Se pierde el «explorador» de MathJax (recorrer una fórmula parte por parte con el teclado), que casi no se usa y funcionaba en inglés.

Las referencias a ecuaciones son ahora **enlaces de verdad**, del color de acento (`mjx-container a[href]` en `_sass/2-base/_base.scss`). Con el enriquecimiento, se veían azules pero no tenían destino.

## Lo que se probó y se descartó

- **Dibujado diferido (`ui/lazy`):** dibujar cada fórmula cuando está por entrar en pantalla. En las mediciones bajaba el artículo de límites a unos 3 s, pero:
  - dejaba **fórmulas sin dibujar al azar** en párrafos normales, incluso con la configuración mínima (una condición de carrera de MathJax);
  - no dibujaba las fórmulas de las **tablas con desplazamiento horizontal**;
  - procesaba el TeX tarde, así que un `\eqref` a una ecuación aún no procesada salía **«(???)»** sin enlace (se puede evitar marcando `lazyCompile = false` en una `renderAction`, pero no resuelve lo anterior);
  - chocaba con los componentes de LaTeX, que ya dibujan sus fórmulas al aparecer, y la opción que lo evita (`lazyAlwaysTypeset`) **rompe MathJax** en las páginas que no tienen ninguno de esos contenedores.
- **Dibujar las fórmulas al compilar el sitio** (sin MathJax en el navegador): la página de límites pasaría de 171 KB a casi 1 MB de HTML, y habría que mantener el dibujado en la compilación.
- **`tex-chtml.js` en lugar de `tex-mml-chtml.js`:** en MathJax 4 pesan lo mismo (62 bytes de diferencia); no vale la pena perder la entrada de MathML.

## Lo que se probó

- Las 28 páginas que cargan MathJax: todas las fórmulas dibujadas al recorrerlas, sin errores ni TeX crudo (`charlas-numericas` dibuja sus fórmulas solo al interactuar).
- En los tres artículos: MathML oculto en todas las fórmulas, todas las etiquetas numeradas, referencias sin «(???)», clic en referencias lejanas, enlaces directos a una ecuación y a una sección del final, e impresión.
- Las áreas de LaTeX (filas, ejemplos y errores), la referencia de comandos (las 19 categorías, tres veces, en escritorio y teléfono), las filas de «En otras áreas» y el probador (vista, historial, copiar y descargar).

## Si se vuelve a tocar

- Mide con el procesador limitado (Chrome DevTools → Rendimiento → CPU 4×) y con un artículo largo, no con uno corto.
- **Comprueba que todo se dibuja:** recorre la página y cuenta los `mjx-container` que no tienen `mjx-math`. Probar solo las funciones (buscar, copiar, enlaces) no detecta fórmulas sin dibujar.
- Si se reconsidera el diferido, hay que resolver antes las fórmulas que quedan sin dibujar.
- Un problema que ya existía: las fórmulas `aligned` muy anchas se salen de la pantalla del teléfono (ver `_docs/ideas.md`).
