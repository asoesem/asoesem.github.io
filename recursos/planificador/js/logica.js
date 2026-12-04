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

                if (cond.type === 'courses' && cond.operator === 'all') {
                    let hechos = 0;
                    cond.courses.forEach(c => {
                        if (aprobados.has(c)) hechos++;
                        subDetails.push({ text: `${curso(c).name} (${c})`, met: aprobados.has(c) });
                    });
                    met = hechos === cond.courses.length;
                    avance = cond.courses.length > 0 ? hechos / cond.courses.length : 0;
                    text = `Aprobar ${cond.courses.length} cursos específicos (${hechos}/${cond.courses.length})`;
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
                    subDetails = estado.details;
                } else if (cond.type === 'courses' && cond.operator === 'credits') {
                    const obtenidos = Array.from(aprobados)
                        .filter(c => cond.availableCourses.includes(c))
                        .reduce((s, c) => s + curso(c).credits, 0);
                    met = obtenidos >= cond.creditsRequired;
                    avance = cond.creditsRequired > 0 ? Math.min(obtenidos / cond.creditsRequired, 1) : 0;
                    text = `Obtener ${cond.creditsRequired} créditos de cursos electivos (${obtenidos}/${cond.creditsRequired})`;
                }

                puntos += avance;
                if (met) cumplidas++;
                details.push({ text, met, subDetails });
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

        return {
            curso, plan, cursosDelPlan, electivasPorNombre, creditosDelPlan, creditosAprobados,
            prerrequisitos, estadoCurso, desbloquea, electivaCumplida, electivaDelCurso,
            cursosDisponibles, credencial, credenciales
        };
    }

    return { crear, textoDisponibilidad, seOfreceEn, urlOrientaciones, cursosDeElectiva };
});
