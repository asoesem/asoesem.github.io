# Google Analytics en asoesem.org

Todo lo que el sitio mide: cómo se carga Analytics, cómo se excluyen las visitas propias, qué dimensiones y eventos clave hay en la propiedad, y qué significa cada evento.

Esta carpeta empieza con `_`, así que Jekyll no la publica. Cuando agregues, cambies o quites un evento, actualiza este documento en el mismo pull request.

## Configuración

| | |
|---|---|
| **Propiedad** | `G-X8T5QZ0TD4` (`google_analytics` en `_data/settings.yml`) |
| **Dónde se carga** | `_includes/google-analytics.html` en las páginas del sitio y `recursos/comun/barra.js` en los recursos (`recursos/`). |
| **Cuándo envía datos** | Solo en la compilación de producción (`JEKYLL_ENV=production`, la de GitHub Actions) **y** solo si la página se abre en `asoesem.org`. En una compilación de desarrollo o en otro dominio, `gtag()` no envía nada. |
| **Cómo envía eventos** | `window.asoesemEvento(nombre, parámetros)`, definido en `js/eventos.js` (sitio) y en `barra.js` (recursos). Los componentes de LaTeX lo llaman a través de `LatexNucleo.evento()` (`js/latex/nucleo.js`). |
| **Consola de Analytics** | Administrar → Visualización de datos → Eventos (eventos clave) y Definiciones personalizadas (dimensiones). |

### Excluir las visitas propias

Cada navegador del equipo se marca una vez abriendo cualquier página con `?interno=1`, por ejemplo `https://asoesem.org/?interno=1`. El sitio guarda `asoesem.interno` en `localStorage` y, desde entonces, ese navegador envía `traffic_type: internal`. El filtro de datos **«Internal Traffic»** (Administrar → Recogida y modificación de datos → Filtros de datos, **activo**) descarta esos eventos. `?interno=0` quita la marca.

- La marca es por navegador: hay que ponerla en cada uno (Safari, Chrome y Firefox del teléfono, el del computador) y de nuevo si se borran sus datos.
- No se usa la dirección IP porque la del teléfono cambia entre el wifi y los datos móviles.
- El filtro no es retroactivo: lo que se midió antes queda contado.

### Probar eventos sin contaminar los datos

Nunca se compila con `JEKYLL_ENV=production` en local. Para probar que una página envía sus eventos, se simula `gtag` antes de que cargue la página y se lee `dataLayer`; por ejemplo, con Playwright:

```js
await context.addInitScript(() => {
  window.dataLayer = [];
  window.gtag = (...a) => dataLayer.push(a);
});
// … usar la página …
const eventos = await page.evaluate(() => dataLayer.filter(x => x[0] === 'event'));
```

Al revisar el sitio publicado con un navegador automatizado, se bloquean antes las solicitudes a `google-analytics.com` y `googletagmanager.com`.

## Dimensiones y métricas personalizadas

Un parámetro de evento solo aparece en los informes si está registrado como dimensión (o métrica), y solo desde el día en que se registra. Todas tienen alcance de evento.

| Dimensión | Parámetro | Qué guarda | Eventos |
|---|---|---|---|
| Acción | `accion` | Qué hizo el lector | `latex_ejemplo`, `latex_probador`, `seguir_tema`, `guardar_articulo`, `planificador_curso` |
| Archivo | `archivo` | Material descargado de la galería de geometría | `geo_descarga` |
| Categoría | `categoria` | Categoría, sección, área o parte de la página | `latex_categoria`, `area_curso`, `geo_seccion`, `geo_vista`, `planificador_periodo` (periodo), `planificador_recomendacion` (sección), `planificador_credencial` (credencial) |
| Comando | `comando` | Comando de LaTeX | `latex_copiar`, `latex_comando_desconocido`, `latex_autocompletar`, `geo_comando`, `geo_opcion` |
| Curso | `curso` | Código de un curso de la carrera en el Planificador (por ejemplo `03421`) | `planificador_ficha`, `planificador_orientaciones`, `planificador_autorizacion` |
| Destino | `destino` | Ruta del artículo al que navega el lector | `serie_navegar`, `mas_de_tema`, `busqueda_resultado` |
| Ejemplo | `ejemplo` | Diagrama de geometría o ejemplo completo de LaTeX | `geo_*`, `latex_ejemplo` |
| Estado | `estado` | Estado de un curso para el estudiante: `aprobado`, `disponible` o `bloqueado` | `planificador_ficha` |
| Formato | `formato` | Formato de copia | `latex_copiar` |
| Método | `metodo` | Método de la práctica, o cómo se compartió | `practica_*`, `compartir` |
| Nivel | `nivel` | Nivel del ejercicio de la práctica | `practica_ejercicio`, `practica_solucion` |
| Nuevo | `nuevo` | Si el artículo abierto desde «Para ti» era nuevo | `para_ti_articulo` |
| Origen | `origen` | Desde dónde ocurrió la acción | varios (ver cada evento) |
| Pestaña | `pestana` | Pestaña de «Para ti» o del Planificador | `para_ti_visita`, `planificador_pestana` |
| Plan | `plan` | Plan de estudios elegido en el Planificador: `B1` (Transición 2025-2027), `B2` (Plan Nuevo 2025) o `L1` (Licenciatura) | `planificador_*` |
| Recurso | `recurso` | Recurso al que se navega | `ir_a_recurso` |
| Tema | `tema` | Tema seguido o dejado | `seguir_tema` |
| Término | `termino` | Lo que se escribió en un buscador | `latex_busqueda`, `latex_sin_resultados`, `geo_busqueda`, `geo_sin_resultados` |

