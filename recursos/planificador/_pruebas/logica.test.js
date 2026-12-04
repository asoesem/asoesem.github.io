// Pruebas de js/logica.js con los datos reales del Planificador.
// Correr desde la raíz del repositorio: node --test recursos/planificador/_pruebas/
// (Jekyll no publica esta carpeta porque empieza con «_».)
const { test } = require('node:test');
const assert = require('node:assert/strict');

const L = require('../js/logica.js');
const DB = require('../curriculumdb.json');
const P = L.crear(DB);
const aprobados = (...codigos) => new Set(codigos);
const codigos = cursos => cursos.map(c => c.code);
// Todos los cursos obligatorios de unos bloques de un plan.
const deBloques = (planId, ...ids) => P.plan(planId).blocks
    .filter(b => ids.includes(b.id))
    .flatMap(b => b.courses.map(c => c.courseCode));

test('textoDisponibilidad y seOfreceEn', () => {
    assert.equal(L.textoDisponibilidad({ quarters: [1, 3] }), '1C, 3C');
    assert.equal(L.textoDisponibilidad({ semesters: [1, 2] }), '1S, 2S');
    assert.equal(L.textoDisponibilidad({ quarters: [2], semesters: [1] }), '2C | 1S');
    assert.ok(L.seOfreceEn({ quarters: [1, 3] }, 'q3'));
    assert.ok(!L.seOfreceEn({ quarters: [1, 3] }, 'q2'));
    assert.ok(!L.seOfreceEn({ quarters: [1, 3] }, 's1'));
    assert.ok(L.seOfreceEn({ semesters: [2] }, 's2'));
    assert.ok(L.seOfreceEn({ quarters: [2] }, 'all'));
    assert.ok(!L.seOfreceEn({ quarters: [2] }, 'otro'));
});

test('urlOrientaciones busca la oferta más reciente', () => {
    const url = (codigo, disp, fecha) => L.urlOrientaciones(codigo, disp, new Date(fecha));
    const base = 'https://orientacionesacademicas.uned.ac.cr/documentos/';
    // Julio: II cuatrimestre (periodo 4) si se ofrece en él.
    assert.equal(url('00709', { quarters: [2] }, '2026-07-15'), `${base}2026400709.pdf`);
    // Julio, solo en el I cuatrimestre: el de este año (periodo 3).
    assert.equal(url('00709', { quarters: [1] }, '2026-07-15'), `${base}2026300709.pdf`);
    // Marzo, solo en el III cuatrimestre: el del año anterior (periodo 5).
    assert.equal(url('00709', { quarters: [3] }, '2026-03-10'), `${base}2025500709.pdf`);
    // Enero sigue siendo el III cuatrimestre del año anterior.
    assert.equal(url('00709', { quarters: [3] }, '2027-01-20'), `${base}2026500709.pdf`);
    // Semestres: periodos 1 y 2.
    assert.equal(url('03446', { semesters: [1, 2] }, '2026-12-04'), `${base}2026203446.pdf`);
});

test('un curso sin prerrequisitos está disponible desde el inicio', () => {
    const r = P.prerrequisitos('00709', 'B2', aprobados());
    assert.equal(r.met, true);
    assert.deepEqual(r.details, [{ text: 'Ninguno', met: true }]);
    assert.equal(P.estadoCurso('00709', 'B2', aprobados()), 'available');
    assert.equal(P.estadoCurso('00709', 'B2', aprobados('00709')), 'approved');
});

test('un curso con prerrequisitos por cursos se desbloquea al aprobarlos', () => {
    // 03421 pide 03463 en el Plan Nuevo 2025.
    const antes = P.prerrequisitos('03421', 'B2', aprobados());
    assert.equal(antes.met, false);
    assert.deepEqual(antes.details.map(d => d.met), [false]);
    assert.match(antes.details[0].text, /\(03463\)$/);
    assert.equal(P.estadoCurso('03421', 'B2', aprobados()), 'locked');
    assert.equal(P.estadoCurso('03421', 'B2', aprobados('03463')), 'available');
    assert.ok(codigos(P.desbloquea('03463', 'B2')).includes('03421'));
});

