# Sistema de insignias y contribuciones

Los lectores ayudan a mantener la calidad del contenido del sitio: corrigen erratas, revisan la matemática, proponen mejoras didácticas o escriben artículos. A cambio reciben crédito visible («Revisado por», junto al autor), un perfil público e insignias verificables (Open Badges) que pueden mostrar en LinkedIn o en Moodle.

El plan completo, con sus tareas y milestones, está en el issue #91 de GitHub. Este documento recoge las decisiones de diseño (#69), las reglas de contribución (#70), el formulario (#74), la revisión quincenal del editor (#77), cómo se otorgan y revocan las insignias (#84) y su diseño (#71, #85). Los pasos para operar el sistema (la revisión quincenal y los casos especiales) están en `_docs/insignias-guia.md`. No se publica: Jekyll ignora las carpetas que empiezan con `_`.

Dos condiciones guían todo el diseño:

- **Poca fricción para quien reporta.** El formulario se llena en menos de 3 minutos y llega prellenado con la página.
- **Criterios estrictos para quien revisa.** Si las insignias se otorgan por aportes triviales, pierden su valor para todos.

## Mapa del sistema

| Parte | Archivos | Qué hace |
|---|---|---|
| Catálogo y niveles | `_data/insignias.yml` | La única fuente de los textos públicos (niveles, reglas, insignias), los criterios que cuenta el plugin (`requiere`) y el perfil del emisor de Open Badges |
| Página pública | `_pages/insignias.html`, `_sass/4-layouts/_insignias.scss` | `/insignias/`: catálogo, niveles, reglas, cómo contribuir y preguntas frecuentes |
| Detalle de una insignia | `_includes/insignia-dialogo.html`, `_includes/insignia-contribuciones.html`, `js/insignias.js`, `_sass/insignias/_dialogo.scss` | La ventana de cada insignia, en el catálogo y en el perfil (con la evidencia o el progreso de la persona); `#<id>` la abre |
| Contribuir | `_data/contribuir.yml`, `js/contribuir.js`, `_includes/reportar-final.html`, botón «Reportar» en `_includes/header.html` | Abren el formulario de Google prellenado con la página y el texto seleccionado |
| Registro | `_data/contribuciones.yml`, `_scripts/contribuciones.rb`, `_plugins/contribuciones.rb` | Las contribuciones aprobadas; el script propone las entradas desde el CSV del formulario; el plugin las valida |
| Personas | `_authors/`, `_layouts/author.html`, `_pages/authors.html`, `_includes/avatar.html` | Perfiles (insignias, páginas revisadas, historial) e índice `/autores/` |
| Revisores | `revisores:` en el front matter, `_includes/revisores.html`, `_plugins/revisores.rb` | «Revisado por» en la firma y en el JSON-LD |
| Progreso | `_plugins/insignias.rb` | Cuenta las contribuciones, avisa quién cumple una insignia y arma los datos de perfiles e índice (`site.data.progreso`, `perfiles`, `indice_personas`) |
| Otorgar y revocar | `_data/otorgadas.yml`, `_scripts/otorgar.rb` | Las insignias otorgadas, con el correo cifrado |
| Open Badges | `_plugins/open_badges.rb`, `_includes/insignia-verificacion.html`, `_sass/insignias/_verificacion.scss` | Emisor, definiciones, aserciones, imágenes horneadas y páginas de verificación (con «Agregar a LinkedIn» y «Descargar la insignia») |
| Diseño | `_docs/insignias/generar.py`, `images/insignias/` | Las insignias en SVG y PNG, sus versiones en gris y pequeñas |

## Decisiones (diciembre de 2026)

### 1. Emisión: Open Badges 2.0 «hosted», generadas por Jekyll

Las insignias se emiten con el estándar Open Badges 2.0 en su modalidad *hosted*. El sitio publica archivos JSON estáticos, generados por Jekyll a partir de `_data/`:

- el perfil del emisor (ASOESEM);
- la definición de cada insignia (`BadgeClass`);
- una aserción (`Assertion`) por cada insignia otorgada.

Una insignia se verifica consultando su URL en asoesem.org.

**Por qué:**
- No necesita servidor, base de datos ni pagos: encaja con GitHub Pages.
- Todo queda versionado en el repositorio.
- El diseño y los datos son de la asociación, no de una plataforma externa.
- Las mochilas compatibles con Open Badges 2.x (como Canvas Credentials, la que usa Moodle) pueden importarlas.

