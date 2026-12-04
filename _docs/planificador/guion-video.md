# Guion del video del Planificador (#138)

Video corto (unos 2 minutos) para la página de ayuda (`/recursos/planificador/ayuda/`) y el anuncio (#139). Se graba **en escritorio, en horizontal (1920×1080)**: se ve mejor lo que pasa en la pantalla y YouTube lo muestra a pantalla completa. La versión para teléfono ya está en las capturas de la ayuda.

La narración se genera con ElevenLabs a partir de la columna «Narración» (en el orden de las tomas, con una pausa entre tomas), y la grabación de la pantalla se sincroniza con ella; ver «Grabación automática» al final.

## Antes de grabar

- **Pantalla:** escritorio en modo claro, ventana de 1280×720 al 150 % (1920×1080), sin notificaciones.
- **Navegador:** el Planificador en una **ventana privada** (o sin datos del sitio), para que aparezca la guía del primer uso.
- **Estudiante de ejemplo:** Plan Nuevo 2025, con los bloques O y A aprobados y dos cursos del bloque B (Inglés Instrumental para Educadores I y Lógica y Teoría de Conjuntos). Así «Tu matrícula» recomienda Cálculo Diferencial, que es el mejor ejemplo.
- **Ritmo:** toca despacio y espera un segundo después de cada toque; es más fácil recortar pausas que repetir una toma.

## Guion

Las tomas son lo que se ve en la pantalla; la narración, lo que se dice. Los tiempos son aproximados.

| # | Tiempo | Toma (pantalla) | Narración |
|---|---|---|---|
| 1 | 0:00–0:15 | El Planificador abierto, en el paso 1 de 2. | «¿No sabes qué matricular el próximo cuatrimestre? En la carrera de Enseñanza de la Matemática hay cursos que solo se ofrecen una vez al año: si dejas pasar uno, puedes atrasarte un año. El Planificador de la ASOESEM te dice qué te conviene llevar y por qué.» |
| 2 | 0:15–0:35 | Tocar «¿Cuál es mi plan?», leerlo un momento y tocar «No: Plan Nuevo 2025». Tocar «Siguiente: tus cursos aprobados». | «Primero, elige tu plan. Si no sabes cuál es, toca "¿Cuál es mi plan?": si te gradúas en 2027 o antes puedes seguir en el de transición; si no, te corresponde el Plan Nuevo.» |
| 3 | 0:35–1:05 | Marcar la casilla del bloque O y la del bloque A. Abrir el bloque B con la flecha y marcar Inglés Instrumental y Lógica. Escribir «calculo» en el buscador, mostrar los resultados y borrar. | «Después, marca lo que ya aprobaste. Si aprobaste un bloque completo, marca su casilla y listo. Para cursos sueltos, abre el bloque con la flecha… o búscalos por nombre.» |
| 4 | 1:05–1:40 | Tocar «Ver mi matrícula». Mostrar «Tu próxima matrícula», la fecha y la sección Prioridad; detenerse en Cálculo Diferencial y su razón. Bajar a «También puedes llevar» y a las electivas. | «Y aquí está tu respuesta. En Prioridad están los cursos que no conviene dejar: Cálculo Diferencial solo se ofrece en el primer cuatrimestre, y de él dependen trece cursos. Abajo, lo que también puedes llevar y tus electivas.» |
| 5 | 1:40–2:05 | Tocar Cálculo Diferencial para abrir su ficha. Mostrar «Orientaciones académicas» (tocarlo y volver), los prerrequisitos y desplegar «Abre el camino a 13 cursos». Cerrar con la ✕. | «Toca un curso para ver su ficha: cuándo se ofrece, sus orientaciones académicas para que lo prepares, sus prerrequisitos y los cursos que abre.» |
| 6 | 2:05–2:20 | Bajar hasta el recordatorio del formulario de autorización. | «Y si vas a llevar cursos con requisitos, no olvides llenar el formulario de autorización de la carrera antes de la matrícula.» |
| 7 | 2:20–2:35 | Tocar «Malla». Mostrar los bloques con sus colores; bajar despacio hasta los bloqueados. Tocar Cálculo Integral (bloqueado) para ver qué le falta y cerrar. | «En la pestaña Malla ves toda la carrera por bloques: en verde lo que aprobaste, en azul lo que ya puedes llevar y en gris lo que todavía está bloqueado. Toca un curso para ver qué le falta.» |
| 8 | 2:35–2:55 | Tocar «Mi avance»: la línea de avance arriba. Abrir «Credenciales del Servicio Civil», bajar hasta las barras de MT1 a MT5 y tocar MT1 para ver sus requisitos; cerrar. Abrir «Llevar tu avance a otro dispositivo». | «En Mi avance ves cuánto llevas de la carrera y de cada salida lateral, y qué te falta para cada una. Tu avance queda solo en tu navegador; con este enlace lo llevas a otro dispositivo.» |
| 9 | 2:55–3:05 | Volver a «Tu matrícula». Texto en pantalla: asoesem.org/recursos/planificador | «Búscalo en asoesem.org, en Recursos. ¡Buena matrícula!» |

## Grabación automática

La pantalla no hace falta grabarla a mano: un script de Playwright recorre el Planificador siguiendo las tomas, con un círculo que marca cada toque, y `ffmpeg` la une con la narración. Para sincronizarla, `whisper` (MacPorts: `sudo port install whisper`) transcribe el audio con la marca de tiempo de cada frase, y cada toma empieza cuando empieza su narración. Con la transcripción también sale un archivo de subtítulos `.srt` para YouTube.

## Después de grabar

1. Revisa el video completo.
2. Súbelo a YouTube (puede ser «No listado» si prefieres que solo se vea desde el sitio). Título sugerido: **«Planificador de matrícula: qué llevar en Enseñanza de la Matemática (UNED)»**. Descripción: el enlace a asoesem.org/recursos/planificador/ y a la ayuda, y «Narración generada con IA (ElevenLabs)», como pide la política editorial. Sube también los subtítulos `.srt`.
3. Pásame el enlace: lo inserto en la página de ayuda (el sitio lo muestra con su vista previa liviana) y en el anuncio (#139).