test('un curso con prerrequisitos por bloques pide todos sus cursos', () => {
    // 03461 (Licenciatura) pide los bloques L y M.
    const todos = deBloques('L1', 'L', 'M');
    const casi = new Set(todos.slice(1));
    assert.equal(P.estadoCurso('03461', 'L1', casi), 'locked');
    const r = P.prerrequisitos('03461', 'L1', new Set(todos));
    assert.equal(r.met, true);
    assert.deepEqual(r.details, [{ text: 'Todos los cursos de los bloques: L, M', met: true }]);
});

test('electivaCumplida solo cuenta cursos de la electiva con su categoría', () => {
    assert.equal(P.electivaCumplida('B2', 'O', 'Historia', aprobados()), false);
    assert.equal(P.electivaCumplida('B2', 'O', 'Historia', aprobados('00069')), true);
    // Otro curso de Humanidades que no es de la electiva no la cumple.
    assert.equal(P.electivaCumplida('B2', 'O', 'Historia', aprobados('00060')), false);
    // La categoría corregida en #143: antes nunca se cumplía.
    assert.equal(P.electivaCumplida('B2', 'O', 'Autorregulación y Aprendizaje', aprobados('05442')), true);
    assert.deepEqual(P.electivaDelCurso('00069', 'B2'), { blockId: 'O', electiveName: 'Historia', isElective: true });
    assert.deepEqual(P.electivaDelCurso('00709', 'B2'), { isElective: false });
});

test('cursosDisponibles: prerrequisitos, electivas cumplidas y periodo', () => {
    const inicio = codigos(P.cursosDisponibles('B2', aprobados()));
    assert.ok(inicio.includes('00709'));
    assert.ok(inicio.includes('00069'));
    assert.ok(!inicio.includes('03421'));
    // Con Historia cumplida, sus otros cursos ya no se sugieren.
    const conHistoria = codigos(P.cursosDisponibles('B2', aprobados('00069')));
    assert.ok(!conHistoria.includes('00023'));
    assert.ok(!conHistoria.includes('00069'));
    // El filtro de periodo deja solo lo que se ofrece entonces.
    for (const periodo of ['q1', 'q2', 'q3']) {
        P.cursosDisponibles('B2', aprobados(), periodo)
            .forEach(c => assert.ok(L.seOfreceEn(c.availability, periodo), `${c.code} en ${periodo}`));
    }
    assert.deepEqual(P.cursosDisponibles('B2', aprobados(), 'all'), P.cursosDisponibles('B2', aprobados()));
});

test('créditos del plan y aprobados', () => {
    const p = P.plan('B2');
    const esperado = p.blocks.reduce((s, b) =>
        s + b.courses.reduce((t, c) => t + P.curso(c.courseCode).credits, 0)
          + (b.electives || []).reduce((t, e) => t + e.creditsRequired, 0), 0);
    assert.equal(P.creditosDelPlan('B2'), esperado);
    assert.ok(esperado > 100);
    assert.equal(P.creditosAprobados(aprobados('00709', '03463', 'no-existe')),
        P.curso('00709').credits + P.curso('03463').credits);
    // Cada curso del plan aparece una sola vez.
    const lista = codigos(P.cursosDelPlan('B1'));
    assert.equal(new Set(lista).size, lista.length);
});

