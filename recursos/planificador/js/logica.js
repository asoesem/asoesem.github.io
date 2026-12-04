/*
 * Lógica del Planificador, sin tocar la página: estado de un curso,
 * prerrequisitos, electivas, créditos, credenciales, cursos disponibles y
 * enlaces a las orientaciones académicas.
 *
 * Todo depende solo de sus argumentos: los datos de curriculumdb.json (que se
 * pasan a crear) y los conjuntos de cursos aprobados. Así se puede probar con
 * Node (_pruebas/logica.test.js) y la pantalla puede cambiar sin romperla.
 *
 * En el navegador queda en window.PlanificadorLogica; en Node, en module.exports.
 * Los resultados conservan las claves en inglés (met, details, progress) que
 * usa app.js.
 */
(function (raiz, fabrica) {
    if (typeof module === 'object' && module.exports) module.exports = fabrica();
    else raiz.PlanificadorLogica = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Orden en que se evalúan las credenciales: cada una puede depender de la anterior.
    const ORDEN_CREDENCIALES = ['MT1', 'MT2', 'MT3', 'MT4', 'MT5', 'MT6'];
    const PERIODOS = {
        q1: ['quarters', 1], q2: ['quarters', 2], q3: ['quarters', 3],
        s1: ['semesters', 1], s2: ['semesters', 2]
    };

    /** Texto corto de cuándo se ofrece un curso: «1C, 3C», «1S, 2S» o ambos con « | ». */
    function textoDisponibilidad(disponibilidad) {
        const texto = [];
        if (disponibilidad.quarters) texto.push(disponibilidad.quarters.map(q => `${q}C`).join(', '));
        if (disponibilidad.semesters) texto.push(disponibilidad.semesters.map(s => `${s}S`).join(', '));
        return texto.join(' | ');
    }

    /** Si un curso se ofrece en un periodo del filtro ('all', 'q1'–'q3', 's1'–'s2'). */
    function seOfreceEn(disponibilidad, periodo) {
        if (periodo === 'all') return true;
        const [tipo, numero] = PERIODOS[periodo] || [];
        return !!(tipo && disponibilidad[tipo] && disponibilidad[tipo].includes(numero));
    }

    /**
     * URL del PDF de orientaciones académicas de la oferta más reciente del curso:
     * https://orientacionesacademicas.uned.ac.cr/documentos/{año}{periodo}{código}.pdf
     * Periodos de la UNED: 1 y 2 son semestres; 3, 4 y 5, los cuatrimestres I
     * (feb.–may.), II (jun.–sep.) y III (oct.–ene.).
     */
    function urlOrientaciones(codigo, disponibilidad, fecha) {
        const hoy = fecha || new Date();
        const anioActual = hoy.getFullYear();
        const mes = hoy.getMonth() + 1;

        let periodos;
        if (disponibilidad.quarters && disponibilidad.quarters.length > 0) {
            periodos = disponibilidad.quarters.map(q => q + 2);
        } else if (disponibilidad.semesters && disponibilidad.semesters.length > 0) {
            periodos = disponibilidad.semesters;
        } else {
            periodos = [3, 4, 5];
        }

        let anio = anioActual;
        let periodo = null;
        let periodoActual;
        if (mes >= 2 && mes <= 5) periodoActual = 3;
        else if (mes >= 6 && mes <= 9) periodoActual = 4;
        else periodoActual = 5;
        // En enero sigue el III cuatrimestre del año anterior.
        if (mes === 1) {
            periodoActual = 5;
            anio = anioActual - 1;
        }

        if (periodos.includes(periodoActual)) {
            periodo = periodoActual;
        } else {
            for (let atras = 0; atras <= 2; atras++) {
                const candidatos = atras === 0
                    ? periodos.filter(p => p < periodoActual).sort((a, b) => b - a)
                    : [...periodos].sort((a, b) => b - a);
                if (candidatos.length > 0) {
                    anio = anio - atras;
                    periodo = candidatos[0];
                    break;
                }
            }
            if (periodo === null) {
                anio = anioActual;
                periodo = Math.max(...periodos);
            }
        }
        return `https://orientacionesacademicas.uned.ac.cr/documentos/${anio}${periodo}${codigo}.pdf`;
    }

    /** Códigos de los cursos que ofrece una electiva (por categorías o por cursos). */
    function cursosDeElectiva(electiva) {
        const codigos = [];
        (electiva.categoryRequirements || []).forEach(r => codigos.push(...r.availableCourses));
        (electiva.courseRequirements || []).forEach(r => codigos.push(...r.availableCourses));
        return codigos;
    }

    /*
     * Periodos de matrícula. Un periodo es { anio, cuatrimestre: 1 | 2 | 3 }:
     * el I cuatrimestre empieza en febrero, el II en junio y el III en octubre.
     * Los semestres se matriculan junto con un cuatrimestre: el I semestre con
     * el I cuatrimestre y el II semestre con el II; en el III no hay semestre.
     * Los retrasos se cuentan en cuatrimestres (3 = un año).
     */
    const ROMANOS = ['', 'I', 'II', 'III'];

    /** La próxima matrícula a partir de una fecha: la del cuatrimestre que todavía no empieza. */
    function proximaMatricula(fecha) {
        const hoy = fecha || new Date();
        const anio = hoy.getFullYear();
        const mes = hoy.getMonth() + 1;
        if (mes === 1) return { anio, cuatrimestre: 1 };
        if (mes <= 5) return { anio, cuatrimestre: 2 };
        if (mes <= 9) return { anio, cuatrimestre: 3 };
        return { anio: anio + 1, cuatrimestre: 1 };
    }

    function siguientePeriodo(periodo) {
        return periodo.cuatrimestre === 3
            ? { anio: periodo.anio + 1, cuatrimestre: 1 }
            : { anio: periodo.anio, cuatrimestre: periodo.cuatrimestre + 1 };
    }

    /** «I cuatrimestre de 2027». */
    function nombrePeriodo(periodo) {
        return `${ROMANOS[periodo.cuatrimestre]} cuatrimestre de ${periodo.anio}`;
    }

    /** El semestre que se matricula con ese cuatrimestre (1, 2 o null). */
    function semestreDe(periodo) {
        return periodo.cuatrimestre === 3 ? null : periodo.cuatrimestre;
    }

    function seOfreceEnPeriodo(disponibilidad, periodo) {
        const c = disponibilidad.quarters || [];
        const s = disponibilidad.semesters || [];
        return c.includes(periodo.cuatrimestre) || s.includes(semestreDe(periodo));
    }

    /** Cuántos cuatrimestres después de este vuelve a ofrecerse (1 a 3), o null si nunca. */
    function cuatrimestresHastaOferta(disponibilidad, periodo) {
        let p = periodo;
        for (let k = 1; k <= 3; k++) {
            p = siguientePeriodo(p);
            if (seOfreceEnPeriodo(disponibilidad, p)) return k;
        }
        return null;
    }

    /** Cuándo se ofrece, en palabras: «Todos los cuatrimestres», «Solo en el I cuatrimestre»… */
    function textoOferta(disponibilidad) {
        const lista = (nums, nombre) => {
            const r = nums.map(n => ROMANOS[n]);
            const plural = nums.length > 1 ? nombre + 's' : nombre;
            const unidos = r.length > 1 ? `el ${r.slice(0, -1).join(', el ')} y el ${r[r.length - 1]}` : `el ${r[0]}`;
            return { unidos, plural };
        };
        const c = disponibilidad.quarters || [];
        const s = disponibilidad.semesters || [];
        if (c.length === 3) return 'Todos los cuatrimestres';
        if (s.length === 2 && !c.length) return 'Todos los semestres';
        const partes = [];
        if (c.length) { const l = lista(c, 'cuatrimestre'); partes.push(`${l.unidos} ${l.plural}`); }
        if (s.length) { const l = lista(s, 'semestre'); partes.push(`${l.unidos} ${l.plural}`); }
        if (!partes.length) return 'Sin oferta conocida';
        const texto = partes.join(' y ');
        return (c.length + s.length === 1 ? 'Solo en ' : 'En ') + texto;
    }

    /** «esperarás un año», «esperarás dos cuatrimestres»… */
    function textoEspera(k) {
        if (k === 3) return 'un año';
        return k === 1 ? 'un cuatrimestre' : 'dos cuatrimestres';
    }

    /*
     * Fechas de matrícula (curriculumdb.json → matricula.fechas): el editor
     * agrega una entrada { anio, cuatrimestre, inicio, fin } por periodo, con
     * fechas AAAA-MM-DD. Si un periodo no tiene fechas, no se muestra nada.
     */
    const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
        'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const leerFecha = t => { const [a, m, d] = t.split('-').map(Number); return { a, m, d }; };
    const valorFecha = f => f.a * 10000 + f.m * 100 + f.d;

    /** Las fechas del periodo, o null si no se conocen. */
    function fechasMatricula(datos, periodo) {
        const lista = (datos && datos.matricula && datos.matricula.fechas) || [];
        const f = lista.find(x => x.anio === periodo.anio && x.cuatrimestre === periodo.cuatrimestre);
        return f ? { inicio: leerFecha(f.inicio), fin: leerFecha(f.fin) } : null;
    }

    /** «del 18 al 23 de enero de 2027», «del 28 de enero al 2 de febrero de 2027», «el 18 de enero de 2027». */
    function textoFechas(fechas) {
        const { inicio: i, fin: f } = fechas;
        const dia = x => `${x.d} de ${MESES[x.m - 1]}`;
        if (valorFecha(i) === valorFecha(f)) return `el ${dia(f)} de ${f.a}`;
        if (i.a !== f.a) return `del ${dia(i)} de ${i.a} al ${dia(f)} de ${f.a}`;
        if (i.m === f.m) return `del ${i.d} al ${dia(f)} de ${f.a}`;
        return `del ${dia(i)} al ${dia(f)} de ${f.a}`;
    }

    /**
     * La frase para «Tu matrícula» según la fecha de hoy:
     * { texto: «La matrícula es del 18 al 23 de enero de 2027.», antes: true }
     * antes indica que todavía no empieza (para recordar el formulario a tiempo).
     */
    function avisoFechas(fechas, hoy) {
        const h = hoy || new Date();
        const valorHoy = h.getFullYear() * 10000 + (h.getMonth() + 1) * 100 + h.getDate();
        const antes = valorHoy < valorFecha(fechas.inicio);
        const termino = valorHoy > valorFecha(fechas.fin);
        const verbo = termino ? 'fue' : 'es';
        return {
            texto: `La matrícula ${verbo} ${textoFechas(fechas)}.`,
            antes,
            termino,
            inicio: `${fechas.inicio.d} de ${MESES[fechas.inicio.m - 1]}`
        };
    }

    /*
     * Llevar el avance a otro dispositivo, sin servidor: el plan y los códigos
     * aprobados (todos de 5 dígitos) en un texto corto, «B2-0346300709…», que
     * va en el enlace después de #avance= o en un archivo de respaldo.
     */
    function codificarAvance(planId, codigos) {
        return `${planId}-${[...codigos].sort().join('')}`;
    }

    /** { plan, codigos } si el texto es válido para estos datos; si no, null. */
    function leerAvance(texto, datos) {
        const m = /^([A-Za-z0-9]+)-((?:\d{5})*)$/.exec(String(texto || '').trim());
        if (!m || !datos.programs.some(p => p.id === m[1])) return null;
        const codigos = (m[2].match(/\d{5}/g) || []).filter(c => datos.courseCatalog[c]);
        return { plan: m[1], codigos: [...new Set(codigos)] };
    }

    function crear(DB) {
        const curso = codigo => DB.courseCatalog[codigo];
        const plan = id => DB.programs.find(p => p.id === id);

        /** Cursos del plan (obligatorios y electivos), sin repetir, en el orden de los datos. */
        function cursosDelPlan(planId) {
            const p = plan(planId);
            if (!p) return [];
            const cursos = new Map();
            p.blocks.forEach(bloque => {
                bloque.courses.forEach(c => {
                    if (!cursos.has(c.courseCode)) cursos.set(c.courseCode, curso(c.courseCode));
                });
                (bloque.electives || []).forEach(e => {
                    cursosDeElectiva(e).forEach(codigo => {
                        if (!cursos.has(codigo)) cursos.set(codigo, curso(codigo));
                    });
                });
            });
            return Array.from(cursos.values());
        }

        /** Electivas del plan agrupadas por nombre: { nombre: { courses, creditsRequired } }. */
        function electivasPorNombre(planId) {
            const p = plan(planId);
            if (!p) return {};
            const grupos = {};
            p.blocks.forEach(bloque => {
                (bloque.electives || []).forEach(e => {
                    if (!grupos[e.name]) grupos[e.name] = { courses: new Set(), creditsRequired: e.creditsRequired };
                    cursosDeElectiva(e).forEach(codigo => {
                        const c = curso(codigo);
                        if (c) grupos[e.name].courses.add(c);
                    });
                });
            });
            Object.keys(grupos).forEach(n => { grupos[n].courses = Array.from(grupos[n].courses); });
            return grupos;
        }

        /** Créditos del plan: los cursos obligatorios más los créditos que pide cada electiva. */
        function creditosDelPlan(planId) {
            const p = plan(planId);
            if (!p) return 0;
            let total = 0;
            p.blocks.forEach(bloque => {
                bloque.courses.forEach(c => {
                    const datos = curso(c.courseCode);
                    if (datos) total += datos.credits;
                });
                (bloque.electives || []).forEach(e => { total += e.creditsRequired; });
            });
            return total;
        }

        /** Créditos de un conjunto de cursos aprobados (ignora códigos que no existen). */
        function creditosAprobados(aprobados) {
            return Array.from(aprobados).map(curso).filter(c => c).reduce((s, c) => s + c.credits, 0);
        }

        /**
         * Prerrequisitos de un curso en un plan: { met, details: [{ text, met }] }.
         * Por bloques, details tiene una sola línea de resumen.
         */
        function prerrequisitos(codigo, planId, aprobados) {
            const p = plan(planId);
            let req = null;
            for (const bloque of p.blocks) {
                const info = bloque.courses.find(c => c.courseCode === codigo);
                if (info) {
                    req = info.prerequisites;
                    break;
                }
            }

            if (!req || req.type === 'none') {
                return { met: true, details: [{ text: 'Ninguno', met: true }] };
            }
            if (req.type === 'courses') {
                const details = req.courses.map(r => ({ text: `${curso(r).name} (${r})`, met: aprobados.has(r) }));
                return { met: details.every(d => d.met), details };
            }
            if (req.type === 'blocks') {
                const requeridos = [];
                req.blocks.forEach(id => {
                    const bloque = p.blocks.find(b => b.id === id);
                    if (bloque) bloque.courses.forEach(c => requeridos.push(c.courseCode));
                });
                const met = requeridos.every(r => aprobados.has(r));
                return { met, details: [{ text: `Todos los cursos de los bloques: ${req.blocks.join(', ')}`, met }] };
            }
            return { met: false, details: [] };
        }

        /** 'approved', 'available' (cumple los prerrequisitos) o 'locked'. */
        function estadoCurso(codigo, planId, aprobados) {
            if (aprobados.has(codigo)) return 'approved';
            if (prerrequisitos(codigo, planId, aprobados).met) return 'available';
            return 'locked';
        }

        /** Cursos del plan que tienen a este como prerrequisito directo. */
        function desbloquea(codigo, planId) {
            const p = plan(planId);
            return cursosDelPlan(planId).filter(c => {
                let req = null;
                p.blocks.forEach(bloque => {
                    const info = bloque.courses.find(ci => ci.courseCode === c.code);
                    if (info) req = info.prerequisites;
                });
                return req && req.type === 'courses' && req.courses.includes(codigo);
            });
        }

        /**
         * Si una electiva ya tiene sus créditos. En las electivas por categorías,
         * solo cuentan los cursos que tienen alguna de esas categorías.
         */
        function electivaCumplida(planId, bloqueId, nombre, aprobados) {
            const p = plan(planId);
            const bloque = p.blocks.find(b => b.id === bloqueId);
            if (!bloque || !bloque.electives) return false;
            const e = bloque.electives.find(x => x.name === nombre);
            if (!e) return false;

            let creditos = 0;
            (e.categoryRequirements || []).forEach(r => {
                creditos += Array.from(aprobados).map(curso)
                    .filter(c => r.availableCourses.includes(c.code) && c.categories.some(cat => r.categories.includes(cat)))
                    .reduce((s, c) => s + c.credits, 0);
            });
            (e.courseRequirements || []).forEach(r => {
                creditos += Array.from(aprobados)
                    .filter(codigo => r.availableCourses.includes(codigo))
                    .reduce((s, codigo) => s + curso(codigo).credits, 0);
            });
            return creditos >= e.creditsRequired;
        }

        /** La primera electiva del plan que ofrece el curso: { isElective, blockId, electiveName }. */
        function electivaDelCurso(codigo, planId) {
            for (const bloque of plan(planId).blocks) {
                for (const e of bloque.electives || []) {
                    if (cursosDeElectiva(e).includes(codigo)) {
                        return { blockId: bloque.id, electiveName: e.name, isElective: true };
                    }
                }
            }
            return { isElective: false };
        }

        /**
         * Cursos que se pueden matricular: cumplen los prerrequisitos, no están
         * aprobados, su electiva (si son electivos) no está cumplida y se ofrecen
         * en el periodo del filtro.
         */
        function cursosDisponibles(planId, aprobados, periodo) {
            return cursosDelPlan(planId).filter(c => {
                if (estadoCurso(c.code, planId, aprobados) !== 'available') return false;
                const e = electivaDelCurso(c.code, planId);
                if (e.isElective && electivaCumplida(planId, e.blockId, e.electiveName, aprobados)) return false;
                return seOfreceEn(c.availability, periodo || 'all');
            });
        }

        /**
         * Estado de una credencial: { met, progress (0–100), details, allocatedCourses }.
         * Cada detalle trae `falta`, lo que le falta en palabras («5 cursos de su
         * lista», «6 créditos de Humanidades»), vacío si ya se cumple.
         * `asignados` (Map código → credencial) evita contar un curso para dos
         * condiciones por créditos; `resultados` son las credenciales ya evaluadas.
         */
        function credencial(id, aprobados, asignados, resultados) {
            const cred = DB.credentials[id];
            if (!cred) return { met: false, progress: 0, details: [], allocatedCourses: new Map() };

            const usados = new Map(asignados || new Map());
            const details = [];
            let cumplidas = 0;
            let puntos = 0;

            cred.rules.conditions.forEach(cond => {
                let met = false;
                let avance = 0;
                let text = '';
                let subDetails = [];
                let falta = '';

                if (cond.type === 'courses' && cond.operator === 'all') {
                    let hechos = 0;
                    cond.courses.forEach(c => {
                        if (aprobados.has(c)) hechos++;
                        subDetails.push({ text: `${curso(c).name} (${c})`, met: aprobados.has(c) });
                    });
                    met = hechos === cond.courses.length;
                    avance = cond.courses.length > 0 ? hechos / cond.courses.length : 0;
                    text = `Aprobar ${cond.courses.length} cursos específicos (${hechos}/${cond.courses.length})`;
                    const quedan = cond.courses.length - hechos;
                    falta = quedan === 1 ? '1 curso de su lista' : `${quedan} cursos de su lista`;
                } else if (cond.type === 'categories' && cond.operator === 'credits') {
                    // Los cursos de más créditos primero, sin repetir los ya usados.
                    const candidatos = Array.from(aprobados)
                        .filter(c => !usados.has(c))
                        .map(curso)
                        .filter(c => c.categories.some(cat => cond.categories.includes(cat)))
                        .sort((a, b) => b.credits - a.credits);
                    let faltan = cond.creditsRequired;
                    const asignadosAqui = [];
                    for (const c of candidatos) {
                        if (faltan <= 0) break;
                        asignadosAqui.push(c.code);
                        usados.set(c.code, id);
                        faltan -= c.credits;
                    }
                    const obtenidos = cond.creditsRequired - Math.max(0, faltan);
                    met = obtenidos >= cond.creditsRequired;
                    avance = cond.creditsRequired > 0 ? Math.min(obtenidos / cond.creditsRequired, 1) : 0;
                    text = `Obtener ${cond.creditsRequired} créditos en ${cond.categories.join('/')} (${obtenidos}/${cond.creditsRequired})`;
                    falta = `${cond.creditsRequired - obtenidos} créditos de ${cond.categories.join(' o ')}`;
                    asignadosAqui.forEach(codigo => {
                        const c = curso(codigo);
                        subDetails.push({ text: `${c.name} (${codigo}) - ${c.credits} créditos`, met: true });
                    });
                } else if (cond.type === 'credentials' && cond.operator === 'all') {
                    const otra = cond.credentials[0];
                    const estado = (resultados && resultados[otra]) || credencial(otra, aprobados, new Map(), resultados);
                    met = estado.met;
                    avance = estado.progress / 100;
                    text = `Tener la credencial ${DB.credentials[otra].name}`;
                    falta = `la credencial ${DB.credentials[otra].name}`;
                    subDetails = estado.details;
                } else if (cond.type === 'courses' && cond.operator === 'credits') {
                    const obtenidos = Array.from(aprobados)
                        .filter(c => cond.availableCourses.includes(c))
                        .reduce((s, c) => s + curso(c).credits, 0);
                    met = obtenidos >= cond.creditsRequired;
                    avance = cond.creditsRequired > 0 ? Math.min(obtenidos / cond.creditsRequired, 1) : 0;
                    text = `Obtener ${cond.creditsRequired} créditos de cursos electivos (${obtenidos}/${cond.creditsRequired})`;
                    falta = `${Math.max(0, cond.creditsRequired - obtenidos)} créditos de electivas`;
                }

                puntos += avance;
                if (met) cumplidas++;
                details.push({ text, met, subDetails, falta: met ? '' : falta });
            });

            const total = cred.rules.conditions.length;
            return {
                met: cumplidas === total,
                progress: total > 0 ? (puntos / total) * 100 : 0,
                details,
                allocatedCourses: usados
            };
        }

        /** Todas las credenciales en orden, sin contar un curso dos veces: { id: estado }. */
        function credenciales(aprobados) {
            const asignados = new Map();
            const resultados = {};
            ORDEN_CREDENCIALES.forEach(id => {
                if (!DB.credentials[id]) return;
                const r = credencial(id, aprobados, asignados, resultados);
                resultados[id] = r;
                r.allocatedCourses.forEach((cred, codigo) => asignados.set(codigo, cred));
            });
            return resultados;
        }

        /*
         * Motor de prioridades de la matrícula.
         * Para cada curso disponible en el periodo: cuántos cursos pendientes
         * dependen de él (impacto, directa o indirectamente), la cadena más
         * larga de cursos que espera detrás (cadena), contando solo los
         * prerrequisitos por cursos, y cuántos cuatrimestres
         * se retrasaría si no se lleva ahora (retraso). Puntaje = (1 + cadena)
         * × retraso, porque retrasar un curso con una cadena larga detrás
         * retrasa el final de la carrera; desempata el impacto.
         */
        const grafos = {};
        function dependientesDirectos(planId) {
            if (grafos[planId]) return grafos[planId];
            const p = plan(planId);
            const grafo = new Map();
            const agregar = (de, a) => {
                if (!grafo.has(de)) grafo.set(de, new Set());
                grafo.get(de).add(a);
            };
            p.blocks.forEach(bloque => bloque.courses.forEach(info => {
                const req = info.prerequisites;
                if (!req) return;
                // Solo los prerrequisitos por cursos: los de bloques (la práctica, el
                // TFG) piden todo lo anterior, y harían que cada curso pareciera
                // abrir el camino a ellos.
                if (req.type === 'courses') req.courses.forEach(r => agregar(r, info.courseCode));
            }));
            grafos[planId] = grafo;
            return grafo;
        }

        /** Cursos pendientes que dependen de este, directa o indirectamente. */
        function cursosQueDependen(codigo, planId, aprobados) {
            const grafo = dependientesDirectos(planId);
            const vistos = new Set();
            const pila = [codigo];
            while (pila.length) {
                const actual = pila.pop();
                (grafo.get(actual) || []).forEach(d => {
                    if (!vistos.has(d) && !aprobados.has(d)) {
                        vistos.add(d);
                        pila.push(d);
                    }
                });
            }
            return Array.from(vistos);
        }

        /** La cadena más larga de cursos pendientes detrás de este (0 si ninguno). */
        function cadena(codigo, planId, aprobados, memo) {
            const m = memo || new Map();
            if (m.has(codigo)) return m.get(codigo);
            m.set(codigo, 0);
            let largo = 0;
            (dependientesDirectos(planId).get(codigo) || []).forEach(d => {
                if (!aprobados.has(d)) largo = Math.max(largo, 1 + cadena(d, planId, aprobados, m));
            });
            m.set(codigo, largo);
            return largo;
        }

        /**
         * Cursos que conviene matricular en el periodo, en orden de prioridad:
         * [{ curso, electiva, grupo, impacto, cadena, retraso, proxima, oferta,
         *    autorizacion, puntaje, prioritario, razones }].
         * autorizacion dice si el curso tiene requisitos que piden el formulario
         * de la carrera: la pantalla lo recuerda una sola vez, no en cada curso.
         * Los obligatorios van antes que los electivos; un electivo cuyo grupo
         * ya está cumplido no aparece (como en «Cursos disponibles»).
         * prioritario: obligatorio con retraso de un año, una cadena de 2 o más
         * cursos detrás o 3 o más cursos que dependen de él.
         */
        function recomendar(planId, aprobados, periodo) {
            const memo = new Map();
            const lista = cursosDisponibles(planId, aprobados, 'all')
                .filter(c => seOfreceEnPeriodo(c.availability, periodo))
                .map(c => {
                    const e = electivaDelCurso(c.code, planId);
                    const impacto = cursosQueDependen(c.code, planId, aprobados).length;
                    const largo = cadena(c.code, planId, aprobados, memo);
                    const retraso = cuatrimestresHastaOferta(c.availability, periodo) || 3;
                    let proxima = periodo;
                    for (let k = 0; k < retraso; k++) proxima = siguientePeriodo(proxima);
                    const razones = [];
                    if (!e.isElective && retraso === 3) {
                        razones.push(`${textoOferta(c.availability)}: si no lo llevas ahora, esperarás un año.`);
                    } else if (!e.isElective && retraso === 2 && (largo > 0 || impacto > 0)) {
                        razones.push(`Si no lo llevas ahora, se vuelve a ofrecer en el ${nombrePeriodo(proxima)}.`);
                    }
                    if (impacto > 0) {
                        razones.push(impacto === 1 ? 'Abre el camino a otro curso.' : `Abre el camino a ${impacto} cursos.`);
                    }
                    const prioritario = !e.isElective && (retraso === 3 || largo >= 2 || impacto >= 3);
                    return {
                        curso: c,
                        electiva: e.isElective,
                        grupo: e.isElective ? e.electiveName : null,
                        impacto,
                        cadena: largo,
                        retraso,
                        proxima,
                        oferta: textoOferta(c.availability),
                        autorizacion: !!c.requiresAuth,
                        puntaje: (1 + largo) * retraso,
                        prioritario,
                        razones
                    };
                });
            return lista.sort((a, b) =>
                (a.electiva - b.electiva) ||
                (b.prioritario - a.prioritario) ||
                (b.puntaje - a.puntaje) ||
                (b.impacto - a.impacto) ||
                a.curso.code.localeCompare(b.curso.code));
        }

        /**
         * Cursos que un plan pide y el otro no. Cuenta como pedido un curso
         * obligatorio y también el único curso de un grupo de electivas (por
         * ejemplo, 05442 en el Plan Nuevo: es una «electiva» sin otra opción).
         */
        function diferenciasObligatorias(planA, planB) {
            const obligatorios = id => new Set(plan(id).blocks.flatMap(b => [
                ...b.courses.map(c => c.courseCode),
                ...(b.electives || []).map(cursosDeElectiva).filter(l => new Set(l).size === 1).map(l => l[0])
            ]));
            const a = obligatorios(planA), b = obligatorios(planB);
            return {
                soloA: [...a].filter(c => !b.has(c)).map(curso),
                soloB: [...b].filter(c => !a.has(c)).map(curso)
            };
        }

        return {
            curso, plan, cursosDelPlan, electivasPorNombre, creditosDelPlan, creditosAprobados,
            prerrequisitos, estadoCurso, desbloquea, electivaCumplida, electivaDelCurso,
            cursosDisponibles, credencial, credenciales,
            dependientesDirectos, cursosQueDependen, cadena, recomendar, diferenciasObligatorias
        };
    }

    return {
        crear, textoDisponibilidad, seOfreceEn, urlOrientaciones, cursosDeElectiva,
        proximaMatricula, siguientePeriodo, nombrePeriodo, semestreDe, seOfreceEnPeriodo,
        cuatrimestresHastaOferta, textoOferta, fechasMatricula, textoFechas, avisoFechas,
        codificarAvance, leerAvance
    };
});
