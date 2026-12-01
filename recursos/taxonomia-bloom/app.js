const LEVELS = [
  {id:1,name:'Recordar',icon:'fa-clock-rotate-left',color:'var(--lv1)',light:'var(--lv1-l)',lot:true,def:'Recuperar conocimiento relevante de la memoria a largo plazo.',processes:'Reconocer (identificar) · Recordar (recuperar)',verbs:['Citar','Definir','Enlistar','Enumerar','Identificar','Nombrar','Reconocer','Recordar','Seleccionar','Señalar','Subrayar','Reproducir'],hotNote:'Pensamiento de Orden Inferior (POI). Los objetivos de este nivel son necesarios como base, pero insuficientes por sí solos para desarrollar el pensamiento matemático. Deben complementarse con niveles superiores.'},
  {id:2,name:'Comprender',icon:'fa-lightbulb',color:'var(--lv2)',light:'var(--lv2-l)',lot:true,def:'Construir significado a partir de mensajes instruccionales; establecer conexiones entre el conocimiento nuevo y el previo.',processes:'Interpretar · Ejemplificar · Clasificar · Resumir · Inferir · Comparar · Explicar',verbs:['Clasificar','Comparar','Describir','Ejemplificar','Explicar','Expresar','Extrapolar','Ilustrar','Inferir','Interpretar','Parafrasear','Predecir','Relacionar','Resumir','Traducir','Distinguir'],hotNote:'Pensamiento de Orden Inferior (POI). Este nivel exige más que el Recordar, pero el estudiante opera con conocimiento ya enseñado. Cuidado: un objetivo de Comprender que pide "explica cómo lo resolviste" sobre un procedimiento practicado sigue siendo POI.'},
  {id:3,name:'Aplicar',icon:'fa-screwdriver-wrench',color:'var(--lv3)',light:'var(--lv3-l)',lot:false,def:'Llevar a cabo o usar un procedimiento en una situación dada.',processes:'Ejecutar (para tareas familiares) · Implementar (para tareas nuevas)',verbs:['Aplicar','Calcular','Construir','Demostrar','Desarrollar','Ejecutar','Emplear','Operar','Resolver','Trazar','Usar','Utilizar','Implementar','Computar','Manipular'],hotNote:'Zona fronteriza. Ejecutar (situación familiar) = POI. Implementar (situación genuinamente nueva) = POS. La clave es si el estudiante fue enseñado a resolver exactamente ese tipo de situación. Si solo cambian los números pero el procedimiento es idéntico, es POI.'},
  {id:4,name:'Analizar',icon:'fa-magnifying-glass',color:'var(--lv4)',light:'var(--lv4-l)',lot:false,def:'Descomponer el material en sus partes constituyentes y determinar cómo se relacionan entre sí y con la estructura general.',processes:'Diferenciar · Organizar · Atribuir',verbs:['Analizar','Comparar','Deconstruir','Descomponer','Diferenciar','Discriminar','Distinguir','Examinar','Organizar','Relacionar','Separar','Seleccionar','Enfocar','Integrar','Estructurar'],hotNote:'Pensamiento de Orden Superior (POS). Requiere que el estudiante identifique qué elementos son relevantes, cómo se relacionan, o qué intención o sesgo subyace — sin que el procedimiento para hacer ese análisis esté completamente prescrito.'},
  {id:5,name:'Evaluar',icon:'fa-scale-balanced',color:'var(--lv5)',light:'var(--lv5-l)',lot:false,def:'Emitir juicios basados en criterios y estándares de calidad, eficacia, eficiencia o consistencia.',processes:'Verificar (consistencia interna) · Criticar (criterios externos)',verbs:['Argumentar','Comprobar','Contrastar','Criticar','Defender','Evaluar','Juzgar','Justificar','Seleccionar','Valorar','Verificar','Fundamentar','Estimar','Validar','Monitorear'],hotNote:'Pensamiento de Orden Superior (POS). Importante: en la taxonomía, Evaluar NO significa "calcular el valor de una expresión". Significa emitir un juicio fundamentado con criterios explícitos sobre la validez, eficacia o calidad de algo.'},
  {id:6,name:'Crear',icon:'fa-wand-magic-sparkles',color:'var(--lv6)',light:'var(--lv6-l)',lot:false,def:'Reunir elementos para formar un todo coherente y funcional; reorganizar elementos en un nuevo patrón o estructura original.',processes:'Generar (hipótesis) · Planificar (diseño) · Producir (construcción)',verbs:['Componer','Construir','Crear','Diseñar','Elaborar','Formular','Generar','Inventar','Organizar','Planificar','Producir','Proponer','Sintetizar','Desarrollar','Combinar'],hotNote:'Pensamiento de Orden Superior (POS). Es el nivel más exigente. El producto debe ser genuinamente original — no reorganizar pasos ya conocidos. Un objetivo de Crear que en realidad pide seguir un procedimiento prescrito desciende a nivel Aplicar.'}
];