test('avance de MT1: cursos específicos y créditos de Humanidades', () => {
    const mt1 = DB.credentials.MT1.rules.conditions;
    const especificos = mt1.find(c => c.type === 'courses').courses;

    const vacio = P.credenciales(aprobados()).MT1;
    assert.equal(vacio.met, false);
    assert.equal(vacio.progress, 0);

    const mitad = P.credenciales(new Set(especificos)).MT1;
    assert.equal(mitad.details[0].met, true);
    assert.equal(mitad.met, false, 'faltan créditos de Humanidades');

    // Con los cursos específicos (05442 es de Humanidades) y tres de Humanidades más.
    const completo = P.credenciales(new Set([...especificos, '00060', '00069', '05441'])).MT1;
    assert.equal(completo.met, true);
    assert.equal(completo.progress, 100);
    assert.match(completo.details[1].text, /\(12\/12\)$/);
});

test('las credenciales no cuentan un curso de Humanidades dos veces', () => {
    const mt1 = DB.credentials.MT1.rules.conditions.find(c => c.type === 'courses').courses;
    const r = P.credenciales(new Set([...mt1, '00060', '00069', '05441', '00061']));
    // MT1 usa cuatro cursos de 3 créditos; a MT2 (3 créditos) solo le queda uno.
    const usadosMT1 = [...r.MT1.allocatedCourses].filter(([, cred]) => cred === 'MT1').map(([c]) => c);
    const usadosMT2 = [...r.MT2.allocatedCourses].filter(([, cred]) => cred === 'MT2').map(([c]) => c);
    assert.equal(usadosMT1.length, 4);
    assert.equal(usadosMT2.length, 1);
    assert.ok(!usadosMT1.includes(usadosMT2[0]));
    // MT2 depende de MT1.
    assert.equal(r.MT2.details[0].text, 'Tener la credencial MT1');
    assert.equal(r.MT2.details[0].met, true);
});

test('una credencial que no existe no rompe nada', () => {
    assert.deepEqual(P.credencial('MT9', aprobados()), { met: false, progress: 0, details: [], allocatedCourses: new Map() });
});

// --- Periodos y motor de prioridades (#130) ---

const I27 = { anio: 2027, cuatrimestre: 1 };
const II27 = { anio: 2027, cuatrimestre: 2 };

test('la próxima matrícula según la fecha', () => {
    const m = f => L.proximaMatricula(new Date(f));
    assert.deepEqual(m('2026-12-04'), I27);
    assert.deepEqual(m('2027-01-20'), I27);
    assert.deepEqual(m('2027-03-01'), II27);
    assert.deepEqual(m('2027-07-15'), { anio: 2027, cuatrimestre: 3 });
    assert.deepEqual(m('2027-10-10'), { anio: 2028, cuatrimestre: 1 });
    assert.deepEqual(L.siguientePeriodo({ anio: 2027, cuatrimestre: 3 }), { anio: 2028, cuatrimestre: 1 });
    assert.equal(L.nombrePeriodo(I27), 'I cuatrimestre de 2027');
});

test('oferta por periodo, espera y texto', () => {
    // Los semestres se matriculan con el I y el II cuatrimestre.
    assert.ok(L.seOfreceEnPeriodo({ semesters: [1] }, I27));
    assert.ok(!L.seOfreceEnPeriodo({ semesters: [1, 2] }, { anio: 2027, cuatrimestre: 3 }));
    assert.equal(L.cuatrimestresHastaOferta({ quarters: [1] }, I27), 3);
    assert.equal(L.cuatrimestresHastaOferta({ quarters: [1, 3] }, I27), 2);
    assert.equal(L.cuatrimestresHastaOferta({ quarters: [1, 2, 3] }, I27), 1);
    assert.equal(L.cuatrimestresHastaOferta({ semesters: [1, 2] }, II27), 2);
    assert.equal(L.cuatrimestresHastaOferta({}, I27), null);
    assert.equal(L.textoOferta({ quarters: [1, 2, 3] }), 'Todos los cuatrimestres');
    assert.equal(L.textoOferta({ quarters: [1] }), 'Solo en el I cuatrimestre');
    assert.equal(L.textoOferta({ quarters: [1, 3] }), 'En el I y el III cuatrimestres');
    assert.equal(L.textoOferta({ semesters: [2] }), 'Solo en el II semestre');
    assert.equal(L.textoOferta({ semesters: [1, 2] }), 'Todos los semestres');
});