| Métrica | Parámetro | Qué guarda | Eventos |
|---|---|---|---|
| Resultados de búsqueda | `resultados` | Cuántos resultados dio una búsqueda | `latex_busqueda`, `geo_busqueda` |

Parámetros que se envían pero **no están registrados** (no aparecen en los informes estándar; sí en BigQuery o si se registran): `posicion` (`planificador_recomendacion`), `total` (`latex_probador`; en el Planificador, cursos aprobados: `planificador_visita`, `planificador_curso`, `planificador_reiniciar`), `tipo` (`serie_navegar`), `temas` y `nuevos` (`para_ti_visita`, `para_ti_abrir`). `search_term` es una dimensión propia de Analytics.

## Eventos clave

Los eventos clave son las acciones que indican que el sitio fue útil. Se marcan con la estrella en Administrar → Eventos, y solo cuando el evento ya llegó al menos una vez.

| Evento | Por qué es clave |
|---|---|
| `latex_copiar` | El lector se llevó un comando o una fórmula. |
| `geo_overleaf` | Abrió un diagrama en Overleaf para usarlo. |
| `practica_ejercicio` | Pidió un ejercicio de práctica. |
| `practica_solucion` | Revisó la solución de un ejercicio. |
| `seguir_tema` | Sigue un tema: volverá por más. |
| `guardar_articulo` | Guardó un artículo para leerlo después. |
| `serie_navegar` | Siguió leyendo la siguiente parte de una serie. |
| `para_ti_articulo` | Abrió un artículo desde «Para ti». |

**Por marcar cuando lleguen con visitas reales:** `latex_probador` (guardó o usó el historial del probador), `latex_ejemplo` (copió o probó un ejemplo completo), `geo_copiar` y `geo_descargar_tex` (se llevó el código de un diagrama).

`purchase` aparece marcado por defecto en toda propiedad de Analytics; el sitio no lo envía.

## Eventos del sitio (`js/eventos.js`)

Se escuchan en todo el sitio, sin tocar el código de cada componente.

