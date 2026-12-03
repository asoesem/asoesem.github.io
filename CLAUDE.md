# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Jekyll-based academic website for ASOESEM (Asociación de Estudiantes de la carrera de la Enseñanza de las Matemáticas de la UNED), a Costa Rican student association for Mathematics Education. The site publishes mathematical content, tutorials, and educational resources primarily in Spanish.

## Development Commands

### Setup
Local development uses Ruby 3.3 and Jekyll 4.4.1 from MacPorts (`sudo port select --set ruby ruby33`).
`.ruby-version` (3.3.14) also sets the Ruby version used by GitHub Actions.
```bash
bundle config set --local path vendor/bundle   # MacPorts' gem directory is owned by root
bundle install
```

### Build and Serve
```bash
# Serve the site locally for development
bundle exec jekyll serve

# Build the site for production
bundle exec jekyll build

# Build with drafts included
bundle exec jekyll serve --drafts
```

### Local testing and Google Analytics
Always build and serve the site in the `development` environment when testing locally: `bundle exec jekyll serve` or `bundle exec jekyll build` with no `JEKYLL_ENV` (or `JEKYLL_ENV=development`). Never set `JEKYLL_ENV=production` locally: only the GitHub Actions deploy builds for production. Analytics data from local tests contaminates the site's real statistics.
- To exclude your own visits on the live site (phone, other browsers), open any page once with `?interno=1` in each browser: it stores `asoesem.interno` in `localStorage` and from then on that browser sends `traffic_type: internal`, which the Analytics data filter "Internal Traffic" excludes (`?interno=0` removes the mark). Resources honor the same mark (`recursos/comun/barra.js`).
- A development build doesn't include Google Analytics. Production builds also check the hostname, so Analytics only sends data on asoesem.org (`_includes/google-analytics.html`; the resources do the same in `recursos/comun/barra.js`).
- To test that a page sends its events, stub `window.gtag` before the page loads (e.g. with Playwright's `addInitScript(() => { window.dataLayer = []; window.gtag = (...a) => dataLayer.push(a); })`) and read `dataLayer`.
- When checking the live site (asoesem.org) with a browser script, block requests to `google-analytics.com` and `googletagmanager.com` first, so the visit isn't counted.

### Content Management
- Posts are in `_posts/` with YAML front matter
- Drafts are in `_drafts/` 
- Authors are in `_authors/`
- Static pages are in `_pages/`
- Images are stored in `images/`
- Bibliography files are in `_bibliography/`

### Images
After adding or replacing images in `images/`, generate their optimized WebP variants:
```bash
python3 _scripts/optimize_images.py   # requires cwebp (MacPorts: webp) and sips
```
The script first standardizes cover images (the `image:` front matter of posts and pages): it center-crops the original to 4:3 and shrinks it to at most 1200x900, matching how the site already displays them (`object-fit: cover`, 4:3). Then it writes 480/720/960/1200px WebP variants of every image to `images/optimized/` and the manifest `_data/images.json`; commit everything. Images inside articles keep their original file and proportions, but are never served wider than 1200px. Originals are used for `og:image`. Templates render images through `_includes/responsive-image.html` (srcset + native lazy loading), and `_plugins/responsive_images.rb` swaps images inside post/page content to their largest variant. An image without variants still works; it is just served unoptimized.

### Home page and post front matter
- **Category / topics**: tags are the site's *temas* (topics). The first tag of a post is its category (shown in red on the home page and cards); put the most specific tag first. Tags are lowercase. `_plugins/topic_pages.rb` generates a page per tag at `/temas/<slug>/` (layout `topic`) and the index `/temas/` lists them all; names, descriptions and old aliases live in `_data/topics.yml`. Use the `topic_url` / `topic_name` Liquid filters for links and labels. Old `/tags/?tag=` URLs redirect to the topic pages.
- **Listings** (blog, topics, featured, videos, commissions, authors) use `_includes/listing-header.html` and `_includes/post-list.html` (12 posts at a time with a "Cargar más" button).
- **`featured: true`**: keep only a handful (~8). The home page shows the most recent featured post of each distinct category: 1 large, 2 beside it and 4 below; a category repeats only if there are not enough.
- **`archive: true`**: evergreen posts for the "Del archivo" section; 4 are picked at random on each build, preferring distinct categories.
- **Drop cap** (`_plugins/dropcap.rb`): the first text paragraph of every post gets a drop cap and its first words in small caps, in the style of The Economist. Disable it with `dropcap: false` (used on the statute and regulations).
- **Following topics / "Para ti"**: readers can follow topics (`_includes/follow-button.html`, shown in "Explorar más" at the end of each post, on topic pages and in the topic index). Followed topics and the time of the previous visit are stored only in the browser (`localStorage`, keys `asoesem.temas` and `asoesem.visita`). `/para-ti/` shows the latest posts of followed topics, marking posts newer than the previous visit as "Nuevo"; the "Para ti" link in the header shows how many there are (using `search.json`).
- **Save and share** (`_includes/article-actions.html`, under the title of each post): "Guardar" stores the post URL in `localStorage` (`asoesem.guardados`, newest first) and the "Guardados" tab of `/para-ti/` (`#guardados`) lists them. "Compartir" uses the native share sheet on touch screens and otherwise opens `_includes/share-dialog.html` (copy link, WhatsApp, Facebook, LinkedIn, X, email), with plain share URLs and no third-party scripts. Icons are inline SVG from Ionicons in `_includes/icons/`, rendered with `{% include icon.html name="..." %}`.
- **Sticky header**: once the header scrolls out of view it becomes a compact fixed bar (`js/common.js`, `.header.is-fixed`); `.header-wrap` keeps its height so content doesn't jump, and `scroll-padding-top` keeps anchors visible.
- **End of a post**: "Explorar más" (follow buttons), the author, then "Más de <tema>" (`_includes/more-from-topic.html`: latest posts of the post's first tag, 1 large + 2 medium + 3 compact; padded with other posts and titled "Sigue leyendo" when the topic has fewer than 3 others). There is no previous/next or related-posts section.
- **Series** (`_data/series.yml`): multi-part articles are grouped there, with the posts' URLs in reading order (dates don't give the order). A post in a series shows "Serie: … · Parte N de M" under the kicker and an "En esta serie" box (`_includes/series-box.html`) before "Explorar más", with a link to the next part; "Más de <tema>" skips the other parts, and JSON-LD gets `isPartOf`/`position`. Number parts in titles as "(parte 1)", "(parte 2)".
- **Footer** (`_includes/footer.html`): dark band with social icons (inline SVG, from `social` in `_data/settings.yml`), link columns and bottom links from `_data/footer.yml`. `/mapa-del-sitio/` (`_pages/sitemap.html`) is a reader sitemap built from the tags, the menu and `_data/footer.yml` (`sitemap_exclude` hides pages such as COCODI); `sitemap.xml` stays for search engines.
- **Page authors**: a page (not only a post) can set `author` (a username from `_authors/`) and `last_modified_at`; `_includes/listing-header.html` then shows the byline under the description and `_includes/structured-data.html` emits a `WebPage` with its author. The LaTeX command reference and Geometría con LaTeX use it.
- **`subtitle`** (optional): a short lead for the article header; falls back to `description`.
- **`keywords`**: 5–8 specific search terms per post (e.g. `[límites, definición épsilon-delta, demostraciones]`), different from the tags: tags are a small, fixed set of topics, keywords describe the post itself. They feed the JSON-LD `keywords`, `<meta name="keywords">` and the site search index (`search.json`, which also indexes the description and topics).
- **`seo_title` / `seo_description`** (optional): the `<title>` and meta description Google shows, when they should differ from the article title (e.g. to answer the search "qué es el factor común"). Keep the description under 160 characters.
- **`practice`** (optional): URL of the article's practice tab (e.g. `/recursos/practica-factorizacion/#inspeccion`); adds a "Practicar" button next to Guardar/Compartir.
- **Audience and language**: 90% of readers are outside Costa Rica (Mexico first) and arrive from Google to solve a specific task. Write in neutral Latin American Spanish, addressing the reader as *tú*; avoid regionalisms and don't assume the reader knows the UNED or the MEP (explain them when they matter). Mention *secundaria* or *preparatoria* rather than *colegio*. Open each article answering its main search question in the first lines.
- **Titles and headings** follow Spanish capitalization: only the first word (and the first word after a colon or period in labeled headings like "Capítulo I: Disposiciones generales") and proper nouns (course names, official bodies like Junta Directiva or Asamblea General, LaTeX, APA, UNED, IA...) are capitalized.

### Tables
Write tables in Markdown as usual. `_plugins/tables.rb` wraps each table of a Markdown post or page in `.table-wrap` (horizontal scroll on narrow screens; `js/common.js` makes it keyboard-focusable when it overflows) and adds classes: `num` for numeric columns (right-aligned), `table--wide` for 4+ columns (up to 900px on desktop), `table--stack` for long-text tables (cards on phones, using `data-label`), `table--headless` and `is-continued` (a row followed by one whose first cell is empty, to group them). Styles: `_sass/3-modules/_tables.scss`, only for processed tables; tool pages keep the global table styles in `_base.scss`. Table headers follow Spanish sentence case too.

### Resources (`recursos/`)
Applications, interactive guides and generators live outside the blog design, each as an independent site in `recursos/<nombre>/` (its own `index.html`, CSS, JS, data and libraries). Jekyll copies those files byte for byte because they have **no front matter**: no layouts, Liquid or plugins touch them. Rules:
- Never start a file in `recursos/` with `---` (Jekyll would process it; `_plugins/recursos.rb` warns about it). Folder or file names starting with `_` or `.` are ignored by Jekyll unless added to `include:` in `_config.yml`.
- Each resource's `<head>` loads `<script src="/recursos/comun/barra.js"></script>` (no defer) and its `<body>` starts with `<asoesem-barra></asoesem-barra>`: a bar with the logo, "Recursos" and "Volver al sitio", plus the theme button. It applies the site's light/dark theme (`localStorage` key `theme`) before the page paints, marking `<html dark class="dark-mode">` like the site; its styles live in a shadow DOM. If the resource has `id="main-content"`, the bar adds a skip link.
- Include title, description, canonical and `og:` tags, `lang="es"` and `/favicon.ico`. Pin CDN library versions. Use relative paths for the resource's own files.
- Register it in `_data/recursos.yml` (title, url, kind, description, 1200x900 image in `images/recursos/`, `redirect_from` for old URLs). That list feeds the catalog `/recursos/` (`_pages/recursos.html`), the search index and the redirect pages. The menu entries are in `_data/settings.yml`.
- Testing: `bundle exec jekyll serve` serves the resources at their real URLs together with the site, but rebuilds the whole site on every change (~15 s). While working on a resource, serve the repository root with a plain static server (`python3 -m http.server 8000`) and open `http://localhost:8000/recursos/<nombre>/`: changes show on reload and the bar still works.
- A resource that needs a build step (React, Vite...) commits its built output to `recursos/<nombre>/`; keep its source elsewhere.
- Current resources: `planificador` (its data in `curriculumdb.json`), `practica-factorizacion` (exercise generator with one tab per method of the factorización series; each article links to its tab, e.g. `#factor-comun`; one file per method in `js/`, registered with `Practica.registrar`), `curriculo-mep`, `taxonomia-bloom`, `metodo-polya`, `charlas-de-puntos` and `charlas-numericas` (MathJax loaded by the page itself). They used to be Jekyll pages; the old URLs redirect. Except the Planificador, their `estilos.css` starts with a frozen copy of the site rules that used to apply to them (so they look exactly as before), followed by their own styles; it can be cleaned up gradually.
- The header's "Recursos" item links straight to the catalog; `/mapa-del-sitio/` lists the resources from `_data/recursos.yml`.

### LaTeX page (`/latex/`)
The menu has a single "LaTeX" link to `/latex/` (`_pages/latex-inicio.html`, styles in `_sass/4-layouts/_latex-inicio.scss`), the entry point for everything about LaTeX, instead of a submenu. Its tools come from `_data/herramientas_latex.yml` (title, URL, description, what it includes, a preview of symbols or diagrams, and a cover image); to add a tool, add an entry there and put `padre: latex` in the tool page's front matter, which shows a red "LaTeX" link back above its title (`_includes/listing-header.html`). Its "Guías" are the posts with the `latex` tag, newest first, so new articles show up on their own. The same data feeds the LaTeX group of `/mapa-del-sitio/` and the site search (`search.json`).

### LaTeX areas (`/latex/<id>/`)
Twelve areas of mathematics, matching the math courses of the UNED program, each with its own reference page: `_data/latex/areas.yml` (the header of the file documents the fields: name, SEO title, description, the UNED courses it covers, sample symbols, the command categories it takes from `comandos.yml` plus extra commands by name in `incluir`, `grupos` (subtopics with their commands in reading order; a command named in a group belongs to the area even without `temas`/`incluir`; all areas are curated this way, with `temas: []`, so new commands in a category don't leak into published areas; any command of the area left out of the groups goes to "Otros"), `ejemplo_busqueda` (the search box placeholder), optional `ver_tambien` (a related resource shown at the end, e.g. Geometría links to `/geometria-latex/`), complete examples and common mistakes). `_plugins/latex_areas.rb` generates a page per area with `publicada: true` (layout `latex-area`, styles `latex/componentes` + `4-layouts/latex-area`); it warns if a name in `incluir` or in a group doesn't exist. A command can belong to several areas, so pages may repeat content: each serves the reader taking that course. Full formulas (a definition, a theorem) are complete examples, not commands: `comandos.yml` holds commands only. Finding the right page: the area cards and the "¿Llevas un curso de la UNED?" selector on `/latex/`, the area links and the two rows of categories (Temas / Notación, `tipo: notacion` in `categorias.yml`) on the reference, the row of areas on each area page, and the site search (with the course names as keywords). The page never sends the reader elsewhere: its search shows matches from other areas in place ("En otras áreas") and "Probar" opens the tester on the same page. Every example and every correct form of a mistake must compile with pdflatex and render with MathJax. Area pages use the LaTeX components below.

### LaTeX components (`_includes/latex/`, `js/latex/`, `_sass/latex/_componentes.scss`)
Reusable pieces for any page with LaTeX commands; a page includes `latex/lista.html` (a searchable command list by groups, `grupos`/`contexto`/`etiqueta`/`ejemplo`) and/or `latex/ejemplo.html` (a complete example), then `latex/componentes.html` once at the end (icons and scripts), and lists `latex/componentes` in `estilos`.
- **Rows** (`latex/fila.html`, `js/latex/lista.js`): drawn symbol, name with aliases, warnings (package, not in MathJax) and the short `nota`, code, and always the same two actions: **Copiar** (the code) and **Probar** (opens it in the tester). No other click does anything. Symbols render lazily as display math (MathJax 4 breaks inline math into lines) and shrink to fit their cell. Search ignores accents, case and plurals and also matches symbols (∀) and code (`\forall`); with few results it adds rows from other areas.
- **Complete examples** (`latex/ejemplo.html`, `js/latex/ejemplos.js`): Copiar copies with `\[…\]`; Probar loads it in the tester.
- **Tester** (`js/latex/probador.js`): a docked, non-modal panel on every page that loads the components, opened with the fixed "Probador LaTeX" button or Alt+P (⌥P on Mac, except inside a text field, where ⌥P types π; `[data-latex-atajo]` elements show the reader's combination); Esc closes it. Probar replaces the editor's text (with Deshacer if it wasn't saved); Copiar never touches it. It draws with MathJax or explains the error in Spanish (with suggestions such as `\alfa` → `\alpha` and package warnings), with the 3000-character and 50-level limits. History (`js/latex/historial.js`, `localStorage` `asoesem.latex.historial`, up to 50 expressions): Guardar / Guardar como / Borrar under the code, only enabled when the formula compiles; « ‹ › » and a searchable list (opened from the counter) to load one. Under the drawing: "Copiar como" (a button with the chosen format plus a menu: `\(…\)`, `$…$`, `\[…\]`, `$$…$$`, MathML, SVG, PNG image) and Descargar (PNG). Formats live in `js/latex/formatos.js`; SVG and PNG come from a MathJax with SVG output in a hidden iframe, loaded on first use. It remembers its text, current expression, format and whether it was open.
- **Copiar como** (`js/latex/copiar-como.js`, `window.LatexCopiarComo`): copying a formula in the chosen format (`js/latex/formatos.js`), in two variants. `crear({ tex, texDibujo, vista, evento, alError, principal })` is the full button that names the format («Copiar \(…\)») plus ▾ with the menu (choosing copies); the tester uses it, since it copies one formula at a time. `crear({ compacto: true, nombre, … })` is only a discreet copy icon, whose name and title say the format and which shows «Copiado \(…\)» briefly; pages with many formulas use it together with `selector()`, a single «Copiar en formato: [\(…\) ▾]» for the page (choosing only changes the format). The chosen format is one for the whole site (`localStorage` `asoesem.latex.probador.formato`) and every button and selector updates when it changes; there is a single menu per page, attached to `<body>`. Use it anywhere else a formula needs copying (it needs `nucleo.js`, `formatos.js` and `latex/iconos.html`, styles in `latex/componentes`).
- **Core** (`js/latex/nucleo.js`): search helpers, clipboard, the "✓ Copiado" confirmation (buttons keep their width so nothing moves), screen-reader announcements, Analytics, MathJax loading and a single typeset queue, and `/latex/comandos.json` (all commands, generated by Jekyll).
- **Icons** (`latex/iconos.html`): each icon always means the same action (copiar, hecho, probar, guardar, guardar-como, borrar, descargar, desplegar, deshacer, navigation, cerrar); buttons with text show icon + text, icon-only buttons have the same name as `aria-label` and `title`.
- **Events**: `latex_copiar` (`formato`, `origen`: the area id, `referencia` or `probador`), `latex_probar` (`origen`: the area id, `referencia`, `ejemplo`, `boton`, `atajo`, `escribir`), `latex_ejemplo` (`accion`: copiar or probar), `latex_probador` (`accion`: guardar, guardar_como, borrar, historial, lista, lista_cargar; `total`), `latex_busqueda`, `latex_sin_resultados`, `latex_comando_desconocido`, and `area_curso` on `/latex/`.

### Formula sheets (`/formulas/<tema>/`)
Pages with the most used formulas of a topic, for the practical audience (e.g. `/formulas/identidades-trigonometricas/`, from the author's poster «Álgebra y Trigonometría»). Data in `_data/formulas/<id>.yml` (the header documents the fields: sections with `formulas` or a `tabla`, `intro` and `nota` as HTML with `\(…\)` math, not Markdown); the page sets `formulario: <id>`, `estilos: [latex/componentes, 4-layouts/formulario]` and includes `_includes/formulario.html`, which numbers the formulas across the page (`#formula-<n>`), draws them with «sen» (`\operatorname{sen}`) and gives each one the compact «Copiar como» icon, with the format selector above the index; it copies the code with `\sin` (SVG/PNG keep «sen»). It doesn't load the tester. `search.json` lists every page with `formulario`. Each formula must compile with pdflatex and be mathematically correct (check it numerically). The trig articles and the Álgebra y precálculo area link to it. A section can have an interactive graph (`grafico: <name>` in the data → `_includes/graficos/<name>.html` plus `js/graficos/<name>.js`): `js/graficos.js` loads JSXGraph (pinned version, cdnjs) and the graph's script only when it is about to scroll into view, and the include carries a static SVG shown until then (and if the CDN fails). Graphs use the site colors (redrawn when the theme changes), a range input as the keyboard/screen-reader control, an `aria-live` description, and `browserPan: true` so swiping on the phone still scrolls the page. The first one is `circulo-trigonometrico` (razones section): drag P or use the slider; it shows cos, sen, the quadrant, the signs, sen²θ + cos²θ = 1 and «−θ» (parity). Event: `grafico_interaccion` (`grafico`, `accion`: arrastrar, deslizar, opuesto), once per action and visit. Event: `latex_copiar` with `origen`: the sheet id, `comando`: `formula-<n>`. The menu item «Fórmulas» opens the index `/formulas/` (`_pages/formulas.html`), which lists every page with `formulario`, sorted by `orden`, as a card built from its data (`tema`, a drawn `muestra`, the formula count and links to its sections); `/mapa-del-sitio/` lists them too. Sheet pages set `padre: formulas`, which shows a red «Fórmulas» link above the title. To add a sheet: a data file and a page stub; the index, search and sitemap pick it up.

### LaTeX command reference (`/comandos-latex/`)
The place to find a command fast (no examples or common mistakes: those live in the area pages). `_pages/latex.html` + `js/latex/referencia.js` + `_sass/4-layouts/_latex-referencia.scss`, built on the LaTeX components (the same rows, search, Copiar/Probar and tester as the area pages), with data in `_data/latex/`: `categorias.yml` (order of the category buttons; `tipo: notacion` puts a category in the "Por notación" row; `antes` keeps old names for `?cat=` links; `area` is the area guide suggested in one line when that topic is chosen) and `comandos.yml` (one entry per command, commands only: full formulas are area examples; the header of the file documents the fields: `codigo` is what gets copied, `ejemplo` what is drawn, `alias` and `simbolo` feed the search, `temas` the categories, `paquete` a package needed besides amsmath/amssymb, `mathjax: false` when forums with MathJax don't support it, `popular` the order in "Los más buscados", `bloque` for environments; `nota` is shown in small type in the command's row; `uso` and `relacionados` are kept in the data but no page shows them). The page opens on "Los más buscados" (chosen from Search Console queries); choosing a category shows its commands, and typing searches all of them. Order inside a category: topics with an area guide follow that area's groups (`referencia-orden` JSON in the page, built from `areas.yml`); the rest, and the notation categories, list first the commands whose main category (first of `temas`) is that one, then those that have it as a secondary category, each in data order. `/` focuses the search; a search with no results suggests the closest command (`\lamda` → `\lambda`). Old links keep working: `?cat=…` (and the names in `antes`) choose a category and `#<id>` (the slug of the name) scrolls to that command's row and highlights it. A link line at the bottom lists the area guides. Every command must compile with pdflatex (with amsmath, amssymb and its `paquete`, and fail without it) and render with MathJax; check both after editing the data. Events (same names as before the redesign, so reports stay comparable): `latex_categoria`, and from the components `latex_copiar`, `latex_probar`, `latex_busqueda` and `latex_sin_resultados` with `origen: referencia`.

### Geometry with LaTeX (`/geometria-latex/`)
A gallery of 65 tkz-euclide diagrams from the CONCITES 2025 workshop: `_pages/geometria-latex.html` + `js/geometria-latex.js` + `_sass/4-layouts/_geometria.scss` (it also loads `4-layouts/latex`, the reference's former styles, for its details panel and filters), with data in `_data/geometria/`: `ejemplos.json` (one entry per diagram: `id`, `titulo`, `descripcion`, `seccion`, `palabras`, `codigo`, `imagen`, `comandos`, optional `taller` and `archivos` for extra files such as a photo), `secciones.yml`, `comandos.yml` (the command reference, from the workshop poster), `opciones.yml` (style options) and `vistas.json` (generated). After editing an example's code, run `python3 _scripts/geometria_latex.py [id…]` (needs pdflatex with tkz-euclide, pdftocairo and cwebp): it compiles each example, writes its image to `images/geometria-latex/` (SVG, or WebP when the SVG would be over 100 KB, as with patterns or photos), updates `imagen` and `comandos`, and generates the style option previews; it fails if an example doesn't compile. Optional fields: `codigo_imagen` (different code for the image, e.g. the template with its steps enabled) and `imagen_fija` (only compile the example and keep its current image). Each diagram opens in a panel with its code, Copiar, Descargar .tex and Abrir en Overleaf (Overleaf's official `https://www.overleaf.com/docs` form; diagrams with `archivos` are sent as several files); `#<id>` opens a diagram. The PDFs and the sandbox ZIP live in `documentos/concites/`. Events: `geo_ejemplo`, `geo_overleaf`, `geo_copiar`, `geo_descargar_tex`, `geo_copiar_enlace`, `geo_seccion`, `geo_busqueda`, `geo_sin_resultados`, `geo_comando`, `geo_opcion`, `geo_descarga` and `geo_vista` (once per visit when the gallery, commands, options or downloads come into view). The page sets `math: false` (it shows LaTeX code but no formulas), which keeps MathJax from loading.

### Analytics
Google Analytics (`google_analytics` in `_data/settings.yml`) loads only in production builds and only on asoesem.org (see *Local testing and Google Analytics*). `js/eventos.js` sends engagement events without touching the components: `seguir_tema`, `guardar_articulo`, `compartir`, `serie_navegar`, `mas_de_tema`, `ir_a_recurso`, `ver_soluciones`, `ver_referencias`, `search`, `busqueda_resultado`, and for "Para ti" `para_ti_abrir` (header link, with its new-posts count), `para_ti_visita` (topics followed, new posts, tab) and `para_ti_articulo` (opened from Siguiendo or Guardados, and whether it was new). Resources load Analytics from `recursos/comun/barra.js` (only on asoesem.org) and can send their own events with `window.asoesemEvento(nombre, params)`; the practice sends `practica_ejercicio`, `practica_solucion` and `practica_metodo`. The LaTeX components send their own events (see *LaTeX components*). To count them as key events, mark them in Analytics (Admin → Events). When adding an interaction worth measuring, add its event to `js/eventos.js`. Every event, its parameters, the custom dimensions and the key events are documented in `_docs/analytics.md` (not published: Jekyll ignores folders starting with `_`); update it in the same pull request whenever an event changes.

### Redirects
`_plugins/redirects.rb` creates a redirect page (`_layouts/redirect.html`: meta refresh plus `location.replace`, excluded from `sitemap.xml`) for each old URL: the `redirect_from` of each resource in `_data/recursos.yml`, and the entries `{ from, to, title }` of `_data/redirects.yml` for posts that were removed or merged into another (e.g. *Factorización por factor común II* into the original article). When a post is retired, add its URL there instead of leaving a 404.

### Videos
YouTube iframes (from `video_embed` or inside content) are replaced at build time by a lightweight preview (thumbnail + play button) in `_plugins/youtube_facade.rb`; `js/common.js` loads the real player on click. Embed videos as usual with a normal `<iframe src="https://www.youtube.com/embed/...">`.

### Math
MathJax is only loaded on pages whose rendered content contains math (`\(`, `\[`, `$$`, `\begin{`). Pages that generate math from JavaScript must declare `math: true` in their front matter. The config in `_layouts/default.html` is tuned for long articles (see `_docs/rendimiento-mathjax.md`): MathJax's enrichment, speech and braille off through `menuOptions.settings` (they generated English speech and took 80 % of the load time; `enableEnrichment` and similar options have no effect in MathJax 4) and the hidden MathML on for screen readers. Lazy typesetting (`ui/lazy`) was tried and rejected: it left formulas undrawn at random and inside scrollable tables. Equation references are styled as links (`mjx-container a[href]`). To check a page, count `mjx-container` elements without `mjx-math` after scrolling it.

## Architecture

### Custom Math Block Plugin
The site includes a custom Jekyll plugin (`_plugins/math_block_tags.rb`) that provides mathematical theorem blocks:
- Supports theorem, postulate, corollary, lemma, axiom, definition, and proof blocks
- Creates numbered references and cross-links
- Usage: `{% theorem title="Name" label="ref-id" %}...{% endtheorem %}`
- Reference with: `{% block_ref ref-id %}`

### Jekyll Configuration
- Uses kramdown for markdown processing
- Permalink structure: `/articulos/:slug` for posts
- Collections for posts, pages, and authors
- Plugins: jekyll-paginate, jekyll-sitemap, jekyll-scholar, jekyll-toc, jekyll-figure, jekyll-mermaid
- Bibliography support with APA style in Spanish

### Styling
- SCSS files organized in `_sass/` with modular structure
- Custom theorem styling in `_sass/5-theorems/theorems.scss`
- Responsive design with grid system
- **Accessibility** (`_sass/2-base/_accessibility.scss`): never remove focus outlines (`outline: none`); keyboard focus is shown with `:focus-visible`. Interactive controls must be real `<button>`/`<a>` elements, not `<div>`s. Animations are disabled under `prefers-reduced-motion`. The layout has a "Saltar al contenido" skip link to `#main-content`.
- **Page-specific styles**: the stylesheet is inlined in every page (`_includes/main.scss`), so styles that only one page uses go in their own partial, listed in that page's front matter (`estilos: [4-layouts/latex]`); `main.scss` imports them only there, before the print styles.
- **Print** (`_sass/2-base/_print.scss`, imported last): printing or saving a post as PDF shows only the article, black on white, with external URLs in parentheses.

### SEO and references
- `_includes/structured-data.html` emits JSON-LD (`BlogPosting` for posts, with `articleSection` from the first tag and `keywords` from the `keywords` front matter; `WebSite` on the home page); posts also get `og:type=article`.
- `_plugins/bibliography_links.rb` turns the plain-text URLs that jekyll-scholar outputs into links (showing the full URL, as APA requires) and wraps each bibliography in a collapsible `<details>` ("Ver las N referencias"); `js/common.js` opens it when a citation is followed and when printing.

### Content Structure
- Mathematical content uses LaTeX notation
- Bilingual content (primarily Spanish)
- Academic formatting with proper citations
- Image assets organized by topic in subdirectories

## Important Notes

- Always use `bundle exec` prefix for Jekyll commands due to gem version conflicts
- Mathematical content requires proper LaTeX formatting
- Images should be optimized and placed in topic-specific subdirectories
- All content should follow academic writing standards
- Site is deployed to GitHub Pages at asoesem.org
- Ideas we discussed but don't want to implement yet live in `_docs/ideas.md` (not published); check it before proposing new features, and remove an idea from it when it's implemented or discarded