test('cuántos cursos dependen de Cálculo Diferencial y de Cálculo Integral', () => {
    // Solo prerrequisitos por cursos (no los de bloques de la práctica y el TFG).
    assert.equal(P.cursosQueDependen('03427', 'B2', aprobados()).length, 13);
    assert.equal(P.cursosQueDependen('03431', 'B2', aprobados()).length, 11);
    assert.ok(P.cadena('03463', 'B2', aprobados()) >= 5);
    // Lo ya aprobado no cuenta.
    const sinUno = P.cursosQueDependen('03427', 'B2', aprobados('03431'));
    assert.ok(!sinUno.includes('03431'));
});

test('estudiante nuevo: Matemática Introductoria primero', () => {
    const r = P.recomendar('B2', aprobados(), I27);
    assert.equal(r[0].curso.code, '03463');
    assert.equal(r[0].prioritario, true);
    assert.match(r[0].razones[0], /^Abre el camino a \d+ cursos\.$/);
    // Todo lo recomendado se ofrece en el periodo y cumple sus prerrequisitos.
    r.forEach(x => {
        assert.ok(L.seOfreceEnPeriodo(x.curso.availability, I27), x.curso.code);
        assert.equal(P.estadoCurso(x.curso.code, 'B2', aprobados()), 'available');
    });
    // Los obligatorios van antes que los electivos.
    const primeraElectiva = r.findIndex(x => x.electiva);
    assert.ok(primeraElectiva > 0);
    assert.ok(r.slice(primeraElectiva).every(x => x.electiva));
});

test('a mitad de carrera: Cálculo Diferencial, que solo se ofrece en el I cuatrimestre', () => {
    const hechos = new Set(deBloques('B2', 'O', 'A', 'B'));
    const r = P.recomendar('B2', hechos, I27);
    const calculo = r[0];
    assert.equal(calculo.curso.code, '03427');
    assert.equal(calculo.retraso, 3);
    assert.deepEqual(calculo.proxima, { anio: 2028, cuatrimestre: 1 });
    assert.deepEqual(calculo.razones, [
        'Solo en el I cuatrimestre: si no lo llevas ahora, esperarás un año.',
        'Abre el camino a 13 cursos.'
    ]);
    assert.equal(calculo.autorizacion, true);
    // En el II cuatrimestre no se ofrece, así que no se recomienda.
    assert.ok(!P.recomendar('B2', hechos, II27).some(x => x.curso.code === '03427'));
});

test('cerca del final y en la Licenciatura', () => {
    const hechos = new Set(deBloques('B2', 'O', 'A', 'B', 'C', 'D', 'E', 'F', 'G'));
    const r = P.recomendar('B2', hechos, I27).filter(x => !x.electiva);
    assert.ok(r.length > 0);
    r.forEach(x => assert.ok(!hechos.has(x.curso.code)));
    // Variable Compleja: solo en el I semestre.
    const lic = P.recomendar('L1', new Set(deBloques('L1', 'L')), I27);
    const vc = lic.find(x => x.curso.code === '03460');
    assert.equal(vc.retraso, 3);
    assert.equal(vc.razones[0], 'Solo en el I semestre: si no lo llevas ahora, esperarás un año.');
});

test('no recomienda electivas de un grupo ya cumplido', () => {
    const r = P.recomendar('B2', aprobados('00069'), I27);
    assert.ok(!r.some(x => x.grupo === 'Historia'));
    assert.ok(P.recomendar('B2', aprobados(), I27).some(x => x.grupo === 'Historia'));
});

// --- Fechas de matrícula (#132) ---