const KNOWLEDGE = [
  {key:'factual',name:'A. Factual',short:'Terminología · Hechos específicos'},
  {key:'conceptual',name:'B. Conceptual',short:'Clasificaciones · Principios · Teorías'},
  {key:'procedural',name:'C. Procedimental',short:'Algoritmos · Técnicas · Criterios'},
  {key:'metacognitive',name:'D. Metacognitivo',short:'Estrategias · Tareas cognitivas · Autoconocimiento'}
];

const CELL_DATA = {
  'factual-1':{verbs:['Citar','Identificar','Listar','Nombrar','Reconocer'],examples:['Identificar los axiomas del sistema de números reales.','Nombrar las propiedades de las operaciones aritméticas.','Listar los criterios de congruencia de triángulos.','Reconocer figuras geométricas básicas (triángulo, círculo, cuadrado) en el entorno del aula.','Enunciar los múltiplos de 10 hasta 100, identificando el patrón numérico.']},
  'factual-2':{verbs:['Clasificar','Ejemplificar','Resumir','Interpretar'],examples:['Clasificar números según sus propiedades (primos, compuestos, perfectos).','Resumir con palabras propias la definición de función.','Ejemplificar el concepto de número irracional con al menos tres casos.','Convertir unidades de longitud de mayor a menor y viceversa (p.ej., metros a centímetros).']},
  'factual-3':{verbs:['Calcular','Ejecutar','Resolver','Operar'],examples:['Calcular el perímetro y área de figuras planas compuestas.','Resolver operaciones combinadas con números racionales.','Ejecutar el algoritmo de la división con números de varios dígitos.','Calcular una longitud que sea el doble de otra dada, expresando el resultado con la unidad de medida apropiada.']},
  'factual-4':{verbs:['Diferenciar','Discriminar','Seleccionar'],examples:['Diferenciar datos relevantes e irrelevantes en problemas verbales.','Identificar el patrón numérico en una sucesión dada.']},
  'factual-5':{verbs:['Detectar','Verificar','Comprobar'],examples:['Detectar errores en una secuencia de operaciones aritméticas.','Verificar la exactitud de un cálculo mediante estimación.']},
  'factual-6':{verbs:['Formular','Generar','Producir'],examples:['Formular tres problemas contextualizados que involucren fracciones.','Generar ejemplos y contraejemplos de números racionales e irracionales.']},
  'conceptual-1':{verbs:['Reconocer','Recordar','Identificar'],examples:['Reconocer la definición formal de límite de una función.','Identificar los postulados de la geometría euclidiana.','Recordar las propiedades de las funciones continuas.']},
  'conceptual-2':{verbs:['Explicar','Comparar','Inferir','Ilustrar','Interpretar'],examples:['Explicar la relación entre una función y su derivada usando representación gráfica.','Comparar los Teoremas Fundamental del Álgebra y del Cálculo.','Inferir la continuidad de una función a partir de su gráfica.','Interpretar el significado geométrico del determinante de una matriz.']},
  'conceptual-3':{verbs:['Aplicar','Usar','Demostrar','Implementar'],examples:['Aplicar el Teorema de Pitágoras en problemas de geometría analítica.','Usar el concepto de proporcionalidad para resolver problemas de semejanza.','Demostrar la irracionalidad de √2 usando el método de contradicción.']},
  'conceptual-4':{verbs:['Organizar','Diferenciar','Atribuir','Examinar'],examples:['Organizar las propiedades de las funciones reales en un mapa conceptual jerárquico.','Diferenciar entre correlación y causalidad en un análisis estadístico.','Examinar las condiciones bajo las que el Teorema del Valor Medio es aplicable.','¿Cuántas raíces reales puede tener un polinomio de cuarto grado? Analizar todos los casos posibles y justificar la respuesta.']},
  'conceptual-5':{verbs:['Juzgar','Criticar','Argumentar','Validar'],examples:['Juzgar la validez de una demostración por inducción matemática.','Argumentar a favor o en contra de distintos métodos de resolución de ecuaciones.','Evaluar la pertinencia de un modelo matemático para representar una situación real.','Comparar dos métodos de multiplicación de un número por un múltiplo de 10, seleccionar el más eficiente y justificar la elección.']},
  'conceptual-6':{verbs:['Diseñar','Construir','Planificar','Generar'],examples:['Diseñar una situación problemática que integre el concepto de función cuadrática.','Construir una prueba alternativa del Teorema de Pitágoras.','Planificar una investigación estadística sobre fenómenos del contexto estudiantil.','Plantear y resolver un problema de optimización en contexto real, generando la función objetivo a partir del análisis del enunciado.']},
  'procedural-1':{verbs:['Recordar','Enunciar','Recuperar'],examples:['Recordar el procedimiento paso a paso para completar el cuadrado.','Enunciar el algoritmo de la división de polinomios.']},
  'procedural-2':{verbs:['Explicar','Predecir','Ilustrar'],examples:['Explicar cuándo usar la regla de la cadena versus la del producto.','Ilustrar el Algoritmo de Euclides con un ejemplo numérico concreto.','Predecir el tipo de raíces de una ecuación cuadrática según su discriminante.']},
  'procedural-3':{verbs:['Ejecutar','Calcular','Resolver','Trazar','Demostrar'],examples:['Resolver ecuaciones cuadráticas usando al menos tres métodos distintos.','Ejecutar el método de Gauss-Jordan para resolver un sistema 3×3.','Trazar la gráfica de una función racional identificando asíntotas e interceptos.','Calcular la derivada de funciones compuestas usando la regla de la cadena.','Calcular la derivada de una función definida implícitamente, aplicando derivación logarítmica cuando corresponda.']},
  'procedural-4':{verbs:['Descomponer','Diferenciar','Organizar'],examples:['Descomponer el proceso de una demostración por contradicción en sus fases lógicas.','Diferenciar cuándo es más eficiente usar integración por partes o sustitución trigonométrica.']},
  'procedural-5':{verbs:['Seleccionar','Verificar','Juzgar'],examples:['Seleccionar el método de resolución más eficiente para un tipo dado de ecuación diferencial.','Verificar la consistencia interna de una demostración matemática paso a paso.','En un problema de razones relacionadas, seleccionar las fórmulas pertinentes y distinguir entre los valores dados que son constantes y los que son valores instantáneos.']},
  'procedural-6':{verbs:['Generar','Diseñar','Producir','Planificar'],examples:['Generar un procedimiento original para resolver un tipo específico de inecuación con valor absoluto.','Diseñar una estrategia de resolución para problemas de optimización en contextos reales.','Producir una rutina algorítmica para calcular el MCD de n números naturales.']},
  'metacognitive-1':{verbs:['Identificar','Reconocer'],examples:['Identificar qué estrategias de estudio emplea para aprender un tema matemático nuevo.','Reconocer las condiciones en que comete errores con mayor frecuencia.']},
  'metacognitive-2':{verbs:['Predecir','Explicar','Reflexionar'],examples:['Predecir qué partes de un tema le resultarán más difíciles y fundamentar por qué.','Explicar qué estrategias usa al enfrentarse a un problema matemático que no ha visto antes.']},
  'metacognitive-3':{verbs:['Usar','Implementar','Adaptar'],examples:['Usar técnicas de automonitoreo mientras resuelve un problema de geometría.','Adaptar el ritmo y estrategia de estudio según el nivel de dificultad percibida.']},
  'metacognitive-4':{verbs:['Examinar','Analizar','Reflexionar'],examples:['Examinar sus propios errores recurrentes en cálculo diferencial y clasificarlos por tipo.','Analizar la eficacia de las distintas estrategias de resolución que ha usado durante el semestre.']},
  'metacognitive-5':{verbs:['Autoevaluar','Juzgar','Valorar'],examples:['Autoevaluar el nivel de comprensión conceptual alcanzado al finalizar una unidad temática.','Juzgar la efectividad de su propio proceso de resolución de un problema complejo.']},
  'metacognitive-6':{verbs:['Planificar','Diseñar','Generar'],examples:['Diseñar un plan de estudio personalizado que integre sus fortalezas y debilidades identificadas.','Generar un portafolio reflexivo sobre el propio proceso de aprendizaje matemático a lo largo del curso.']}
};