| Evento | Cuándo se envía | Parámetros | Qué nos dice |
|---|---|---|---|
| `seguir_tema` | Clic en «Seguir» de un tema (al final de un artículo, en la página del tema o en el índice de temas). | `tema`; `accion`: `seguir` o `dejar` | Qué temas interesan lo suficiente como para seguirlos. |
| `guardar_articulo` | Clic en «Guardar» bajo el título de un artículo. | `accion`: `guardar` o `quitar` | Qué artículos la gente quiere conservar. |
| `compartir` | Clic en una opción del diálogo de compartir, o en «Compartir» en un teléfono (menú nativo). | `metodo`: `whatsapp`, `facebook`, `linkedin`, `x`, `email`, `copiar` o `nativo` | Qué se comparte y por qué canal. |
| `serie_navegar` | Clic en un enlace del recuadro «En esta serie». | `tipo`: `siguiente` o `parte`; `destino` | Si los lectores siguen las series hasta el final. |
| `mas_de_tema` | Clic en un artículo de «Más de &lt;tema&gt;» al final de un artículo. | `destino` | Si las recomendaciones del final funcionan. |
| `ir_a_recurso` | Clic en un enlace a un recurso (`/recursos/<nombre>/`). | `recurso`; `origen`: `articulo`, `menu` u `otro` | Qué recursos atraen y desde dónde se llega a ellos. |
| `ver_soluciones` | Se abre un desplegable de soluciones en un artículo. | — | Si los lectores resuelven los ejercicios y revisan las soluciones. |
| `insignia_detalle` | Se abre el detalle de una insignia (`js/insignias.js`), en `/insignias/` o en el perfil de una persona, al tocarla o al llegar con `#<id>`. | `insignia`: `correccion-estilo`, `revision-tecnica`, `colaboracion-didactica`, `autoria` o `comite-revision`; `origen`: `catalogo` o `perfil` | Qué insignias interesan a los posibles colaboradores. |
| `contribuir` | Se abre el formulario de contribuciones (Google Forms, `_data/contribuir.yml`) desde un enlace con `data-contribuir` (`js/contribuir.js`, que lo prellena con la página y el texto seleccionado). | `origen`: `barra` («Reportar» en la cabecera), `articulo` o `pagina` (el recuadro «¿Encontraste un error en esta página?» al final del contenido, `_includes/reportar-final.html`) o `insignias` (botón de `/insignias/`) | Desde dónde llegan las contribuciones. |
| `insignia_accion` | En la página de verificación de una insignia otorgada (`/insignias/verificar/<id>/`), se toca «Agregar a LinkedIn» o «Descargar la insignia». | `accion`: `linkedin` o `descargar` | Si quienes reciben insignias las llevan a LinkedIn o a una mochila. |
| `ver_referencias` | Se abre la bibliografía desplegable de un artículo. | — | Interés en las fuentes. |
| `search` | Búsqueda del sitio: el término, 1,5 s después de dejar de escribir (3 letras o más). | `search_term` | Qué busca la gente y no encuentra en la portada. Evento recomendado de Analytics. |
| `busqueda_resultado` | Clic en un resultado de la búsqueda del sitio. | `destino` | Si la búsqueda lleva a lo que se busca. |
| `para_ti_abrir` | Clic en «Para ti» de la cabecera. | `nuevos`: artículos nuevos marcados en el enlace | Si el aviso de novedades atrae. |
| `para_ti_visita` | Al abrir `/para-ti/`. | `temas`: temas que sigue; `nuevos`: artículos nuevos; `pestana` | Cuánto usan los lectores los temas que siguen. |
| `para_ti_articulo` | Clic en un artículo de «Para ti». | `origen`: `siguiendo` o `guardados`; `nuevo`: `si` o `no` | Si «Para ti» trae de vuelta a los lectores. |

## Práctica de factorización (`recursos/practica-factorizacion/js/app.js`)

| Evento | Cuándo se envía | Parámetros | Qué nos dice |
|---|---|---|---|
| `practica_metodo` | Clic en la pestaña de un método. | `metodo` (por ejemplo `factor-comun`) | Qué métodos de factorización se practican. |
| `practica_ejercicio` | Se pide un ejercicio nuevo. | `metodo`, `nivel` | Cuánto se practica y en qué nivel. |
| `practica_solucion` | Se abre la solución de un ejercicio. | `metodo`, `nivel` | Dónde se atascan los estudiantes. |

## Planificador (`recursos/planificador/app.js`)

