# Guía del editor: contribuciones e insignias, paso a paso

La referencia operativa del sistema de insignias: qué hacer, en qué orden y con qué comandos. El porqué de cada regla y cada decisión está en `_docs/insignias.md`; las reglas de cada nivel, en `/insignias/` (`_data/insignias.yml`). No se publica.

Todos los comandos se corren desde la carpeta del sitio:

```
cd ~/Sandbox/blogs/asoesem.github.io
```

## Resumen

| Cada cuánto | Qué |
|---|---|
| Cada dos semanas | La revisión: exportar las respuestas, revisar, integrar, registrar, otorgar, publicar, responder y limpiar la hoja (pasos 1 a 11) |
| Cada cuatrimestre (enero, mayo y septiembre) | Revisar quién está listo para el comité de revisión e invitarlo |
| Cuando ocurra | Retirar el consentimiento, revocar, corregir un registro, cambiar el correo de una insignia (casos especiales) |

## La revisión quincenal

### 1. Preparar una rama

```
git checkout main
git pull
git checkout -b contribuciones-AAAA-MM-DD
```

Con la fecha de hoy en el nombre de la rama (por ejemplo, `contribuciones-2027-02-15`).

### 2. Exportar las respuestas

1. Abre la hoja de respuestas del formulario «Contribuir a ASOESEM» (en Google Sheets, con tu cuenta).
2. Archivo → Descargar → Valores separados por comas (`.csv`).
3. Déjalo en `~/Downloads`. **Nunca lo copies al repositorio:** tiene correos.

### 3. Generar el borrador

```
ruby _scripts/contribuciones.rb "$HOME/Downloads/Contribuir a ASOESEM (respuestas) - Respuestas de formulario 1.csv" -o ~/Downloads/borrador.yml
```

Si la fecha de aprobación no es hoy, agrega `--fecha AAAA-MM-DD`. Abre `~/Downloads/borrador.yml`. Trae:

- **Las entradas propuestas**, una por persona, página y nivel, con lo que escribió cada persona como comentarios (`#`).
- **Avisos:**
  - `ATENCIÓN: ya hay una contribución…`: esa persona ya tiene una contribución de esa página y nivel en este cuatrimestre; cuenta como una sola (puedes no registrarla, o registrarla si es de otro nivel).
  - `ATENCIÓN: no autorizó la publicación de su nombre`: se integra el aporte, pero no se registra.
- **Personas nuevas:** el username propuesto, si es estudiante de la UNED y su perfil.
- **Avisos sin crédito:** solo para corregir.

### 4. Revisar cada aporte

Para cada respuesta, abre la página y comprueba:

- ¿Es correcto lo que dice? (En matemática: comprueba el cálculo o la fórmula tú mismo.)
- ¿Ya estaba corregido o anotado? Si sí, no cuenta.
- ¿Qué nivel le corresponde? Ver la tabla de niveles en `/insignias/#niveles`. El editor decide, aunque la persona haya elegido otro.
- En un aporte de nivel 2: ¿explica por qué está mal, o, si es una revisión completa, qué verificó? Si no, no cuenta como nivel 2.

Anota en el borrador cuáles se aprueban y con qué nivel.

### 5. Integrar los aportes aprobados

Haz las correcciones en el sitio (el artículo, el formulario de fórmulas, el recurso…). Los avisos sin crédito también se corrigen aquí.

### 6. Registrar las contribuciones

1. **Personas nuevas** (solo si autorizaron su nombre): crea `_authors/<username>.md`:

   ```
   ---
   username: <username>
   name: <Nombre como lo escribió>
   rol: colaborador
   uned: true          # solo si dio su correo de la UNED y lo confirmaste
   orcid: https://orcid.org/…        # si lo dio
   linkedin: https://www.linkedin.com/in/…   # si lo dio
   consentimiento: AAAA-MM-DD        # la fecha de su respuesta
   ---
   Una línea sobre la persona (por ejemplo, «Estudiante de la carrera de Enseñanza de la Matemática de la UNED.»).
   ```

   Nunca pongas su correo.

2. **Contribuciones:** copia del borrador a `_data/contribuciones.yml` (debajo de `contribuciones:`) las entradas aprobadas:
   - cambia `nivel` si corresponde;
   - escribe el `resumen`: una oración pública sobre lo que aportó (por ejemplo, «Señaló que faltaba la condición n ≥ 1 en la suma alternada.»);
   - deja `respuestas` como está: con eso el script no la vuelve a proponer;
   - `integracion` es opcional: puedes dejarlo vacío.

   Si la primera vez la lista dice `contribuciones: []`, cámbiala por `contribuciones:` y debajo las entradas.

3. **Revisores:** si una contribución es de nivel 2, agrega a la persona al final de `revisores:` en el front matter de la página revisada:

   ```
   revisores: [axell, <username>]
   ```

### 7. Construir y revisar los avisos

```
bundle exec jekyll build
```

Lee las líneas amarillas del final:

| Aviso | Qué significa | Qué hacer |
|---|---|---|
| `Contribuciones: … persona «x» no está en _authors/` | Falta su ficha o el username está mal escrito | Crea la ficha o corrige el username |
| `Contribuciones: … la página … no existe` | La ruta está mal | Copia la ruta exacta de la dirección de la página, sin el dominio (`/formulas/logica/`) |
| `Contribuciones: … nivel … inválido`, `fecha … inválida`, `falta el resumen` | Un dato mal escrito | Corrígelo |
| `Contribuciones: … repite persona, página, nivel y periodo` | Dos entradas que cuentan como una | Deja una sola (o júntalas) |
| `Revisores: … «x» no está en _authors/` | El revisor no tiene ficha | Crea la ficha o corrige el username |
| `Insignias: <persona> ya cumple «<insignia>» y no la tiene otorgada` | Alguien completó una insignia | Paso 8 |
| `Insignias: <persona> cumple los requisitos de «Comité de revisión»: puedes invitarla al comité` | Lista para el comité | Ver «Cada cuatrimestre» |

Para ver cómo queda (perfiles, «Revisado por»), en lugar de `build` usa `bundle exec jekyll serve` y abre `http://localhost:4000/autores/<username>/`.

### 8. Otorgar las insignias

Por cada aviso «ya cumple»:

```
ruby _scripts/otorgar.rb <username> <insignia>
```

Las insignias son `correccion-estilo`, `revision-tecnica`, `colaboracion-didactica`, `autoria` y `comite-revision`. El script pide el correo **sin mostrarlo**: escribe el correo que la persona dio en el formulario (columna «Correo electrónico» de la hoja). Muestra la dirección de verificación; anótala para el correo del paso 10.

Vuelve a construir (paso 7): el aviso desaparece y se genera la página de verificación. Si tienes `jekyll serve` abierto, revísala en `http://localhost:4000/insignias/verificar/<id>/`.

### 9. Publicar

```
git add -A
git status          # revisa que no haya ningún .csv ni el borrador
git commit -m "Registra las contribuciones del AAAA-MM-DD"
git push -u origin contribuciones-AAAA-MM-DD
```

Crea el pull request en GitHub y haz merge. Cuando termine el despliegue (unos minutos; a veces GitHub tarda en empezar), comprueba en asoesem.org:

- la página de cada persona nueva o con contribuciones nuevas;
- la página de verificación de cada insignia otorgada;
- opcional: la aserción en el validador oficial, https://openbadgesvalidator.imsglobal.org/ (pega `https://asoesem.org/insignias/otorgadas/<id>.json`).

### 10. Responder

A cada persona que dejó su correo, con las plantillas de `_docs/insignias.md` («Plantillas de correo»): aprobada, no aprobada o insignia obtenida. En la de «Insignia obtenida» va la dirección de verificación del paso 8.

### 11. Limpiar

- En la hoja de respuestas, **borra las respuestas rechazadas** (ya respondidas). Las aprobadas se quedan: su correo hace falta si luego obtienen una insignia.
- Borra de `~/Downloads` el CSV y `borrador.yml`.

## Cada cuatrimestre: el comité de revisión

1. Construye el sitio y busca el aviso «cumple los requisitos de «Comité de revisión»».
2. Invita a la persona por correo a formar parte del comité (qué implica: ayudar a revisar contribuciones).
3. Si acepta: `ruby _scripts/otorgar.rb <username> comite-revision`, cambia `rol: comite` en su ficha y publica como en el paso 9.

## Casos especiales

**Una persona retira su consentimiento** (llega por el formulario de contacto):

1. Revoca cada una de sus insignias: `ruby _scripts/otorgar.rb --revocar <id> "Retiro a pedido de la persona."`. Los id están en `_data/otorgadas.yml`.
2. Quita su nombre de `revisores:` en las páginas donde aparece.
3. Borra su ficha `_authors/<username>.md` y sus entradas en `_data/contribuciones.yml`.
4. Borra sus respuestas de la hoja.
5. Publica (paso 9) y respóndele que ya no aparece.

**Revocar una insignia por error o plagio:**

```
ruby _scripts/otorgar.rb --revocar <id> "Motivo, en una oración."
```

Si fue por una contribución inválida, quita esa entrada de `_data/contribuciones.yml`. Publica (paso 9). La página de verificación muestra la revocación y su motivo.

**Corregir una contribución ya registrada** (nivel, resumen, página): edita la entrada en `_data/contribuciones.yml` y publica. Ojo: la evidencia de una insignia ya otorgada son las contribuciones hasta la fecha en que se otorgó; si quitas una, la evidencia cambia.

**La persona quiere su insignia con otro correo** (por ejemplo, el de su mochila):

1. Revoca la actual: `ruby _scripts/otorgar.rb --revocar <id> "Reemitida con otro correo."`
2. Otórgala de nuevo con el correo nuevo y `--fecha` igual a la original: `ruby _scripts/otorgar.rb <username> <insignia> --fecha AAAA-MM-DD`
3. Publica y envíale la nueva dirección de verificación.

**Una insignia de prueba:** no se revoca; se borra su entrada de `_data/otorgadas.yml` (y su contribución de prueba). Las pruebas se hacen en una rama y se quitan antes del commit.

## Antes de cada commit

- Ningún correo en el repositorio: `git diff` no debe mostrar ninguna dirección de correo salvo en las plantillas de `_docs/insignias.md`.
- Ningún `.csv` ni `borrador.yml` en `git status`.
- Ningún dato de prueba (personas, contribuciones o insignias inventadas).