const BANK_DATA = {
  1:[
    {tag:'Factual',obj:'Identificar y nombrar las propiedades conmutativa, asociativa y distributiva de las operaciones en los números reales.'},
    {tag:'Conceptual',obj:'Reconocer la definición formal de función y distinguirla de una relación que no lo es mediante ejemplos gráficos.'},
    {tag:'Procedimental',obj:'Recordar los pasos del algoritmo de la división euclidiana de enteros.'},
    {tag:'Metacognitivo',obj:'Identificar cuáles tipos de problemas matemáticos le generan mayor dificultad y por qué.'}
  ],
  2:[
    {tag:'Factual',obj:'Clasificar un conjunto dado de números según sus propiedades (primos, compuestos, racionales, irracionales).'},
    {tag:'Conceptual',obj:'Explicar la relación entre una función y su derivada usando representación gráfica y lenguaje propio.'},
    {tag:'Conceptual',obj:'Interpretar el significado geométrico del determinante de una matriz 2×2 en términos de área.'},
    {tag:'Procedimental',obj:'Predecir el tipo de raíces de una ecuación cuadrática a partir del valor de su discriminante, sin resolver la ecuación.'},
    {tag:'Metacognitivo',obj:'Explicar cuáles estrategias de lectura aplica al enfrentarse a un enunciado matemático complejo.'}
  ],
  3:[
    {tag:'Factual',obj:'Calcular el área y perímetro de figuras compuestas formadas por combinación de polígonos regulares.'},
    {tag:'Factual (primaria)',obj:'Calcular una longitud el doble de grande que otra dada y estimar visualmente la masa de objetos del entorno del aula.'},
    {tag:'Conceptual',obj:'Aplicar el Teorema de Pitágoras para resolver problemas en el plano cartesiano.'},
    {tag:'Procedimental',obj:'Resolver sistemas de ecuaciones lineales 3×3 usando el método de Gauss-Jordan.'},
    {tag:'Procedimental (universidad)',obj:'Calcular la derivada de una función implícitamente definida, aplicando regla de la cadena y diferenciación logarítmica según corresponda.'},
    {tag:'Metacognitivo',obj:'Usar técnicas de automonitoreo para verificar la coherencia de sus pasos mientras resuelve un problema de optimización.'}
  ],
  4:[
    {tag:'Factual',obj:'Diferenciar los datos relevantes de los irrelevantes en problemas verbales de estadística descriptiva.'},
    {tag:'Conceptual',obj:'Organizar jerárquicamente las propiedades de las familias de funciones reales (lineales, cuadráticas, exponenciales, logarítmicas).'},
    {tag:'Conceptual (universidad)',obj:'¿Cuántas raíces reales puede tener un polinomio de cuarto grado? Determinar y justificar todos los casos posibles mediante argumentos algebraicos y gráficos.'},
    {tag:'Procedimental',obj:'Diferenciar cuándo es más eficiente utilizar integración por partes o sustitución trigonométrica para resolver una integral.'},
    {tag:'Metacognitivo',obj:'Examinar y clasificar los errores recurrentes cometidos en las pruebas de álgebra del semestre, identificando sus causas.'}
  ],
  5:[
    {tag:'Factual',obj:'Verificar la exactitud de un cálculo aritmético complejo mediante estrategias de estimación y razonamiento inverso.'},
    {tag:'Conceptual',obj:'Juzgar la validez lógica de una demostración por inducción matemática, señalando explícitamente cualquier falla en el razonamiento.'},
    {tag:'Conceptual (primaria)',obj:'Comparar dos métodos distintos para multiplicar múltiplos de 10 por un número de un dígito, seleccionar el más eficiente y argumentar la elección.'},
    {tag:'Procedimental (universidad)',obj:'En un problema de razones relacionadas, seleccionar con justificación cuáles fórmulas geométricas son pertinentes y determinar cuáles valores dados son constantes y cuáles son valores instantáneos.'},
    {tag:'Metacognitivo',obj:'Autoevaluar el nivel de comprensión conceptual alcanzado en geometría analítica usando una rúbrica de indicadores propios.'}
  ],
  6:[
    {tag:'Factual (primaria)',obj:'Escribir un problema en palabras a partir de una imagen dada y resolverlo de dos maneras distintas; construir una figura geométrica combinando ángulos dados.'},
    {tag:'Factual',obj:'Formular un conjunto de tres problemas contextualizados que involucren fracciones y sean apropiados para estudiantes de sétimo grado.'},
    {tag:'Conceptual (universidad)',obj:'Plantear y resolver un problema de optimización en contexto real: dada una situación en lenguaje natural, generar la función objetivo, establecer restricciones y determinar el valor óptimo mediante cálculo diferencial.'},
    {tag:'Conceptual',obj:'Construir una demostración alternativa del Teorema de Pitágoras usando un enfoque geométrico diferente al estudiado en clase.'},
    {tag:'Procedimental',obj:'Generar un algoritmo propio para determinar si un número de hasta ocho dígitos es primo, justificando su eficiencia.'},
    {tag:'Metacognitivo',obj:'Diseñar un plan de estudio personalizado para el semestre, sustentado en el diagnóstico de sus fortalezas y debilidades matemáticas identificadas.'}
  ]
};