test('fechas de matrícula desde los datos', () => {
    const f = L.fechasMatricula(DB, I27);
    assert.ok(f, 'el I cuatrimestre de 2027 tiene fechas');
    assert.equal(L.textoFechas(f), 'del 18 al 23 de enero de 2027');
    assert.equal(L.fechasMatricula(DB, { anio: 2030, cuatrimestre: 2 }), null);
    assert.ok(DB.matricula.formularioAutorizacion.startsWith('https://'));
});

test('el aviso cambia según la fecha de hoy', () => {
    const f = L.fechasMatricula(DB, I27);
    const antes = L.avisoFechas(f, new Date(2026, 11, 4));
    assert.equal(antes.texto, 'La matrícula es del 18 al 23 de enero de 2027.');
    assert.equal(antes.antes, true);
    assert.equal(antes.inicio, '18 de enero');
    const durante = L.avisoFechas(f, new Date(2027, 0, 20));
    assert.equal(durante.antes, false);
    assert.equal(durante.termino, false);
    assert.equal(L.avisoFechas(f, new Date(2027, 0, 25)).texto, 'La matrícula fue del 18 al 23 de enero de 2027.');
});

test('textoFechas entre meses, entre años y de un solo día', () => {
    const d = (a, m, dd) => ({ a, m, d: dd });
    assert.equal(L.textoFechas({ inicio: d(2027, 5, 28), fin: d(2027, 6, 2) }), 'del 28 de mayo al 2 de junio de 2027');
    assert.equal(L.textoFechas({ inicio: d(2026, 12, 30), fin: d(2027, 1, 4) }), 'del 30 de diciembre de 2026 al 4 de enero de 2027');
    assert.equal(L.textoFechas({ inicio: d(2027, 9, 1), fin: d(2027, 9, 1) }), 'el 1 de septiembre de 2027');
});

// --- Elegir el plan (#133) ---

test('diferencias entre el plan de transición y el nuevo', () => {
    assert.equal(P.plan('B1').vence, 2027);
    const d = P.diferenciasObligatorias('B1', 'B2');
    // 05442 está en los dos: obligatorio en uno y única opción de su electiva en el otro.
    assert.deepEqual(d.soloA.map(c => c.code), ['03426']);
    assert.deepEqual(d.soloB.map(c => c.code), ['02223']);
});

// --- Qué falta para cada credencial (#135) ---

test('cada condición pendiente de una credencial dice qué falta', () => {
    const mt1 = DB.credentials.MT1.rules.conditions.find(c => c.type === 'courses').courses;
    const r = P.credenciales(new Set(mt1.slice(0, 9)));
    const faltas = r.MT1.details.map(d => d.falta);
    assert.equal(faltas[0], `${mt1.length - 9} cursos de su lista`);
    assert.match(faltas[1], /^\d+ créditos de Humanidades$/);
    assert.equal(r.MT2.details[0].falta, 'la credencial MT1');
    const completo = P.credenciales(new Set([...mt1, '00060', '00069', '05441'])).MT1;
    assert.ok(completo.details.every(d => d.falta === ''));
});

// --- Llevar el avance a otro dispositivo (#136) ---

test('el avance se codifica y se lee de vuelta', () => {
    const texto = L.codificarAvance('B2', ['00709', '03463']);
    assert.equal(texto, 'B2-0070903463');
    assert.deepEqual(L.leerAvance(texto, DB), { plan: 'B2', codigos: ['00709', '03463'] });
    assert.deepEqual(L.leerAvance('B1-', DB), { plan: 'B1', codigos: [] });
});

test('un avance mal escrito o de otro plan no se acepta', () => {
    assert.equal(L.leerAvance('Z9-00709', DB), null, 'plan que no existe');
    assert.equal(L.leerAvance('B2-0070', DB), null, 'código incompleto');
    assert.equal(L.leerAvance('<script>', DB), null);
    assert.equal(L.leerAvance('', DB), null);
    // Los códigos que no están en el catálogo se ignoran, y no se repiten.
    assert.deepEqual(L.leerAvance('B2-990990070900709', DB), { plan: 'B2', codigos: ['00709'] });
});