Se agregaron antes del rediseño (#122), para comparar el uso antes y después. Todos llevan `plan`. Las dimensiones `plan`, `curso` y `estado` hay que registrarlas en Analytics.

| Evento | Cuándo se envía | Parámetros | Qué nos dice |
|---|---|---|---|
| `planificador_visita` | Al abrir el Planificador. | `plan`; `total`: cursos aprobados guardados (0 en la primera visita) | Cuántos estudiantes lo usan, cuántos vuelven con su avance y desde qué dispositivo. |
| `planificador_plan` | Se elige otro plan de estudios. | `plan` | Qué planes se usan y si la elección confunde (cambios repetidos). |
| `planificador_ayuda_plan` | Se responde «¿Te gradúas de bachillerato en 2027 o antes?» en «¿Cuál es mi plan?» (elige ese plan). | `accion`: `si` o `no`; `plan`: el plan que corresponde | Si la ayuda resuelve la duda del plan. |
| `planificador_curso` | Se marca o desmarca un curso aprobado; **una vez por acción y visita**, para no contar cada casilla. | `accion`: `marcar` o `desmarcar` (una casilla), `marcar_bloque` o `desmarcar_bloque` («Aprobé todo el bloque»), `marcar_ficha` o `desmarcar_ficha` (el botón de la ficha); `total` | Si los estudiantes registran su avance y de qué forma. |
| `planificador_buscar` | Se busca un curso en «Marca los cursos que aprobaste» (3 letras o más), una vez por visita. | — | Si el buscador sirve para marcar. |
| `planificador_primer_uso` | Primera visita en el navegador: se pasa al paso 2 (cursos aprobados) o se termina («Ver mi matrícula»). | `accion`: `paso2` o `fin`; `total` (en `fin`): cursos marcados | Cuántos completan la guía y cuántos cursos marcan. |
| `planificador_pestana` | Clic en una pestaña. | `pestana`: `matricula`, `avance` o `malla` (antes de #131, `disponibles` en lugar de `matricula`) | Qué vista les sirve. |
| `planificador_periodo` | Se elige otro periodo en «Tu matrícula». | `categoria`: año y cuatrimestre, por ejemplo `2027-2` (antes de #131 era el filtro de «Cursos disponibles»: `all`, `q1`–`q3`, `s1`–`s2`) | Si planifican más allá de la próxima matrícula. |
| `planificador_ficha` | Se abre la ficha de un curso. | `curso`; `estado`; `origen`: `matricula`, `malla` o `ficha` (un prerrequisito o un curso que abre, tocado dentro de otra ficha; antes de #131 también `disponibles`) | Qué cursos consultan y en qué estado. |
| `planificador_recomendacion` | Se abre un curso recomendado en «Tu matrícula» (también envía `planificador_ficha`). | `curso`; `categoria`: `prioridad`, `tambien` o `electiva`; `posicion`: su lugar en la lista (1 = el primero) | Si siguen las recomendaciones y si las primeras son las que más interesan. |
| `planificador_credencial` | Se abre el detalle de una credencial. | `categoria`: `MT1`–`MT5` | Interés en las credenciales. |
| `planificador_orientaciones` | Clic en «Orientaciones» (el PDF del curso). | `curso`; `origen`: `ficha` o `matricula` (la tarjeta de un curso recomendado; hasta #150 también `prerrequisito` y `desbloquea`) | Si la recomendación lleva a preparar el curso. |
| `planificador_autorizacion` | Clic en «Formulario de autorización», el recordatorio único de «Tu matrícula», que aparece si algún curso recomendado tiene requisitos (hasta el PR #152 estaba en la ficha de cada curso, con `curso`). | — | Si el recordatorio sirve. |
| `planificador_llevar` | «Llevar tu avance a otro dispositivo»: copiar o compartir el enlace, descargar el respaldo (una vez por acción y visita), o cargar un avance desde un enlace o un archivo, y deshacerlo. | `accion`: `copiar`, `compartir`, `descargar`, `cargar_enlace`, `cargar_archivo` o `deshacer`; `total`: cursos del avance | Si los estudiantes usan el Planificador en más de un dispositivo. |
| `planificador_ayuda` | Clic en un enlace a la ayuda (`/recursos/planificador/ayuda/`). | `origen`: `cabecera` («¿Cómo se usa?») o `matricula` («¿Cómo se decide?», junto a Prioridad) | Si los estudiantes buscan ayuda y desde dónde. |
| `planificador_reiniciar` | Se confirma «Reiniciar» (borra todo el avance). | `total`: cursos que se borraron | Si se borra por error o para empezar de nuevo. |

Candidatos a eventos clave: `planificador_recomendacion`, `planificador_orientaciones` y `planificador_autorizacion` (el estudiante pasó de planificar a actuar).

## LaTeX

### `/latex/` (`_pages/latex-inicio.html`)

| Evento | Cuándo se envía | Parámetros | Qué nos dice |
|---|---|---|---|
| `area_curso` | Se elige un curso en «¿Llevas un curso de la UNED?». | `categoria`: el id del área a la que lleva | Qué cursos de la UNED traen lectores. |

### Listas de comandos, en las áreas y la referencia (`js/latex/lista.js`)

En estos eventos, `origen` (o el contexto) es el id del área, por ejemplo `calculo`, o `referencia` en `/comandos-latex/`.

| Evento | Cuándo se envía | Parámetros | Qué nos dice |
|---|---|---|---|
| `latex_copiar` | «Copiar» en la fila de un comando. | `comando`: id del comando; `formato`: `codigo`; `origen` | Qué comandos se usan de verdad. |
| `latex_busqueda` | Búsqueda en una lista, 1,5 s después de dejar de escribir (2 letras o más). | `termino` (sin tildes, en minúsculas); `resultados`; `origen` | Cómo buscan los lectores los comandos. |
| `latex_sin_resultados` | La misma búsqueda, cuando no encontró nada. | `termino`; `origen` | **Comandos que faltan** en la referencia. |

### Referencia de comandos (`js/latex/referencia.js`)

| Evento | Cuándo se envía | Parámetros | Qué nos dice |
|---|---|---|---|
| `latex_categoria` | Clic en una categoría («Por tema» o «Por notación»). | `categoria`: id de la categoría o `populares` | Qué categorías se exploran. |

### Ejemplos completos de las áreas (`js/latex/ejemplos.js`)

| Evento | Cuándo se envía | Parámetros | Qué nos dice |
|---|---|---|---|
| `latex_ejemplo` | «Copiar» o «Probar» en un ejemplo completo. | `ejemplo`: id del ejemplo; `accion`: `copiar` o `probar`; `origen`: id del área | Qué ejemplos sirven, y si se copian tal cual o se adaptan. |

### Euclidio, tu ayudante de LaTeX (`js/latex/probador.js`)

Desde diciembre de 2026 se llama Euclidio (antes, brevemente, TeXtico); los eventos conservan sus nombres (`latex_probar`, `latex_probador`) para que los informes sigan siendo comparables.

| Evento | Cuándo se envía | Parámetros | Qué nos dice |
|---|---|---|---|
| `latex_probar` | Se abre el probador o se carga algo en él. | `origen`: `boton` (botón fijo), `atajo` (Alt + P), `escribir` (primera vez que se escribe en la visita), `ejemplo`, `referencia`, el id del área («Probar» en una fila) o el id de un formulario, como `identidades-trigonometricas` («Probar» en una fórmula), o `ayuda` («Abrir Euclidio» y los recuadros «Practica» de `/latex/euclidio/`) | Cuánto se usa el probador y cómo se llega a él. |
| `latex_copiar` | «Copiar como» (`js/latex/copiar-como.js`) o «Descargar». | `comando`: `probador`; `formato`: `codigo` (el código tal cual, el predeterminado desde diciembre de 2026), `linea`, `dolar`, `display`, `dolares`, `mathml`, `svg`, `png` o `descargar_png`; `origen`: `probador` | Qué formatos necesitan los lectores (Moodle, Markdown, Word, imagen). |
| `latex_probador` | Guardar, Guardar como, Borrar, navegar el historial o usar su lista. | `accion`: `guardar`, `guardar_como`, `borrar`, `historial` (« ‹ › »), `lista` (abrir la lista) o `lista_cargar` (cargar desde la lista); `total`: expresiones guardadas | Si el probador se usa para trabajar, no solo para mirar. |
| `latex_comando_desconocido` | El probador encuentra un comando que no existe (una vez por comando y visita). | `comando`: el comando escrito, por ejemplo `\alfa` | Errores frecuentes y comandos que faltan. |
| `latex_autocompletar` | El lector inserta un comando sugerido mientras escribe en Euclidio (`js/latex/autocompletar.js`), con Enter, Tab, un clic o un toque. | `comando`: el comando insertado (`\frac`); `origen`: `probador` | Si las sugerencias se usan y qué comandos se buscan al escribir. |

## Formularios (`js/formulario.js`)

Páginas con las fórmulas de un tema (`_includes/formulario.html`), como `/formulas/identidades-trigonometricas/`.

| Evento | Cuándo se envía | Parámetros | Qué nos dice |
|---|---|---|---|
| `latex_copiar` | «Copiar como» en una fórmula (el mismo componente del probador). | `comando`: `formula-<n>`, el número de la fórmula en la página; `formato`: como en el probador; `origen`: el id del formulario, por ejemplo `identidades-trigonometricas` | Qué fórmulas se copian y en qué formato. |
| `grafico_interaccion` | El lector usa un gráfico interactivo (`js/graficos/`, en el formulario y en los artículos que lo incluyen; la página se distingue por su URL), una vez por acción y visita. | `grafico`: `circulo-trigonometrico`, `transformaciones`, `recta`, `triangulo`, `pascal`, `plano-complejo`, `funcion-lineal`, `funcion-cuadratica`, `pruebas-rectas`, `tabla-verdad` o `diagrama-venn`; `accion`: `arrastrar` (mueve un punto), `deslizar` (un deslizador), `escribir` (una coordenada, o una proposición o expresión en la tabla de verdad y el diagrama de Venn), `funcion` (cambia la función base), `opuesto` (muestra −θ), `elegir` (toca un número del triángulo de Pascal, o elige un ejemplo de la tabla de verdad o una operación del diagrama de Venn), `signo` (cambia a (a − b)ⁿ) `mostrar` (elige qué agregar al plano complejo: conjugado, potencia o raíces), `dominio` (restringe el dominio de la función lineal) o `inecuacion` (elige una inecuación en la función cuadrática) | Si los gráficos se usan, y cómo. |

## Geometría con LaTeX (`js/geometria-latex.js`)

| Evento | Cuándo se envía | Parámetros | Qué nos dice |
|---|---|---|---|
| `geo_ejemplo` | Se abre un diagrama. | `ejemplo`: id del diagrama; `origen`: `galeria`, `relacionado` o `enlace` | Qué diagramas interesan. |
| `geo_copiar` | Se copia el código de un diagrama. | `ejemplo` | Qué diagramas se usan. |
| `geo_descargar_tex` | Se descarga el `.tex` de un diagrama. | `ejemplo` | Ídem, en un documento propio. |
| `geo_overleaf` | «Abrir en Overleaf». | `ejemplo` | Ídem, en Overleaf. **Evento clave.** |
| `geo_copiar_enlace` | Se copia el enlace a un diagrama. | `ejemplo` | Qué diagramas se comparten. |
| `geo_seccion` | Clic en una sección de la galería. | `categoria`: id de la sección | Qué tipos de construcción se exploran. |
| `geo_busqueda` | Búsqueda en la galería. | `termino`; `resultados` | Qué buscan. |
| `geo_sin_resultados` | La misma búsqueda, sin resultados. | `termino` | Diagramas que faltan. |
| `geo_comando` | «Ver diagramas» de un comando de la referencia de tkz-euclide. | `comando` | Qué comandos de tkz-euclide se estudian. |
| `geo_opcion` | Se copia una opción de estilo. | `comando`: la opción copiada | Qué estilos se usan. |
| `geo_descarga` | Clic en un material de descarga. | `archivo`: `poster`, `presentacion`, `talleres` o `caja-de-arena` | Qué materiales del taller se descargan. |
| `geo_vista` | Cada parte de la página entra en pantalla (una vez por visita). | `categoria`: `galeria`, `comandos`, `opciones` o `descargas` | Hasta dónde llegan los lectores en la página. |

## Eventos automáticos de Analytics

Analytics los envía sin código propio (medición mejorada): `page_view`, `session_start`, `first_visit`, `user_engagement`, `scroll` (90 % de la página), `click` (enlaces a otros sitios), `file_download`, `form_start`, `form_submit` y `view_item`.

**Históricos (ya no se envían):**
- `tkz_example_viewed` y `tkz_search_performed`, del antiguo artículo de geometría euclídea con LaTeX, retirado en el PR #45.
- `latex_detalles` y `latex_copiar_enlace`, de la ficha de detalles de la referencia de comandos, retirada en el PR #53. Los valores `tarjeta` y `panel` de `origen` en `latex_copiar` también son de esa versión.

## Agregar un evento

1. **Nombre:** en español, en minúsculas y con guiones bajos, con el prefijo de su parte del sitio (`latex_`, `geo_`, `practica_`, `para_ti_`). Reutiliza los parámetros que ya existen (`origen`, `accion`, `comando`…) para no gastar dimensiones.
2. **Código:** llama a `window.asoesemEvento(nombre, parámetros)`; en los componentes de LaTeX, a `LatexNucleo.evento()`. Si es una interacción general del sitio, agrégalo a `js/eventos.js`.
3. **Prueba:** simula `gtag` y revisa `dataLayer`, como se explica arriba.
4. **Analytics:** si usa un parámetro nuevo, registra su dimensión en Definiciones personalizadas. Si es un evento clave, márcalo con la estrella cuando llegue el primero.
5. **Este documento:** agrega el evento aquí.
