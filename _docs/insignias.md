# Sistema de insignias y contribuciones

Los lectores ayudan a mantener la calidad del contenido del sitio: corrigen erratas, revisan la matemática, proponen mejoras didácticas o escriben artículos. A cambio reciben crédito visible («Revisado por», junto al autor), un perfil público e insignias verificables (Open Badges) que pueden mostrar en LinkedIn o en Moodle.

El plan completo, con sus tareas y milestones, está en el issue #91 de GitHub. Este documento recoge las decisiones que condicionan el diseño (#69) y, más adelante, las reglas de contribución (#70) y el proceso del editor (#77, #87). No se publica: Jekyll ignora las carpetas que empiezan con `_`.

Dos condiciones guían todo el diseño:

- **Poca fricción para quien reporta.** El formulario se llena en menos de 3 minutos y llega prellenado con la página.
- **Criterios estrictos para quien revisa.** Si las insignias se otorgan por aportes triviales, pierden su valor para todos.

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

**LinkedIn** no importa Open Badges. La insignia se agrega a la sección «Licencias y certificaciones» con un botón que lleva la URL de verificación (#86).

### 2. Formulario: Google Forms de la asociación, abierto a todos

Las contribuciones llegan por un formulario de Google Forms creado con una cuenta de la asociación, no con la de una persona. Cualquier lector puede contribuir, sea o no estudiante de la UNED:

- el correo institucional de la UNED y el ORCID (o LinkedIn) son opcionales;
- quien da su correo de la UNED aparece en su perfil como estudiante de la UNED, una vez que el editor lo confirma al escribirle.

**Por qué:**
- **No se pierde.** Un formulario de Microsoft Forms con autenticación de la UNED tendría que vivir en la cuenta de un estudiante, y el formulario y su historial se perderían al graduarse. Es el mismo riesgo que tienen hoy los archivos del OneDrive de la UNED (ver «Urgente» en `_docs/ideas.md`).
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

- **El correo nunca entra al repositorio ni al sitio.** Vive solo en la hoja de respuestas del formulario, en la cuenta de la asociación. Cada aserción de Open Badges lleva el correo cifrado (`sha256` con una sal propia de esa aserción), que es lo que pide el estándar para que una billetera compruebe que la insignia es de quien la presenta.
- **Lo público:**
  - el nombre que la persona eligió para los créditos;
  - sus contribuciones aprobadas (página, fecha, nivel y un resumen breve escrito por el editor);
  - sus insignias;
  - los enlaces que haya dado (ORCID, LinkedIn).
- **Consentimiento:** el formulario pide autorización explícita para publicar el nombre en los créditos y en la página de colaboradores. Se registra con su fecha en el perfil. Sin consentimiento, la contribución se integra igual pero sin crédito.
- **Retirar el consentimiento:** quien lo pida por correo deja de aparecer. Se eliminan su perfil y su nombre de los créditos, y sus insignias se revocan, con el motivo «retiro a pedido de la persona» (#84).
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
- **Analytics:** `contribuir` (`origen`: barra, formula, articulo, insignias) e `insignia_detalle` (`insignia`), documentados en `_docs/analytics.md` cuando se implementen.