const BUILDER_DATA = {
  'factual-1':{template:'Identificar / Nombrar / Listar [terminología o hechos específicos] en el contexto de [tema matemático].',examples:['Identificar los axiomas del sistema de números reales.','Nombrar las propiedades de las operaciones aritméticas.','Listar los criterios de congruencia de triángulos.'],tip:'Los objetivos factuales de nivel Recordar validan que el estudiante tiene el vocabulario básico del dominio. Son necesarios pero insuficientes por sí solos.'},
  'factual-2':{template:'Clasificar / Resumir / Ejemplificar [datos o terminología] a partir de [situación o contexto].',examples:['Clasificar números según sus propiedades (primos, compuestos, perfectos).','Ejemplificar el concepto de número irracional con tres casos de la geometría.'],tip:''},
  'factual-3':{template:'Calcular / Ejecutar / Resolver [operación o procedimiento rutinario] con [tipo de números o figuras].',examples:['Calcular el área de figuras compuestas usando fórmulas conocidas.','Resolver operaciones combinadas con números racionales.'],tip:''},
  'factual-4':{template:'Diferenciar / Seleccionar [datos relevantes de irrelevantes] en [tipo de problema matemático].',examples:['Diferenciar datos útiles de datos distractores en problemas verbales de estadística.'],tip:''},
  'factual-5':{template:'Detectar / Verificar [errores o inconsistencias] en [cálculo o secuencia de operaciones].',examples:['Detectar errores en una secuencia de operaciones con números enteros.','Verificar la exactitud de un cálculo usando estimación.'],tip:''},
  'factual-6':{template:'Formular / Generar [nuevos problemas o ejemplos] que involucren [concepto o propiedad matemática].',examples:['Formular tres problemas contextualizados que usen fracciones.','Generar ejemplos y contraejemplos de números irracionales.'],tip:''},
  'conceptual-1':{template:'Reconocer / Identificar [definición, principio o teoría] del dominio de [área matemática].',examples:['Reconocer la definición formal de límite de una función.','Identificar los postulados de la geometría euclidiana.'],tip:''},
  'conceptual-2':{template:'Explicar / Comparar / Inferir [relación conceptual] entre [concepto A] y [concepto B] usando [representación o lenguaje].',examples:['Explicar la relación entre una función y su derivada usando representación gráfica.','Comparar los Teoremas Fundamentales del Álgebra y del Cálculo.'],tip:'Este nivel es muy relevante en matemáticas. Promover explicaciones en lenguaje propio revela comprensión real versus memorización.'},
  'conceptual-3':{template:'Aplicar / Usar / Demostrar [teorema, principio o concepto] para resolver [tipo de problema o situación].',examples:['Aplicar el Teorema de Pitágoras en problemas de geometría analítica.','Demostrar la irracionalidad de √2 por contradicción.'],tip:''},
  'conceptual-4':{template:'Organizar / Examinar / Diferenciar [estructura conceptual] del dominio de [área matemática] a través de [representación o análisis].',examples:['Organizar jerárquicamente las propiedades de las funciones reales.','Examinar las condiciones del Teorema del Valor Medio.'],tip:''},
  'conceptual-5':{template:'Juzgar / Argumentar / Evaluar [validez, pertinencia o eficacia] de [demostración, modelo o método] en función de [criterios explícitos].',examples:['Juzgar la validez lógica de una demostración por inducción matemática.','Argumentar a favor del método más eficiente para resolver ecuaciones diferenciales.'],tip:'Incluir siempre criterios explícitos de juicio para que el objetivo sea evaluable.'},
  'conceptual-6':{template:'Diseñar / Construir / Planificar [producto o demostración original] que integre [conceptos matemáticos] en [contexto o propósito].',examples:['Diseñar una situación problema que integre función cuadrática y optimización.','Construir una prueba alternativa del Teorema de Pitágoras.'],tip:'Este es el nivel más exigente. El producto debe ser genuinamente original, no una reorganización de un procedimiento ya conocido.'},
  'procedural-1':{template:'Recordar / Enunciar [algoritmo, técnica o procedimiento] paso a paso.',examples:['Recordar el procedimiento para completar el cuadrado.','Enunciar el algoritmo de la división euclidiana de enteros.'],tip:''},
  'procedural-2':{template:'Explicar / Predecir [cuándo y por qué usar] [procedimiento o técnica] en [tipo de situación matemática].',examples:['Explicar cuándo usar la regla de la cadena versus la regla del producto.','Predecir el tipo de raíces según el discriminante.'],tip:''},
  'procedural-3':{template:'Ejecutar / Resolver / Trazar / Calcular [tarea procedimental] usando [método o algoritmo específico].',examples:['Resolver sistemas de ecuaciones 3×3 usando el método de Gauss-Jordan.','Trazar la gráfica de una función racional identificando asíntotas e interceptos.'],tip:'El nivel Aplicar-Procedimental es el núcleo de la mayoría de clases de matemática. Asegúrate de complementarlo con niveles superiores.'},
  'procedural-4':{template:'Descomponer / Diferenciar [proceso o algoritmo] en sus fases lógicas e identificar [criterios o condiciones de uso].',examples:['Descomponer el proceso de demostración por contradicción en sus fases lógicas.','Diferenciar cuándo usar integración por partes o sustitución trigonométrica.'],tip:''},
  'procedural-5':{template:'Seleccionar / Verificar / Juzgar [método o procedimiento] como el más [eficiente, válido o apropiado] para [tipo de problema], justificando con [criterios].',examples:['Seleccionar el método más eficiente para resolver un tipo dado de ecuación diferencial.','Verificar la consistencia interna de una demostración paso a paso.'],tip:''},
  'procedural-6':{template:'Generar / Diseñar / Producir [procedimiento, algoritmo o estrategia original] para resolver [tipo de problema matemático no trabajado antes].',examples:['Generar un procedimiento original para resolver inecuaciones con valor absoluto.','Diseñar una estrategia de resolución para problemas de optimización en contextos reales.'],tip:''},
  'metacognitive-1':{template:'Identificar / Reconocer [estrategias propias, fortalezas o debilidades] en relación con [aprendizaje de área matemática].',examples:['Identificar las estrategias de estudio que le resultan más efectivas en matemática.','Reconocer los tipos de errores que comete con más frecuencia en álgebra.'],tip:'El conocimiento metacognitivo es nuevo en la taxonomía revisada. Es fundamental para formar estudiantes autónomos y autorregulados.'},
  'metacognitive-2':{template:'Predecir / Explicar [qué dificultades o estrategias propias] aparecerán / utilizará al abordar [tarea o tema matemático].',examples:['Predecir qué partes de un tema le resultarán más difíciles y fundamentar por qué.','Explicar qué estrategias usa al enfrentarse a un problema matemático desconocido.'],tip:''},
  'metacognitive-3':{template:'Usar / Implementar / Adaptar [estrategia metacognitiva] durante [proceso de resolución o aprendizaje matemático].',examples:['Usar técnicas de automonitoreo mientras resuelve un problema de geometría.','Adaptar el ritmo de estudio según el nivel de dificultad percibida en el tema.'],tip:''},
  'metacognitive-4':{template:'Examinar / Analizar [el propio proceso cognitivo] durante [tarea matemática] para identificar [patrones, errores o estrategias].',examples:['Examinar y clasificar los errores recurrentes cometidos en las pruebas de álgebra.','Analizar la eficacia de las estrategias de resolución utilizadas durante el semestre.'],tip:''},
  'metacognitive-5':{template:'Autoevaluar / Valorar [el propio nivel de comprensión o desempeño] en [área matemática] usando [criterios o rúbrica explícita].',examples:['Autoevaluar el nivel de comprensión conceptual alcanzado en geometría analítica.','Juzgar la efectividad del propio proceso de resolución de un problema complejo.'],tip:''},
  'metacognitive-6':{template:'Diseñar / Planificar / Generar [plan de aprendizaje o portafolio reflexivo] sustentado en el diagnóstico de [fortalezas y debilidades propias] en matemática.',examples:['Diseñar un plan de estudio personalizado basado en el diagnóstico de fortalezas y debilidades.','Generar un portafolio reflexivo sobre el propio proceso de aprendizaje matemático.'],tip:''}
};