**Descartado por ahora:**
- **Open Badges 3.0** (credenciales verificables firmadas): obligan a guardar, proteger y rotar una clave privada para firmar, y no hace falta para el volumen esperado. El modelo de datos es el mismo, así que se puede agregar después sin rehacer nada (issue #90).
- **Una plataforma externa** (Canvas Credentials, Open Badge Factory, Credly): resolvería los correos y la billetera, pero el sitio dependería de su plan gratuito y sus condiciones.

**LinkedIn** no importa Open Badges. La insignia se agrega a la sección «Licencias y certificaciones» con el botón «Agregar a LinkedIn» de la página de verificación (#86), que abre el formulario de LinkedIn (`linkedin.com/profile/add?startTask=CERTIFICATION_NAME`) con el nombre, la organización, la fecha, la dirección de verificación y el id. **Moodle:** los entornos de Moodle de la UNED soportan mochilas externas, pero las tienen desactivadas (comprobado por el editor, diciembre de 2026); las preguntas frecuentes de `/insignias/` lo dicen. La importación en una mochila (Canvas Credentials, antes Badgr) se probó por URL y desde la imagen horneada.

### 2. Formulario: Google Forms de la cuenta personal del editor, abierto a todos

Las contribuciones llegan por un formulario de Google Forms creado con la cuenta personal de Google del editor del sitio. La asociación no tiene una cuenta de Google propia, y el editor seguirá a cargo del sitio por varios años: es quien lo edita, y la carrera le tomará entre 5 y 10 años más. Cualquier lector puede contribuir, sea o no estudiante de la UNED:

- el correo institucional de la UNED y el ORCID (o LinkedIn) son opcionales;
- quien da su correo de la UNED aparece en su perfil como estudiante de la UNED, una vez que el editor lo confirma al escribirle.

**Por qué:**
- **No se pierde al graduarse.** Un formulario de Microsoft Forms con autenticación de la UNED tendría que vivir en la cuenta institucional de un estudiante, y el formulario y su historial se perderían al graduarse. Es el mismo riesgo que tienen hoy los archivos del OneDrive de la UNED (ver «Urgente» en `_docs/ideas.md`). Una cuenta personal de Google no caduca con los estudios.
- **Si el editor cambia algún día:** Google permite transferir la propiedad del formulario y de la hoja de respuestas a otra cuenta, y agregar colaboradores. Además, lo que importa a largo plazo (las contribuciones aprobadas y las insignias) queda en el repositorio, no en el formulario.
- **Se puede prellenar.** Google Forms acepta los campos desde la URL (`entry.NNNN=…`), así que el sitio envía la página, la fórmula o el texto seleccionado.
- **Llega más gente.** Abierto a todos, recibe también a docentes y lectores de otros países: el 90 % de las visitas viene de fuera de Costa Rica.

**Condiciones:**
- Sin carga de archivos: obligaría a iniciar sesión con Google. Si hace falta un adjunto, el editor lo pide por correo.
- Se puede contribuir **sin crédito** (sin nombre ni correo) para solo avisar de un error.

### 3. Equipo editorial: el editor del sitio, cada dos semanas

Al inicio, el editor del sitio (el usuario `edalorzo`) revisa las respuestas cada dos semanas. En cada revisión:

1. clasifica cada contribución por nivel;
2. la integra (o explica por qué no);
3. registra las aprobadas;
4. otorga las insignias correspondientes.

Cuando haya miembros del comité de revisión, pueden ayudar a revisar; otorgar sigue siendo una decisión del editor.

**Control humano:** el sitio calcula el progreso de cada persona y avisa cuando alguien cumple una insignia (#80), pero nunca la otorga solo. La insignia de comité, además, implica una invitación a colaborar en la edición.

### 4. Personas: una sola colección para autores y colaboradores

Autores, revisores y colaboradores son la misma colección, `_authors/`, con su página en `/autores/<usuario>/`. Se le agregan campos (ORCID, LinkedIn, estudiante de la UNED, consentimiento, rol) y la foto pasa a ser opcional (#78).

**Por qué:**
- un revisor puede convertirse en autor sin migrar nada;
- hay un solo tipo de perfil;
- las URL de los autores actuales no cambian.

### 5. Periodos académicos: los cuatrimestres

La insignia de comité exige aportes en dos periodos distintos. Los periodos son cuatrimestres con nombre `<año>-I`, `<año>-II` y `<año>-III`. Para que sean deterministas, se asignan por la fecha de aprobación de la contribución:

| Periodo | Meses |
|---|---|
| `<año>-I` | enero a abril |
| `<año>-II` | mayo a agosto |
| `<año>-III` | septiembre a diciembre |

Se parecen a los cuatrimestres de la UNED, pero no siguen su calendario exacto, que cambia cada año.

### 6. Privacidad

- **El correo nunca entra al repositorio ni al sitio.** Vive solo en la hoja de respuestas del formulario, en la cuenta de Google del editor. Cada aserción de Open Badges lleva el correo cifrado (`sha256` con una sal propia de esa aserción), que es lo que pide el estándar para que una billetera compruebe que la insignia es de quien la presenta.
- **Lo público:**
  - el nombre que la persona eligió para los créditos;
  - sus contribuciones aprobadas (página, fecha, nivel y un resumen breve escrito por el editor);
  - sus insignias;
  - los enlaces que haya dado (ORCID, LinkedIn).
- **Consentimiento:** el formulario pide autorización explícita para publicar el nombre en los créditos y en la página de colaboradores. Se registra con su fecha en el perfil. Sin consentimiento, la contribución se integra igual pero sin crédito.
- **Retirar el consentimiento:** quien lo pida con el formulario de contacto del sitio (`/contacto/`, que llega al editor) deja de aparecer. Se eliminan su perfil y su nombre de los créditos, y sus insignias se revocan, con el motivo «retiro a pedido de la persona» (#84).
- **Respuestas no aprobadas:** las que no se integran se borran de la hoja una vez respondidas.

### 7. Nombres de las insignias: el logro, no la persona

Las insignias nombran el logro, en lugar de un sustantivo con género («Corrector», «Revisor»…). Los títulos usan la mayúscula del español: solo la primera palabra.

| Id | Nombre | Tipo | Se obtiene con |
|---|---|---|---|
| `correccion-estilo` | Corrección de estilo y formato | Operativa | 3 contribuciones de nivel 1 en páginas distintas |
| `revision-tecnica` | Revisión técnico-matemática | Operativa | 2 contribuciones de nivel 2 |
| `colaboracion-didactica` | Colaboración didáctica | Operativa | 2 contribuciones de nivel 3 |
| `autoria` | Autoría publicada | Operativa | 1 contribución de nivel 4 |
| `comite-revision` | Comité de revisión | Trayectoria | Revisión técnico-matemática, otra insignia y aportes en dos periodos |

Los criterios definitivos, con lo que califica y lo que no en cada nivel, se redactan en #70. En los textos se habla de la persona sin marcar género («quien revisa», «la persona que contribuye»).

### 8. Nombres de archivos, páginas y eventos

- **Datos:** `_data/insignias.yml` (catálogo y niveles), `_data/contribuciones.yml` (registro), `_data/otorgadas.yml` (aserciones).
- **Imágenes:** `images/insignias/`; las fuentes de su diseño, en `_docs/insignias/`.
- **Páginas:**
  - `/insignias/`: el catálogo;
  - `/insignias/#<id>`: el detalle de una insignia, y el `criteria.id` de su definición;
  - `/insignias/verificar/<uuid>/`: la verificación de una insignia otorgada;
  - `/insignias/emisor.json`, `/insignias/<id>.json` y `/insignias/otorgadas/<uuid>.json`: los archivos de Open Badges.
- **Analytics** (documentados en `_docs/analytics.md`):
  - `contribuir` (`origen`: `barra`, `articulo`, `pagina` o `insignias`; el ícono por fórmula se descartó);
  - `insignia_detalle` (`insignia`, `origen`: `catalogo` o `perfil`);
  - `insignia_accion` (`accion`: `linkedin` o `descargar`).

## Reglas de contribución (#70)

Estas reglas son el acuerdo con quienes contribuyen. Los textos marcados como públicos están en `_data/insignias.yml` (#72), que alimenta `/insignias/` (#73), los perfiles y Open Badges, por eso están en español neutro y tutean al lector. **Si un texto cambia, se cambia en `_data/insignias.yml`** (que es la fuente) y aquí, para que este documento no quede desactualizado.

### Qué es una contribución

Una contribución es un aporte enviado por el formulario que el editor **aprueba** y que se **integra** al sitio: la corrección ya está publicada, la mejora ya forma parte de la página o el artículo ya salió. Es la unidad de evidencia de las insignias.

Cada contribución se registra en `_data/contribuciones.yml` (#77) con:
- su fecha de aprobación;
- la persona;
- la página;
- el nivel;
- el periodo;
- un resumen público breve, escrito por el editor;
- el cambio que la integró.

Vale cualquier página de asoesem.org: artículos, formularios de fórmulas, áreas y referencia de LaTeX, recursos interactivos y gráficos. No valen los materiales externos enlazados (archivos de OneDrive, videos, otros sitios), salvo un enlace roto hacia ellos.

### Los cuatro niveles (texto público)

#### Nivel 1: editorial y formato

Mejoras que no cambian el contenido, pero sí cómo se lee o se ve.

**Califica:**
- errores claros de ortografía, gramática o puntuación;
- enlaces rotos;
- fórmulas que no se dibujan o se dibujan mal (MathJax o LaTeX);
- imágenes que no cargan;
- texto o gráficos que se cortan o se desbordan en el teléfono;
- botones o gráficos interactivos que no responden.

**No califica:**
- preferencias de estilo («yo lo redactaría distinto»);
- cambios de una palabra por un sinónimo;
- reportar por separado varias tildes de una misma página (cuentan como una sola contribución).

**Ejemplos:** «En el formulario de logaritmos, en el iPhone, la fórmula del cambio de base se sale de la pantalla». «En el artículo del curso de Lógica y Teoría de Conjuntos, el enlace al solucionario del segundo parcial ya no abre».

#### Nivel 2: revisión técnico-matemática

Aportes que afectan la corrección matemática o técnica del contenido. Hay dos formas de hacerlo:

- **Encontrar un error y explicarlo.** Errores de cálculo, en una demostración o en una fórmula; hipótesis o condiciones que faltan; casos borde mal tratados; un gráfico interactivo que da un resultado incorrecto; código de LaTeX que no compila. Hay que decir **por qué** está mal y, si es posible, cómo corregirlo.
- **Revisar completa una página y documentarlo.** Si no hay errores, hay que indicar qué pasos verificaste, qué casos probaste o qué fórmulas comprobaste numéricamente (por ejemplo, con valores concretos o con otra fuente).

**No califica:**
- señalar un error sin explicar por qué es un error («esto está mal»);
- decir que leíste una página y está correcta, sin indicar qué verificaste;
- discrepancias de notación cuando ambas son correctas (por ejemplo, \(\sim p\) en lugar de \(\neg p\)).

**Ejemplos:** «En el binomio de Newton, la suma de los coeficientes con signo alternado vale 0 solo si \(n \ge 1\): para \(n = 0\) vale 1, y falta esa condición». «Revisé el formulario de conjuntos completo: comprobé cada ley con diagramas de Venn de tres conjuntos y la fórmula de inclusión y exclusión con conjuntos de hasta 5 elementos; no encontré errores».

#### Nivel 3: aporte didáctico

Propuestas desarrolladas que hacen el contenido más útil para aprender o enseñar, y que se integran al sitio.

**Califica:**
- un ejemplo resuelto o contextualizado;
- una secuencia de ejercicios con sus soluciones;
- una explicación alternativa para un paso que cuesta entender;
- un error común de los estudiantes y cómo evitarlo;
- una selección comentada de referencias o recursos útiles.

**No califica:**
- ideas sin desarrollar («deberían hacer un artículo sobre integrales»);
- ejercicios sin solución;
- material copiado de libros o de otros sitios.

**Ejemplos:** «Cinco ejercicios graduados de factorización por factor común, del más simple a uno con fracciones, con sus soluciones, para la práctica». «Un ejemplo de inclusión y exclusión con datos de una encuesta, para el formulario de conjuntos».

#### Nivel 4: creación original

Contenido nuevo y completo, de autoría propia, que pasa la revisión editorial y se publica:
- un artículo;
- una guía de estudio;
- un recurso interactivo funcional.

**No califica:**
- borradores incompletos;
- traducciones o adaptaciones sin elaboración propia;
- material copiado;
- texto generado con inteligencia artificial sin un trabajo propio sustancial.

Si usaste inteligencia artificial como apoyo, dilo al enviarlo.

**Ejemplos:** «Un artículo sobre la división sintética con ejemplos resueltos». «Un gráfico interactivo de las cónicas con sus parámetros».

### Cómo se cuentan las contribuciones

1. **Solo cuentan las aprobadas e integradas.** Una propuesta aprobada pero pendiente de integrar (por ejemplo, porque espera a otra mejora de la página) cuenta desde que se publica.
2. **Una por página, nivel y periodo.** Lo que una persona aporta a una misma página en un mismo nivel y periodo cuenta como **una** contribución, aunque llegue en varios envíos. Por ejemplo, cinco erratas en un artículo durante el mismo cuatrimestre son una contribución de nivel 1. Un error matemático en la misma página sí cuenta aparte, porque es de otro nivel.
3. **Cuenta quien reporta primero.** Si dos personas reportan lo mismo, la contribución es de quien lo envió primero, según la hora del formulario.
4. **Lo ya conocido no cuenta.** Si el error ya estaba corregido en el repositorio o anotado por el editor antes del reporte, no se registra, aunque se agradece.
5. **El editor asigna el nivel.** Puede ser distinto del que eligió quien contribuye: un error de signo reportado como errata es de nivel 2, y una «revisión completa» que solo encontró erratas es de nivel 1.
6. **Las contribuciones sin crédito no cuentan.** Se integran igual, pero no se asocian a una persona, ni siquiera si luego aporta con su nombre.
7. **Los periodos** son los cuatrimestres `<año>-I`, `-II` y `-III`, según la fecha de aprobación (ver la decisión 5).

### Las cinco insignias (texto público)

Cada insignia tiene, para su definición en Open Badges:
- `name`: el nombre;
- `description`: la descripción;
- `criteria.narrative`: el criterio, con un enlace a `/insignias/#<id>`;
- la evidencia: lo que se enlaza en cada insignia otorgada.

#### Corrección de estilo y formato (`correccion-estilo`)

- **Descripción:** Se otorga a quienes contribuyen a la calidad editorial de ASOESEM: textos más claros y correctos, enlaces que funcionan y matemática bien presentada en cualquier pantalla.
- **Criterio:** Tres contribuciones de nivel 1 (editorial y formato) aprobadas e integradas, en tres páginas distintas del sitio.
- **Evidencia:** Las tres páginas corregidas, con el resumen de cada aporte.

#### Revisión técnico-matemática (`revision-tecnica`)

- **Descripción:** Acredita la revisión rigurosa de contenidos matemáticos de ASOESEM: encontrar y explicar errores en fórmulas, demostraciones y recursos interactivos, o verificar de forma documentada que son correctos.
- **Criterio:** Dos contribuciones de nivel 2 (revisión técnico-matemática) aprobadas e integradas, en dos páginas distintas del sitio. Cada una explica el error encontrado o documenta qué se verificó.
- **Evidencia:** Las páginas revisadas, donde la persona aparece en «Revisado por», con el resumen de cada revisión.

#### Colaboración didáctica (`colaboracion-didactica`)

- **Descripción:** Reconoce aportes que hacen los materiales de ASOESEM más útiles para aprender y enseñar matemática: ejemplos, ejercicios resueltos, explicaciones y recursos integrados al sitio.
- **Criterio:** Dos contribuciones de nivel 3 (aporte didáctico) aprobadas e integradas al sitio.
- **Evidencia:** Las secciones o recursos donde se integró cada aporte.

#### Autoría publicada (`autoria`)

- **Descripción:** Certifica la autoría de un artículo, una guía de estudio o un recurso interactivo original, publicado en ASOESEM tras la revisión editorial.
- **Criterio:** Una contribución de nivel 4 (creación original) publicada en el sitio, con la persona como autora.
- **Evidencia:** La URL de la publicación y el perfil de la persona en el sitio.

#### Comité de revisión (`comite-revision`, de trayectoria)

- **Descripción:** Distinción para quienes contribuyen de forma sostenida al rigor matemático y al crecimiento editorial de ASOESEM, y forman parte del comité que acompaña la revisión del contenido.
- **Criterio:**
  - tener la insignia Revisión técnico-matemática y al menos otra del catálogo;
  - tener contribuciones aprobadas en al menos dos periodos distintos;
  - aceptar la invitación del equipo editorial a formar parte del comité.
- **Evidencia:** El perfil de la persona en el sitio, con su historial de contribuciones.

### Otorgamiento, vigencia y revocación

- **Cuándo se otorga:** en la revisión quincenal en que la persona cumple el criterio. La fecha de emisión es la de esa revisión, y la evidencia son las contribuciones que la justifican.
- **Una sola vez:** cada insignia se otorga una vez por persona; los aportes posteriores se ven en su perfil. Las insignias **no caducan**.
- **Revocación:** una insignia se revoca, con su motivo visible en la página de verificación, si se otorgó por error, si una contribución resultó ser plagio o si la persona retira su consentimiento. Las demás insignias de la persona no se ven afectadas, salvo que dependan de la revocada (por ejemplo, la de comité).
- **Respuesta a cada envío:** quien da su correo recibe una respuesta en la revisión siguiente a su envío (a lo sumo, unas dos semanas después). Si se aprobó, se le dice en qué nivel; si no, por qué.

## Otorgar y revocar una insignia (#84)

Cuando el plugin de progreso avisa en el build que alguien cumple una insignia («<persona> ya cumple «<insignia>» y no la tiene otorgada»), el editor la otorga:

```
ruby _scripts/otorgar.rb <persona> <insignia> [--fecha AAAA-MM-DD]
```

1. **El correo:** el script pide el correo de la persona sin mostrarlo. Es el que dio en el formulario; si va a importar la insignia en una mochila, la cuenta de la mochila debe usar ese mismo correo.
2. **La entrada:** agrega a `_data/otorgadas.yml` un UUID, la fecha, el correo cifrado (`sha256$` + el hash de correo en minúsculas + una sal propia) y la sal. El correo nunca se escribe.
3. **La comprobación:** se construye el sitio. `_plugins/open_badges.rb` genera la aserción (`/insignias/otorgadas/<id>.json`), la imagen horneada (`…/<id>.png`) y la página de verificación (`/insignias/verificar/<id>/`).
4. **La publicación:** con un pull request.
5. **El aviso:** se le escribe a la persona con la plantilla «Insignia obtenida».

Después del despliegue, la aserción se puede comprobar en el validador oficial de 1EdTech (https://openbadgesvalidator.imsglobal.org/), pegando su dirección.

**La evidencia** de cada insignia son las contribuciones de su nivel aprobadas **hasta la fecha en que se otorgó**, así que no cambia si la persona sigue contribuyendo. Para la de comité, el perfil de la persona. Es la misma en la aserción, la verificación y el perfil.

**Revocar:** `ruby _scripts/otorgar.rb --revocar <id> "motivo"` agrega el motivo y la fecha. La aserción pasa a `revoked: true` y la página de verificación lo dice; en el perfil, la insignia vuelve a verse en gris. Se usa para insignias reales que dejan de valer (error, plagio, retiro del consentimiento). Una insignia **de prueba** no se revoca: se borra su entrada, para que no quede publicada.

**Datos de prueba:** para probar en local, se agregan personas, contribuciones o insignias temporales y se quitan antes del commit. Con el correo en la variable `CORREO` el script no lo pide (`CORREO=prueba@ejemplo.com ruby _scripts/otorgar.rb …`).

## Imagen horneada (#85)

Cada insignia otorgada tiene, además de su aserción, una **imagen horneada** en `/insignias/otorgadas/<id>.png`: el PNG de la insignia con un bloque `iTXt` de clave `openbadges` que contiene la aserción en JSON, como define Open Badges 2.0 («Baking»). Una mochila puede importar la insignia subiendo esa imagen, sin la dirección. `_plugins/open_badges.rb` la genera al final de cada build (no está en el repositorio), a partir de `images/insignias/<insignia>.png`. La página de verificación la ofrece con «Descargar la insignia», salvo si la insignia se revocó.

## Diseño de las insignias (#71)

Siguen la propuesta del autor (`_docs/insignias/propuesta.jpeg`), redibujada como SVG vectorial. Las cuatro operativas son medallones azul marino con dos anillos dorados, el nombre en la banda, dos estrellas y el ícono en el centro, sobre una cuadrícula:

| Insignia | Ícono |
|---|---|
| Corrección de estilo y formato | § con un lápiz y una escuadra |
| Revisión técnico-matemática | Una marca de verificación y el símbolo de fin de demostración (∎) |
| Colaboración didáctica | Un bombillo con un grafo de ideas |
| Autoría publicada | Un libro abierto con una pluma |

Comité de revisión es un sello dentado con un anillo plateado, laureles y el emblema de ASOESEM (Σ en un círculo dorado).

Las fórmulas de fondo de la propuesta no se incluyeron: al achicarse se volvían ruido.

- **Fuente:** `_docs/insignias/generar.py` dibuja todo. El texto curvo se convierte en trazos con Libre Franklin ExtraBold, la letra del sitio (`_docs/insignias/LibreFranklin.ttf`, licencia OFL); como no tiene letras griegas, la Σ del emblema se dibuja a mano.
- **Archivos generados** en `images/insignias/`:
  - `<id>.svg`: la insignia;
  - `<id>-bloqueada.svg`: en gris y semitransparente, para mostrar en un perfil las que faltan;
  - `<id>.png`: 512 × 512 con fondo transparente, para Open Badges;
  - `<id>-mini.svg`: la versión pequeña, para 24 a 48 px, sin texto curvo ni estrellas, con el anillo más grueso y el ícono ampliado (la de comité, el sello con una Σ grande). Se usa en las etiquetas con nombre del listado de autores; a ese tamaño el medallón completo no se distingue.

  En la misma carpeta están `mt-1.png` a `mt-5.png`, de otro proyecto (las salidas laterales), que no tienen relación con estas.
- **Regenerarlas:** `python3 -m pip install fonttools`, luego `python3 _docs/insignias/generar.py` (los PNG se dibujan con Google Chrome sin interfaz) y `python3 _scripts/optimize_images.py`.

## El formulario de contribuciones (#74)

Se crea en Google Forms con la cuenta personal del editor (decisión 2). Esta es su especificación; si se cambia el formulario, se actualiza aquí.

**Crearlo con un script:** `_docs/insignias/crear-formulario.gs` crea el formulario tal como se especifica abajo, con su hoja de respuestas, y escribe el vínculo previamente completado. Para usarlo: en https://script.google.com, «Nuevo proyecto», pegar el archivo, elegir `crearFormulario` y «Ejecutar». La primera vez hay que autorizar el acceso a Formularios y Hojas de cálculo. Las direcciones quedan en el registro de ejecución.

**Título:** Contribuir a ASOESEM

**Descripción:**

> Gracias por ayudarnos a que el contenido de ASOESEM sea correcto. Toma menos de 3 minutos. Revisamos los aportes cada dos semanas. Si dejas tu correo, te respondemos, y los aportes aprobados suman para tus insignias: https://asoesem.org/insignias/. Tu correo nunca se publica.

### Sección 1: Tu aporte

| # | Pregunta | Tipo | Obligatoria | Descripción (ayuda) |
|---|---|---|---|---|
| 1 | Página | Respuesta corta | Sí | La dirección de la página. Si llegaste desde el botón del sitio, ya está completada. **(Se prellena)** |
| 2 | Fragmento o fórmula | Párrafo | No | El texto o la fórmula a la que te refieres. Se completa sola si la seleccionaste antes de tocar el botón o si llegaste desde una fórmula. **(Se prellena)** |
| 3 | Tipo de aporte | Opción múltiple | Sí | Error de redacción, formato o enlace roto · Error matemático o técnico · Revisión completa de una página · Sugerencia didáctica (un ejemplo, ejercicios, una explicación) · Propuesta de artículo o recurso interactivo |
| 4 | Describe el error o tu propuesta | Párrafo | Sí | Indica la sección exacta y qué está mal, o qué propones. |
| 5 | ¿Por qué? ¿Cómo se corrige? | Párrafo | No | Por qué está mal y cómo corregirlo. Si revisaste una página completa, indica qué pasos verificaste o qué casos probaste. Si usaste inteligencia artificial como apoyo, dilo aquí. |

### Sección 2: Crédito

| # | Pregunta | Tipo | Obligatoria | Opciones |
|---|---|---|---|---|
| 6 | ¿Quieres que tu nombre aparezca en los créditos? | Opción múltiple, con «Ir a la sección según la respuesta» | Sí | «Sí, quiero el crédito» → sección 3 · «No, solo quiero avisar» → Enviar formulario |

### Sección 3: Tus datos

| # | Pregunta | Tipo | Obligatoria | Descripción y validación |
|---|---|---|---|---|
| 7 | Nombre para los créditos | Respuesta corta | Sí | Tal como quieres que aparezca en el sitio y en tus insignias. |
| 8 | Correo electrónico | Respuesta corta | Sí | Para responderte y para tus insignias. Nunca se publica. Validación: texto, dirección de correo electrónico. |
| 9 | Correo institucional de la UNED | Respuesta corta | No | Solo si eres estudiante de la UNED. Validación: expresión regular, coincide con `.+@uned\.cr$` (los correos de estudiantes de la UNED terminan en `@uned.cr`). |
| 10 | ORCID o LinkedIn | Respuesta corta | No | La dirección de tu perfil, para enlazarlo desde tu perfil en ASOESEM. |
| 11 | Autorización | Casillas | Sí | Una sola casilla: «Autorizo que mi nombre aparezca en los créditos de las páginas a las que contribuya y en mi perfil público de ASOESEM. Puedo retirar esta autorización con el formulario de contacto de asoesem.org». |

### Configuración

- **Respuestas:**
  - «Recopilar direcciones de correo electrónico»: **No recopilar**. El correo es la pregunta 8, que solo se pide a quien quiere el crédito.
  - «Limitar a 1 respuesta» desactivado, porque obligaría a iniciar sesión con Google.
  - No permitir editar después de enviar.
- **Presentación:**
  - Mostrar la barra de progreso.
  - Mensaje de confirmación: «¡Gracias por tu aporte! Revisamos las contribuciones cada dos semanas. Si dejaste tu correo, te escribiremos para contarte si se aprobó y en qué nivel. Las reglas y las insignias están en https://asoesem.org/insignias/».
- **Hoja de respuestas:** pestaña Respuestas → «Vincular con Hojas de cálculo», en una hoja nueva de la misma cuenta. El editor la exporta como CSV para el registro (#77).
- **Sin carga de archivos:** obligaría a iniciar sesión. Si hace falta un adjunto, se pide por correo.

**Creado** el 3 de diciembre de 2026 con el script, en la cuenta del editor. Su dirección pública y los campos prellenables están en `_data/contribuir.yml`: `entry.70139515` (página) y `entry.1380929753` (fragmento). Se comprobó que:
- se abre sin iniciar sesión;
- el prellenado conserva tildes, símbolos lógicos, barras invertidas de LaTeX, `&` y comillas;
- «No, solo quiero avisar» envía el formulario y «Sí, quiero el crédito» lleva a «Tus datos»;
- los correos tienen su validación.

### El prellenado desde el sitio

1. En el editor del formulario: ⋮ → «Obtener vínculo previamente completado».
2. Escribir `PAGINA` en la pregunta 1 y `FRAGMENTO` en la 2, y tocar «Obtener vínculo».
3. El vínculo tiene la forma `https://docs.google.com/forms/d/e/<id>/viewform?usp=pp_url&entry.111=PAGINA&entry.222=FRAGMENTO`.
4. Con él se completa `_data/contribuir.yml`:
   - `formulario`: la URL hasta `viewform`;
   - `campos`: `pagina: entry.111` y `fragmento: entry.222`.

   El sitio arma la dirección con los valores codificados (`encodeURIComponent`), así que las tildes, la barra invertida y `&` del LaTeX llegan bien.

## La revisión quincenal (#77)

Cada dos semanas, el editor revisa las respuestas del formulario. Debería tomar minutos.

Los pasos, con sus comandos exactos, están en **`_docs/insignias-guia.md`**, la guía del editor: exportar las respuestas, generar el borrador con `_scripts/contribuciones.rb`, revisar, integrar, registrar, revisar los avisos del build, otorgar con `_scripts/otorgar.rb`, publicar, responder y limpiar la hoja. También cubre la invitación al comité cada cuatrimestre y los casos especiales (retiro del consentimiento, revocación, correcciones, cambio de correo).

### Plantillas de correo

**Aprobada:**

> Asunto: Tu aporte a ASOESEM fue aprobado
>
> Hola, {nombre}:
>
> Gracias por tu aporte en {página}. Lo revisamos y ya está integrado: {qué se cambió}. Cuenta como una contribución de nivel {n} ({nombre del nivel}) y tu nombre aparece en la página y en tu perfil: {URL del perfil}.
>
> Llevas {k} de {m} contribuciones para la insignia {insignia}. Las reglas están en https://asoesem.org/insignias/.
>
> ¡Gracias por ayudarnos a mejorar el contenido!

**No aprobada:**

> Asunto: Sobre tu aporte a ASOESEM
>
> Hola, {nombre}:
>
> Gracias por tomarte el tiempo de revisar {página}. Esta vez no lo registramos como contribución porque {motivo: ya estaba corregido / es una preferencia de estilo / falta explicar por qué es un error…}. {Si aplica: lo que sí haría que cuente.}
>
> Las reglas de cada nivel están en https://asoesem.org/insignias/#niveles. ¡Esperamos tus próximos aportes!

**Insignia obtenida** (después de `ruby _scripts/otorgar.rb <persona> <insignia>` y del pull request que la publica):

> Asunto: Obtuviste la insignia {insignia} de ASOESEM
>
> Hola, {nombre}:
>
> Con tus aportes en {páginas}, cumpliste el criterio de la insignia {insignia}. ¡Felicidades y gracias por ayudarnos a mejorar el contenido!
>
> Esta es su página de verificación, la dirección que puedes compartir y que cualquiera puede comprobar:
> {https://asoesem.org/insignias/verificar/<id>/}
>
> Desde ahí puedes:
> - **Descargar la insignia:** una imagen PNG con todos sus datos adentro, que puedes importar en una mochila de insignias (por ejemplo, Canvas Credentials, antes Badgr, la que usa Moodle).
> - **Importarla por su dirección** en tu mochila: {https://asoesem.org/insignias/otorgadas/<id>.json}. La mochila comprueba que es tuya con este correo, así que tu cuenta debe usar esta misma dirección.
> - **Agregarla a LinkedIn**, en «Licencias y certificaciones», con el botón «Agregar a LinkedIn» de esa página.
>
> También aparece en tu perfil: {https://asoesem.org/autores/<usuario>/}.
