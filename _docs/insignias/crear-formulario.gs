/**
 * Crea el formulario «Contribuir a ASOESEM» (issue #74, _docs/insignias.md)
 * con Google Apps Script, en la cuenta de quien lo ejecuta, con su hoja de
 * respuestas. Al terminar, escribe en el registro de ejecución:
 *   - la dirección para editar el formulario;
 *   - la dirección pública;
 *   - el vínculo previamente completado (con PAGINA y FRAGMENTO), que es lo
 *     que necesita _data/contribuir.yml.
 *
 * Uso: en https://script.google.com, «Nuevo proyecto», pegar este archivo en
 * lugar del código de ejemplo, elegir la función crearFormulario y tocar
 * «Ejecutar». La primera vez Google pide autorizar el acceso a Formularios y a
 * Hojas de cálculo (es tu propio script). Ejecutarlo dos veces crea dos
 * formularios: borra el que sobre.
 */
function crearFormulario() {
  var TITULO = 'Contribuir a ASOESEM';
  var form = FormApp.create(TITULO);
  form.setDescription(
    'Gracias por ayudarnos a que el contenido de ASOESEM sea correcto. Toma menos de 3 minutos. ' +
    'Revisamos los aportes cada dos semanas. Si dejas tu correo, te respondemos, y los aportes ' +
    'aprobados suman para tus insignias: https://asoesem.org/insignias/. Tu correo nunca se publica.');
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(true);
  form.setProgressBar(true);
  form.setConfirmationMessage(
    '¡Gracias por tu aporte! Revisamos las contribuciones cada dos semanas. Si dejaste tu correo, ' +
    'te escribiremos para contarte si se aprobó y en qué nivel. Las reglas y las insignias están en ' +
    'https://asoesem.org/insignias/');

  // Sección 1: Tu aporte.
  var pagina = form.addTextItem()
    .setTitle('Página')
    .setHelpText('La dirección de la página. Si llegaste desde el botón del sitio, ya está completada.')
    .setRequired(true);
  var fragmento = form.addParagraphTextItem()
    .setTitle('Fragmento o fórmula')
    .setHelpText('El texto o la fórmula a la que te refieres. Se completa sola si la seleccionaste antes de tocar el botón o si llegaste desde una fórmula.');
  form.addMultipleChoiceItem()
    .setTitle('Tipo de aporte')
    .setChoiceValues([
      'Error de redacción, formato o enlace roto',
      'Error matemático o técnico',
      'Revisión completa de una página',
      'Sugerencia didáctica (un ejemplo, ejercicios, una explicación)',
      'Propuesta de artículo o recurso interactivo'
    ])
    .setRequired(true);
  form.addParagraphTextItem()
    .setTitle('Describe el error o tu propuesta')
    .setHelpText('Indica la sección exacta y qué está mal, o qué propones.')
    .setRequired(true);
  form.addParagraphTextItem()
    .setTitle('¿Por qué? ¿Cómo se corrige?')
    .setHelpText('Por qué está mal y cómo corregirlo. Si revisaste una página completa, indica qué pasos verificaste o qué casos probaste. Si usaste inteligencia artificial como apoyo, dilo aquí.');

  // Sección 2: Crédito (la respuesta decide si se piden los datos).
  form.addPageBreakItem().setTitle('Crédito');
  var credito = form.addMultipleChoiceItem()
    .setTitle('¿Quieres que tu nombre aparezca en los créditos?')
    .setRequired(true);

  // Sección 3: Tus datos.
  var datos = form.addPageBreakItem().setTitle('Tus datos');
  credito.setChoices([
    credito.createChoice('Sí, quiero el crédito', datos),
    credito.createChoice('No, solo quiero avisar', FormApp.PageNavigationType.SUBMIT)
  ]);
  form.addTextItem()
    .setTitle('Nombre para los créditos')
    .setHelpText('Tal como quieres que aparezca en el sitio y en tus insignias.')
    .setRequired(true);
  form.addTextItem()
    .setTitle('Correo electrónico')
    .setHelpText('Para responderte y para tus insignias. Nunca se publica.')
    .setValidation(FormApp.createTextValidation()
      .setHelpText('Escribe una dirección de correo válida.')
      .requireTextIsEmail()
      .build())
    .setRequired(true);
  form.addTextItem()
    .setTitle('Correo institucional de la UNED')
    .setHelpText('Solo si eres estudiante de la UNED.')
    .setValidation(FormApp.createTextValidation()
      .setHelpText('Escribe tu correo de la UNED, que termina en @uned.cr.')
      .requireTextMatchesPattern('.+@uned\\.cr$')
      .build());
  form.addTextItem()
    .setTitle('ORCID o LinkedIn')
    .setHelpText('La dirección de tu perfil, para enlazarlo desde tu perfil en ASOESEM.');
  form.addCheckboxItem()
    .setTitle('Autorización')
    .setChoiceValues(['Autorizo que mi nombre aparezca en los créditos de las páginas a las que contribuya y en mi perfil público de ASOESEM. Puedo retirar esta autorización con el formulario de contacto de asoesem.org.'])
    .setRequired(true);

  // La hoja de respuestas.
  var hoja = SpreadsheetApp.create(TITULO + ' (respuestas)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, hoja.getId());

  // Desde 2025, Google Forms distingue los formularios publicados; si esta
  // versión de Apps Script lo permite, se publica para recibir respuestas.
  if (typeof form.setPublished === 'function') form.setPublished(true);

  // El vínculo previamente completado, para _data/contribuir.yml.
  var prellenado = form.createResponse()
    .withItemResponse(pagina.createResponse('PAGINA'))
    .withItemResponse(fragmento.createResponse('FRAGMENTO'))
    .toPrefilledUrl();

  Logger.log('Editar: ' + form.getEditUrl());
  Logger.log('Público: ' + form.getPublishedUrl());
  Logger.log('Hoja de respuestas: ' + hoja.getUrl());
  Logger.log('Vínculo previamente completado: ' + prellenado);
}