function buildTable(){
  const tbody=document.querySelector('#taxTable tbody');
  KNOWLEDGE.forEach(k=>{
    const tr=document.createElement('tr');
    let html=`<th class="row-th">${k.name}<br><span style="font-size:.72rem;font-weight:400;color:var(--bloom-ink-m)">${k.short}</span></th>`;
    LEVELS.forEach(l=>{
      const key=`${k.key}-${l.id}`;
      const d=CELL_DATA[key]||{verbs:[],examples:[]};
      const v=d.verbs.slice(0,2).join(' · ')||'—';
      const ex=d.examples[0]||'';
      const shortEx=ex.length>60?ex.slice(0,57)+'…':ex;
      html+=`<td class="tax-cell c${l.id}" onclick='showModal("${k.name}","${l.name}","${key}")'>
        <span class="cell-verb">${v}</span>
        <span class="cell-ex">${shortEx}</span>
      </td>`;
    });
    tr.innerHTML=html;
    tbody.appendChild(tr);
  });
}

function showModal(knName,lvName,key){
  const d=CELL_DATA[key]||{verbs:[],examples:[]};
  const lv=LEVELS.find(l=>l.name===lvName);
  document.getElementById('modalTitle').textContent=`${knName} × ${lvName}`;
  document.getElementById('modalSub').textContent=lv?lv.def:'';
  const vc=document.getElementById('modalVerbs');
  vc.innerHTML=d.verbs.map(v=>`<span class="chip" style="background:${lv.light};color:${lv.color}">${v}</span>`).join('');
  const ec=document.getElementById('modalExamples');
  ec.innerHTML=d.examples.map(e=>`<div style="font-size:.88rem;padding:.5rem .75rem;border-radius:var(--r);margin-bottom:.35rem;background:${lv.light};border-left:3px solid ${lv.color};color:var(--bloom-ink-l);line-height:1.5">${e}</div>`).join('');
  document.getElementById('modalOverlay').classList.add('open');
}

