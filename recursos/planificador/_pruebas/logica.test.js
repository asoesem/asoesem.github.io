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