function closeModal(){
  document.getElementById('modalOverlay').classList.remove('open');
}

function buildLevels(){
  const grid=document.getElementById('levelsGrid');
  LEVELS.forEach(l=>{
    const card=document.createElement('div');
    card.className='level-card';
    card.style.borderColor=l.color+'40';
    const chipColor=l.light;
    const chipText=l.color;
    const badgeHtml = l.lot===true
      ? `<span class="lot-badge">POI</span>`
      : l.id===3
        ? `<span class="border-badge">Fronterizo</span>`
        : `<span class="hot-badge">POS</span>`;
    const noteHtml=l.hotNote?`<div style="margin-top:.75rem;font-size:.8rem;padding:.6rem .8rem;border-radius:var(--r);background:${l.lot===true?'var(--lot-l)':l.id===3?'var(--bloom-gold-l)':'var(--hot-l)'};border-left:3px solid ${l.lot===true?'var(--lot)':l.id===3?'var(--bloom-gold)':'var(--hot)'};color:var(--bloom-ink-l);line-height:1.55">${l.hotNote}</div>`:'';
    const examplesPerType=['factual','conceptual','procedural','metacognitive'].map(k=>{
      const d=CELL_DATA[`${k}-${l.id}`]||{examples:[]};
      const kName=KNOWLEDGE.find(kn=>kn.key===k).name;
      const ex=d.examples[0]||'';
      return ex?`<div class="level-example" style="background:${l.light};border-left-color:${l.color};color:var(--bloom-ink-l)"><span style="font-size:.72rem;font-weight:500;color:${l.color}">${kName}:</span><br>${ex}</div>`:'';
    }).filter(Boolean).join('');
    card.innerHTML=`
      <div class="level-card-header" onclick="toggleLevel(this)" style="background:${l.light}">
        <h3 style="color:${l.color}">
          <span class="level-num" style="background:${l.color}"><i class="fa-solid ${l.icon}"></i></span>
          ${l.name}${badgeHtml}
        </h3>
        <span class="toggle-icon"><i class="fa-solid fa-chevron-down"></i></span>
      </div>
      <div class="level-card-body">
        <p class="level-desc" style="margin-top:.75rem">${l.def}</p>
        ${noteHtml}
        <p style="font-size:.78rem;color:var(--bloom-ink-m);margin-top:.6rem;margin-bottom:.5rem"><strong>Procesos cognitivos:</strong> ${l.processes}</p>
        <div class="verb-chips">${l.verbs.slice(0,10).map(v=>`<span class="chip" style="background:${chipColor};color:${chipText}">${v}</span>`).join('')}</div>
        <div class="level-examples"><h4>Ejemplos por tipo de conocimiento</h4>${examplesPerType}</div>
      </div>`;
    grid.appendChild(card);
  });
}

function toggleLevel(header){
  const body=header.nextElementSibling;
  const icon=header.querySelector('.toggle-icon');
  const isOpen=body.classList.contains('open');
  body.classList.toggle('open',!isOpen);
  icon.style.transform=isOpen?'':'rotate(180deg)';
}

function generateObjective(){
  const k=document.getElementById('selKnowledge').value;
  const l=document.getElementById('selLevel').value;
  const out=document.getElementById('builderOutput');
  const alertEl=document.getElementById('builderLevelAlert');
  if(!k||!l){
    out.innerHTML='<p style="color:var(--bloom-ink-m);font-size:.9rem">Por favor selecciona ambas opciones para recibir orientaciones.</p>';
    alertEl.style.display='none';
    return;
  }
  const lv=LEVELS.find(x=>x.id==l);
  if(lv.lot===true){
    alertEl.className='builder-alert lot-warn';
    alertEl.style.display='block';
    alertEl.innerHTML=`<strong>POI — Pensamiento de Orden Inferior.</strong> Este objetivo opera con conocimiento o procedimientos que el estudiante ya ha aprendido. Es una base importante, pero recuerda complementar la unidad con objetivos de niveles 4, 5 o 6 para promover el pensamiento de orden superior.`;
  } else if(lv.id===3){
    alertEl.className='builder-alert';
    alertEl.style.display='block';
    alertEl.style.background='var(--bloom-gold-l)';
    alertEl.style.borderLeft='3px solid var(--bloom-gold)';
    alertEl.style.color='var(--bloom-ink-l)';
    alertEl.innerHTML=`<strong style="color:var(--bloom-gold)">Zona fronteriza (POI o POS según contexto).</strong> Si el estudiante aplica un procedimiento ya practicado en una situación familiar → POI. Si el contexto o la situación es genuinamente nuevo para el estudiante → POS. Asegúrate de que tu objetivo especifique claramente si la tarea es nueva o conocida.`;
  } else {
    alertEl.className='builder-alert hot-note';
    alertEl.style.display='block';
    alertEl.style.background='';alertEl.style.borderLeft='';alertEl.style.color='';
    alertEl.innerHTML=`<strong>POS — Pensamiento de Orden Superior.</strong> Excelente. Este nivel exige que el estudiante razone, juzgue o produzca algo genuinamente original en una situación que no fue resuelta paso a paso durante la instrucción.`;
  }
  const key=`${k}-${l}`;
  const d=BUILDER_DATA[key];
  const kn=KNOWLEDGE.find(x=>x.key===k);
  if(!d){out.innerHTML='<p style="color:var(--bloom-ink-m)">Sin datos para esta combinación.</p>';return;}
  const chips=d.verbs||(CELL_DATA[key]||{verbs:[]}).verbs;
  const verbs=(chips||[]).map(v=>`<span class="chip" style="background:${lv.light};color:${lv.color}">${v}</span>`).join('')||'';
  const examples=(d.examples||[]).map(e=>`<div class="output-example">${e}</div>`).join('');
  const tipHtml=d.tip?`<p style="font-size:.82rem;background:var(--bloom-gold-l);border-left:3px solid var(--bloom-gold);padding:.6rem .75rem;border-radius:var(--r);color:var(--bloom-ink-l);margin-top:.75rem"><strong>Nota pedagógica:</strong> ${d.tip}</p>`:'';
  out.innerHTML=`
    <div class="output-label">Celda: ${kn.name} × ${lv.name}</div>
    <div class="output-verbs">${verbs}</div>
    <div class="output-template">${d.template}</div>
    <div class="output-examples"><h4>Ejemplos de objetivos correctamente redactados</h4>${examples}</div>
    ${tipHtml}`;
}

function buildBank(){
  const tabsEl=document.getElementById('bankTabs');
  const contentEl=document.getElementById('bankContent');
  LEVELS.forEach(l=>{
    const tab=document.createElement('button');
    tab.className='bank-tab'+(l.id===1?' active':'');
    tab.dataset.level=l.id;
    tab.innerHTML=`<i class="fa-solid ${l.icon}" style="margin-right:.3rem"></i>${l.name}`;
    tab.onclick=()=>{
      document.querySelectorAll('.bank-tab').forEach(t=>t.classList.remove('active'));
      document.querySelectorAll('.bank-content').forEach(c=>c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`bank-${l.id}`).classList.add('active');
    };
    tabsEl.appendChild(tab);
    const section=document.createElement('div');
    section.className='bank-content'+(l.id===1?' active':'');
    section.id=`bank-${l.id}`;
    const objs=BANK_DATA[l.id]||[];
    section.innerHTML=objs.map(o=>`<div class="obj-card">
      <span class="obj-tag" style="background:${l.light};color:${l.color}">${o.tag}</span>
      <p>${o.obj}</p>
    </div>`).join('');
    contentEl.appendChild(section);
  });
}

buildTable();
buildLevels();
buildBank();
