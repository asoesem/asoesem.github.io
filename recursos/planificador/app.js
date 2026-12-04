/*
 * Planificador académico de matrículas.
 * Los cursos, planes y credenciales están en curriculumdb.json (en esta misma
 * carpeta); se cargan antes de iniciar la aplicación.
 */
(function () {
    var datos = new URL('curriculumdb.json', document.currentScript.src);
    fetch(datos)
        .then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        })
        .then(iniciarPlanificador)
        .catch(function (error) {
            console.error('No se pudo cargar el plan de estudios:', error);
            var aviso = document.getElementById('error-carga');
            if (aviso) aviso.hidden = false;
        });
})();

function iniciarPlanificador(DB) {
    const state = {
        selectedPlanId: null,
        approvedCourses: new Set(), // Program-specific approved courses
        globalApprovedCourses: new Set(), // Global approved courses across all programs
        activeTab: 'matricula',
        // Periodo de «Tu matrícula»: la próxima matrícula; el estudiante puede elegir otro.
        periodo: PlanificadorLogica.proximaMatricula(),
        busqueda: '',
        // Bloques de «Marca los cursos» que el estudiante abrió o cerró (id → abierto).
        bloquesAbiertos: new Map(),
        // Primera visita en este navegador: se guía en dos pasos.
        primerUso: false,
        cachedCredentialStatuses: null,
        curriculumFilter: {
            approved: false,
            available: true,
            locked: false
        }
    };

    const ui = {
        planSelect: document.getElementById('plan-select'),
        appBody: document.getElementById('app-body'),
        tabList: document.querySelector('[role="tablist"]'),
        tabs: document.querySelectorAll('.tab-btn'),
        tabPanes: document.querySelectorAll('.tab-pane'),
        coursesChecklist: document.getElementById('courses-checklist'),
        curriculumMap: document.getElementById('curriculum-map'),
        periodoSelect: document.getElementById('periodo-select'),
        matricula: document.getElementById('matricula-contenido'),
        statusFilters: document.querySelectorAll('.status-filter'),
        
        stats: {
            approvedCourses: document.getElementById('approved-courses-count'),
            approvedCredits: document.getElementById('approved-credits-count'),
            totalCredits: document.getElementById('total-credits'),
            percent: document.getElementById('credits-percent'),
            bar: document.getElementById('credits-bar'),
            coursesLabel: document.getElementById('approved-courses-label'),
        },
        credentialsProgress: document.getElementById('credentials-progress'),
        
        courseModal: {
            el: document.getElementById('course-modal'),
            name: document.getElementById('modal-course-name'),
            code: document.getElementById('modal-course-code'),
            chair: document.getElementById('modal-course-chair'),
            syllabusLink: document.getElementById('modal-course-syllabus-link'),
            credits: document.getElementById('modal-course-credits'),
            level: document.getElementById('modal-course-level'),
            availability: document.getElementById('modal-course-availability'),
            prerequisites: document.getElementById('modal-course-prerequisites'),
            unlocks: document.getElementById('modal-course-unlocks'),
            unlocksBox: document.getElementById('modal-course-unlocks-box'),
            unlocksTitle: document.getElementById('modal-course-unlocks-title'),
            state: document.getElementById('modal-course-state'),
            closeBtn: document.getElementById('modal-close-btn'),
        },
        
        credentialModal: {
            el: document.getElementById('credential-modal'),
            name: document.getElementById('modal-credential-name'),
            rules: document.getElementById('modal-credential-rules'),
            closeBtn: document.getElementById('credential-modal-close-btn'),
        },
        
        confirmModal: {
            el: document.getElementById('confirm-modal'),
            cancelBtn: document.getElementById('confirm-cancel'),
            confirmBtn: document.getElementById('confirm-reset'),
        }
    };


    // Analytics: window.asoesemEvento viene de /recursos/comun/barra.js y solo
    // envía datos en asoesem.org. Ver _docs/analytics.md.
    const eventosEnviados = new Set();
    function evento(nombre, parametros, unaVez) {
        if (unaVez) {
            if (eventosEnviados.has(unaVez)) return;
            eventosEnviados.add(unaVez);
        }
        if (typeof window.asoesemEvento === 'function') window.asoesemEvento(nombre, parametros || {});
    }
    const ESTADOS = { approved: 'aprobado', available: 'disponible', locked: 'bloqueado' };
    // Cómo se ve cada estado: siempre ícono y texto, además del color.
    const VISTA_ESTADO = {
        approved: { icono: 'aprobado', texto: 'Aprobado' },
        available: { icono: 'disponible', texto: 'Disponible' },
        locked: { icono: 'bloqueado', texto: 'Bloqueado' }
    };
    const icono = (nombre, clase) => PlanificadorIconos.svg(nombre, clase);
    const etiquetaEstado = estado => `${icono(VISTA_ESTADO[estado].icono)}${VISTA_ESTADO[estado].texto}`;

    // Cálculos puros en js/logica.js (probados en _pruebas/); aquí solo se
    // les pasa el estado actual.
    const logica = PlanificadorLogica.crear(DB);
    const getCourse = logica.curso;
    const getPlan = logica.plan;
    const getAllCoursesInPlan = logica.cursosDelPlan;
    const getElectiveCoursesGroupedByName = logica.electivasPorNombre;
    const calculateTotalPlanCredits = logica.creditosDelPlan;
    const getSyllabusUrl = (codigo, disponibilidad) => PlanificadorLogica.urlOrientaciones(codigo, disponibilidad);

    function checkPrerequisites(courseCode, planId) {
        return logica.prerrequisitos(courseCode, planId, state.approvedCourses);
    }

    function getCourseStatus(courseCode, planId) {
        return logica.estadoCurso(courseCode, planId, state.approvedCourses);
    }

    function checkCredentialStatus(credentialId, allocatedCourses = new Map(), globalCredentialResults = null) {
        return logica.credencial(credentialId, state.globalApprovedCourses, allocatedCourses, globalCredentialResults);
    }

    function getAllCredentialStatuses(forceRefresh = false) {
        if (!forceRefresh && state.cachedCredentialStatuses) {
            return state.cachedCredentialStatuses;
        }
        state.cachedCredentialStatuses = logica.credenciales(state.globalApprovedCourses);
        return state.cachedCredentialStatuses;
    }

    function saveState() {
        if (!state.selectedPlanId) return;
        
        
        // Load existing program states
        const allProgramsState = JSON.parse(localStorage.getItem('academicPlannerPrograms') || '{}');
        
        // Save current program state
        allProgramsState[state.selectedPlanId] = {
            approvedCourses: Array.from(state.approvedCourses),
            activeTab: state.activeTab,
            curriculumFilter: { ...state.curriculumFilter }
        };
        
        // Save program states and selected plan separately
        localStorage.setItem('academicPlannerPrograms', JSON.stringify(allProgramsState));
        localStorage.setItem('academicPlannerSelectedPlan', state.selectedPlanId);
        
        // Save global approved courses separately
        localStorage.setItem('academicPlannerGlobalCourses', JSON.stringify(Array.from(state.globalApprovedCourses)));
        
    }

    // «Cursos disponibles» pasó a ser «Tu matrícula» (#131).
    function pestanaGuardada(pestana) {
        return !pestana || pestana === 'disponibles' ? 'matricula' : pestana;
    }

    function loadState() {
        state.primerUso = !localStorage.getItem('academicPlannerSelectedPlan');
        // Clear old corrupted formats if they exist
        if (localStorage.getItem('academicPlannerState')) {
            localStorage.removeItem('academicPlannerState');
        }
        if (localStorage.getItem('academicPlannerMultiState')) {
            localStorage.removeItem('academicPlannerMultiState');
        }
        
        // Load global approved courses
        const savedGlobalCourses = localStorage.getItem('academicPlannerGlobalCourses');
        if (savedGlobalCourses) {
            state.globalApprovedCourses = new Set(JSON.parse(savedGlobalCourses));
        } else {
            // Migration: If no global courses exist, build from existing program data
            const allProgramsState = JSON.parse(localStorage.getItem('academicPlannerPrograms') || '{}');
            const allApprovedCourses = new Set();
            
            Object.values(allProgramsState).forEach(programState => {
                if (programState.approvedCourses) {
                    programState.approvedCourses.forEach(courseCode => {
                        allApprovedCourses.add(courseCode);
                    });
                }
            });
            
            state.globalApprovedCourses = allApprovedCourses;
        }
        
        // Load selected plan
        const savedSelectedPlan = localStorage.getItem('academicPlannerSelectedPlan');
        if (savedSelectedPlan) {
            state.selectedPlanId = savedSelectedPlan;
            
            // Load program-specific state
            const allProgramsState = JSON.parse(localStorage.getItem('academicPlannerPrograms') || '{}');
            if (allProgramsState[state.selectedPlanId]) {
                const programState = allProgramsState[state.selectedPlanId];
                state.approvedCourses = new Set(programState.approvedCourses || []);
                state.activeTab = pestanaGuardada(programState.activeTab);
                state.curriculumFilter = { ...state.curriculumFilter, ...programState.curriculumFilter };
            }
        }
    }

    function loadProgramState(planId) {
        
        const allProgramsState = JSON.parse(localStorage.getItem('academicPlannerPrograms') || '{}');
        
        if (allProgramsState[planId]) {
            const programState = allProgramsState[planId];
            
            state.approvedCourses = new Set(programState.approvedCourses || []);
            state.activeTab = pestanaGuardada(programState.activeTab);
            state.curriculumFilter = { 
                approved: false,
                available: true,
                locked: false,
                ...programState.curriculumFilter 
            };
            
        } else {
            // Reset to defaults for new program
            state.approvedCourses = new Set();
            state.activeTab = 'matricula';
            state.curriculumFilter = {
                approved: false,
                available: true,
                locked: false
            };
        }
        
        // Sync program-specific courses with global courses
        // Any course that exists in both the current program and global set should be checked
        const allCoursesInPlan = getAllCoursesInPlan(planId);
        const coursesInPlan = new Set(allCoursesInPlan.map(c => c.code));
        
        // Add globally approved courses that exist in this program to the program-specific set
        for (const courseCode of state.globalApprovedCourses) {
            if (coursesInPlan.has(courseCode)) {
                state.approvedCourses.add(courseCode);
            }
        }
        
        
        // Clear cached credential statuses when switching programs
        state.cachedCredentialStatuses = null;
        
        // Restore UI state
        restoreUIState();
    }

    function restoreUIState() {
        // Restore active tab (the first one if the saved tab doesn't exist)
        const activeTab = document.querySelector(`.tab-btn[data-tab="${state.activeTab}"]`) || ui.tabs[0];
        if (activeTab) mostrarPestana(activeTab);
        
        
        // Restore curriculum filter checkboxes
        ui.statusFilters.forEach(casilla => {
            casilla.checked = !!state.curriculumFilter[casilla.dataset.status];
        });
    }

    function renderAll(opciones = {}) {
        // Clear cached credential statuses when rendering (courses may have changed)
        state.cachedCredentialStatuses = null;
        
        if (!state.selectedPlanId) {
            ui.appBody.classList.add('hidden');
            return;
        }
        ui.appBody.classList.remove('hidden');

        const plan = getPlan(state.selectedPlanId);
        renderStats();
        // Al marcar una casilla no se vuelve a pintar la lista: el foco y la
        // posición se quedan donde estaban.
        if (!opciones.sinLista) renderCourseChecklist(plan);
        renderCurriculumMap(plan);
        renderMatricula();
        renderCredentialsProgress();
        
        saveState();
    }
    
    function renderStats() {
        const approvedCount = Array.from(state.approvedCourses).filter(getCourse).length;
        const approvedCredits = logica.creditosAprobados(state.approvedCourses);
        const totalCredits = calculateTotalPlanCredits(state.selectedPlanId);
        const porcentaje = totalCredits > 0 ? Math.min(100, Math.round((approvedCredits / totalCredits) * 100)) : 0;

        ui.stats.approvedCourses.textContent = approvedCount;
        ui.stats.coursesLabel.textContent = approvedCount === 1 ? 'curso aprobado' : 'cursos aprobados';
        ui.stats.approvedCredits.textContent = approvedCredits;
        ui.stats.totalCredits.textContent = totalCredits;
        ui.stats.bar.style.width = `${porcentaje}%`;
        ui.stats.percent.textContent = `(${porcentaje} %)`;
        // «¿Cuál es mi plan?» solo mientras no hay cursos marcados: quien ya
        // marcó conoce su plan, y así «Tu matrícula» sube en el teléfono.
        const ayuda = document.getElementById('ayuda-plan');
        if (ayuda.dataset.lista) ayuda.hidden = approvedCount > 0;
    }

    function casillaCurso(course, detalle) {
        const marcado = state.approvedCourses.has(course.code) ? ' checked' : '';
        return `<label class="marcar__curso">
                    <input type="checkbox" data-course-code="${course.code}"${marcado}>
                    <span class="marcar__nombre">${course.name}</span>
                    <span class="marcar__codigo">${course.code} · ${course.credits} créditos${detalle ? ` · ${detalle}` : ''}</span>
                </label>`;
    }

    const sinTildes = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

    // Cuántos cursos de un bloque están aprobados.
    function avanceBloque(block) {
        const hechos = block.courses.filter(c => state.approvedCourses.has(c.courseCode)).length;
        return { hechos, total: block.courses.length };
    }

    // Un bloque se ve abierto si el estudiante lo abrió, o si está a medias.
    function bloqueAbierto(id, hechos, total) {
        if (state.bloquesAbiertos.has(id)) return state.bloquesAbiertos.get(id);
        return hechos > 0 && hechos < total;
    }

    function cabeceraBloque(id, titulo, cuenta, abierto, casilla) {
        return `<div class="bloque__cabecera">
                    ${casilla || `<span class="bloque__nombre">${titulo}</span>`}
                    <span class="bloque__cuenta" data-cuenta="${id}">${cuenta}</span>
                    <button type="button" class="bloque__ver" data-ver-bloque="${id}" aria-expanded="${abierto}" aria-controls="lista-${id}">
                        <span class="visualmente-oculto">Ver los cursos de ${titulo}</span>${icono('desplegar')}
                    </button>
                </div>`;
    }

    function renderCourseChecklist(plan) {
        const termino = sinTildes(state.busqueda.trim());
        let html = '';

        if (termino) {
            // Búsqueda: una lista plana con el bloque o grupo de cada curso.
            const donde = {};
            plan.blocks.forEach(b => b.courses.forEach(c => { donde[c.courseCode] = b.name; }));
            Object.entries(getElectiveCoursesGroupedByName(state.selectedPlanId))
                .forEach(([nombre, datos]) => datos.courses.forEach(c => { if (!donde[c.code]) donde[c.code] = `Electiva: ${nombre}`; }));
            const hallados = getAllCoursesInPlan(state.selectedPlanId)
                .filter(c => sinTildes(`${c.name} ${c.code}`).includes(termino));
            ui.coursesChecklist.innerHTML = hallados.length
                ? `<div class="marcar__lista marcar__lista--busqueda">${hallados.map(c => casillaCurso(c, donde[c.code])).join('')}</div>`
                : `<p class="vacio">Ningún curso de tu plan coincide con «${state.busqueda.trim().replace(/[<>&"]/g, '')}».</p>`;
            return;
        }

        plan.blocks.forEach(block => {
            if (!block.courses.length) return;
            const id = `b-${block.id}`;
            const { hechos, total } = avanceBloque(block);
            const abierto = bloqueAbierto(id, hechos, total);
            const casilla = `<label class="bloque__todo">
                        <input type="checkbox" data-bloque-todo="${block.id}"${hechos === total ? ' checked' : ''}>
                        <span class="bloque__nombre"><span class="visualmente-oculto">Aprobé todo el </span>${block.name}</span>
                    </label>`;
            html += `<section class="bloque" data-bloque="${block.id}">
                        ${cabeceraBloque(id, block.name, `${hechos} de ${total}`, abierto, casilla)}
                        <div id="lista-${id}" class="marcar__lista"${abierto ? '' : ' hidden'}>${block.courses.map(c => casillaCurso(getCourse(c.courseCode))).join('')}</div>
                    </section>`;
        });

        const grupos = Object.entries(getElectiveCoursesGroupedByName(state.selectedPlanId)).filter(([, d]) => d.courses.length > 0);
        if (grupos.length > 0) {
            html += `<h4 class="marcar__electivas">Cursos electivos</h4>`;
            grupos.forEach(([nombre, datos], k) => {
                const id = `e-${k}`;
                const creditos = datos.courses.filter(c => state.approvedCourses.has(c.code)).reduce((t, c) => t + c.credits, 0);
                const abierto = state.bloquesAbiertos.has(id) ? state.bloquesAbiertos.get(id) : false;
                html += `<section class="bloque bloque--electiva" data-grupo="${nombre}" data-requeridos="${datos.creditsRequired}">
                            ${cabeceraBloque(id, nombre, textoGrupo(creditos, datos.creditsRequired), abierto)}
                            <div id="lista-${id}" class="marcar__lista"${abierto ? '' : ' hidden'}>${datos.courses.map(c => casillaCurso(c)).join('')}</div>
                        </section>`;
            });
        }
        ui.coursesChecklist.innerHTML = html;
        actualizarBloques();
    }

    function textoGrupo(creditos, requeridos) {
        return creditos >= requeridos ? 'Cumplido' : `${creditos} de ${requeridos} créditos`;
    }

    // Actualiza las casillas de bloque (marcada, a medias) y las cuentas sin
    // volver a pintar la lista, para que el foco se quede donde estaba.
    function actualizarBloques() {
        const plan = getPlan(state.selectedPlanId);
        ui.coursesChecklist.querySelectorAll('[data-bloque-todo]').forEach(casilla => {
            const block = plan.blocks.find(b => b.id === casilla.dataset.bloqueTodo);
            const { hechos, total } = avanceBloque(block);
            casilla.checked = hechos === total;
            casilla.indeterminate = hechos > 0 && hechos < total;
            const cuenta = ui.coursesChecklist.querySelector(`[data-cuenta="b-${block.id}"]`);
            if (cuenta) cuenta.textContent = `${hechos} de ${total}`;
        });
        ui.coursesChecklist.querySelectorAll('.bloque--electiva').forEach(sec => {
            const codigos = Array.from(sec.querySelectorAll('[data-course-code]')).map(i => i.dataset.courseCode);
            const creditos = codigos.filter(c => state.approvedCourses.has(c)).reduce((t, c) => t + getCourse(c).credits, 0);
            sec.querySelector('.bloque__cuenta').textContent = textoGrupo(creditos, Number(sec.dataset.requeridos));
        });
        ui.coursesChecklist.querySelectorAll('input[data-course-code]').forEach(i => { i.checked = state.approvedCourses.has(i.dataset.courseCode); });
        if (state.primerUso) {
            const n = state.approvedCourses.size;
            document.getElementById('primer-uso-cuenta').textContent = n === 0
                ? 'Si todavía no aprobaste ningún curso, sigue sin marcar nada.'
                : `Marcaste ${n} ${n === 1 ? 'curso' : 'cursos'}.`;
        }
    }

    function renderCurriculumMap(plan) {
        let html = '';
        plan.blocks.forEach(block => {
            const cursos = block.courses
                .map(info => ({ course: getCourse(info.courseCode), estado: getCourseStatus(info.courseCode, state.selectedPlanId) }))
                .filter(c => state.curriculumFilter[c.estado]);
            if (!cursos.length) return;
            html += `<section class="malla__bloque">
                        <h3 class="malla__titulo">${block.name}</h3>
                        <ul class="malla__cursos">${cursos.map(({ course, estado }) => `<li>
                            <button type="button" class="course-card tarjeta tarjeta--${estado}" data-course-code="${course.code}">
                                <span class="tarjeta__estado">${etiquetaEstado(estado)}</span>
                                <span class="tarjeta__nombre">${course.name}</span>
                                <span class="tarjeta__codigo">${course.code}</span>
                            </button>
                        </li>`).join('')}</ul>
                    </section>`;
        });
        ui.curriculumMap.innerHTML = html || `<p class="vacio">No hay cursos para mostrar: elige al menos un estado en «Mostrar».</p>`;
    }

    // El enlace del formulario y las fechas de matrícula están en curriculumdb.json → matricula.
    const FORMULARIO_AUTORIZACION = (DB.matricula && DB.matricula.formularioAutorizacion) || '';
    const clavePeriodo = p => `${p.anio}-${p.cuatrimestre}`;
    const mismoPeriodo = (a, b) => a.anio === b.anio && a.cuatrimestre === b.cuatrimestre;

    // Las próximas cuatro matrículas, para elegir el periodo.
    function renderPeriodos() {
        let p = PlanificadorLogica.proximaMatricula();
        let html = '';
        for (let k = 0; k < 4; k++) {
            html += `<option value="${clavePeriodo(p)}"${mismoPeriodo(p, state.periodo) ? ' selected' : ''}>${PlanificadorLogica.nombrePeriodo(p)}</option>`;
            p = PlanificadorLogica.siguientePeriodo(p);
        }
        ui.periodoSelect.innerHTML = html;
    }

    // «Tu matrícula»: qué llevar en el periodo, en orden de prioridad (js/logica.js).
    function renderMatricula() {
        const plan = state.selectedPlanId;
        const recs = logica.recomendar(plan, state.approvedCourses, state.periodo);
        const prioridad = recs.filter(r => r.prioritario);
        const otros = recs.filter(r => !r.prioritario && !r.electiva);
        const electivas = recs.filter(r => r.electiva);
        const esLaProxima = mismoPeriodo(state.periodo, PlanificadorLogica.proximaMatricula());
        document.querySelector('.matricula__titulo').textContent = esLaProxima ? 'Tu próxima matrícula' : 'Tu matrícula';
        let posicion = 0;

        const creditos = lista => lista.reduce((t, r) => t + r.curso.credits, 0);
        const resumen = lista => `${lista.length} ${lista.length === 1 ? 'curso' : 'cursos'} · ${creditos(lista)} créditos`;
        const tarjeta = (r, seccion) => {
            const c = r.curso;
            posicion++;
            // Si la razón ya dice cuándo se ofrece, no se repite.
            const ofertaEnRazon = r.razones.some(t => t.startsWith(r.oferta));
            const orientaciones = c.orientaciones === false ? ''
                : ` · <a href="${getSyllabusUrl(c.code, c.availability)}" target="_blank" rel="noopener">Orientaciones</a>`;
            return `<li class="rec rec--${seccion}">
                <button type="button" class="course-card rec__nombre" data-course-code="${c.code}" data-seccion="${seccion}" data-posicion="${posicion}">${c.name}</button>
                ${r.razones.length ? `<p class="rec__razon">${r.razones.join(' ')}</p>` : ''}
                <p class="rec__datos">${c.code} · ${c.credits} créditos${ofertaEnRazon ? '' : ` · ${r.oferta}`}${orientaciones}</p>
            </li>`;
        };

        let html = '';
        const fechas = PlanificadorLogica.fechasMatricula(DB, state.periodo);
        const aviso = fechas ? PlanificadorLogica.avisoFechas(fechas) : null;
        if (aviso) html += `<p class="matricula__fechas">${aviso.texto}</p>`;
        if (!esLaProxima) {
            html += '<p class="matricula__nota">Para un periodo posterior, supone que no llevas ningún curso antes.</p>';
        }
        if (state.approvedCourses.size === 0) {
            html += `<div class="aviso">
                <p><strong>¿Ya aprobaste cursos?</strong> Márcalos en «Mi avance» y te diremos qué te conviene matricular. Mientras tanto, esto es lo que se lleva al empezar la carrera.</p>
                <button type="button" class="boton" data-ir-pestana="avance">Marcar mis cursos</button>
            </div>`;
        }

        if (!recs.length) {
            const todo = getAllCoursesInPlan(plan).filter(c => !logica.electivaDelCurso(c.code, plan).isElective)
                .every(c => state.approvedCourses.has(c.code));
            html += `<p class="vacio">${todo
                ? 'Ya aprobaste todos los cursos obligatorios de tu plan.'
                : `En el ${PlanificadorLogica.nombrePeriodo(state.periodo)} no se ofrece ningún curso que puedas llevar. Prueba con otro periodo.`}</p>`;
            ui.matricula.innerHTML = html;
            return;
        }

        if (prioridad.length) {
            html += `<section class="matricula__seccion" aria-labelledby="mat-prioridad">
                <h3 id="mat-prioridad" class="matricula__subtitulo">Prioridad <span>${resumen(prioridad)}</span></h3>
                <p class="matricula__explica">Llévalos ahora: si los dejas para después, se atrasa tu carrera. <a href="ayuda/#matricula" data-ayuda="matricula">¿Cómo se decide?</a></p>
                <ul class="recs">${prioridad.map(r => tarjeta(r, 'prioridad')).join('')}</ul>
            </section>`;
        }
        if (otros.length) {
            html += `<section class="matricula__seccion" aria-labelledby="mat-otros">
                <h3 id="mat-otros" class="matricula__subtitulo">${prioridad.length ? 'También puedes llevar' : 'Puedes llevar'} <span>${resumen(otros)}</span></h3>
                <ul class="recs recs--compacta">${otros.map(r => tarjeta(r, 'tambien')).join('')}</ul>
            </section>`;
        }
        // Un solo recordatorio del formulario de autorización (decisión del editor).
        if (FORMULARIO_AUTORIZACION && recs.some(r => r.autorizacion && !r.electiva)) {
            const cuando = aviso && aviso.antes ? `Antes del ${aviso.inicio}` : 'Antes de matricular';
            html += `<div class="aviso aviso--autorizacion">
                <p><strong>${cuando}:</strong> si vas a llevar cursos con requisitos, llena el formulario de autorización de la carrera; sin él, el sistema de matrícula no te dejará reservarlos.</p>
                <a class="boton" href="${FORMULARIO_AUTORIZACION}" target="_blank" rel="noopener" data-autorizacion>${icono('formulario')}Formulario de autorización</a>
            </div>`;
        }
        if (electivas.length) {
            const grupos = getElectiveCoursesGroupedByName(plan);
            const porGrupo = {};
            electivas.forEach(r => { (porGrupo[r.grupo] = porGrupo[r.grupo] || []).push(r); });
            html += `<section class="matricula__seccion" aria-labelledby="mat-electivas">
                <h3 id="mat-electivas" class="matricula__subtitulo">Electivas <span>${Object.keys(porGrupo).length} ${Object.keys(porGrupo).length === 1 ? 'grupo' : 'grupos'} por completar</span></h3>
                <div class="grupos">${Object.entries(porGrupo).map(([grupo, lista]) => `<details class="grupo">
                    <summary>${icono('desplegar', 'grupo__flecha')}<span>${grupo} <span class="grupo__datos">· ${grupos[grupo] ? grupos[grupo].creditsRequired : ''} créditos · ${lista.length} ${lista.length === 1 ? 'opción' : 'opciones'}</span></span></summary>
                    <ul class="recs recs--compacta">${lista.map(r => tarjeta(r, 'electiva')).join('')}</ul>
                </details>`).join('')}</div>
            </section>`;
        }
        ui.matricula.innerHTML = html;
    }

    function handlePeriodoChange() {
        const [anio, cuatrimestre] = ui.periodoSelect.value.split('-').map(Number);
        state.periodo = { anio, cuatrimestre };
        evento('planificador_periodo', { categoria: ui.periodoSelect.value, plan: state.selectedPlanId });
        renderMatricula();
    }

    function renderCredentialsProgress() {
        const allCredentialStatuses = getAllCredentialStatuses();
        const ids = Object.keys(DB.credentials);
        const completas = ids.filter(id => (allCredentialStatuses[id] || {}).met).length;
        document.getElementById('credenciales-resumen').textContent = `· ${completas} de ${ids.length} completas`;
        ui.credentialsProgress.innerHTML = ids.map(credId => {
            const status = allCredentialStatuses[credId] || checkCredentialStatus(credId, new Map(), allCredentialStatuses);
            const credential = DB.credentials[credId];
            const avance = Math.round(status.progress);
            return `<li>
                <button type="button" data-credential-id="${credId}" class="credencial credential-item">
                    <span class="credencial__fila">
                        <span class="credencial__nombre">${credential.name}${credential.nivel ? ` <span class="credencial__nivel">· ${credential.nivel}</span>` : ''}</span>
                        <span class="credencial__estado">${status.met ? 'Completada' : `${avance} %`}</span>
                    </span>
                    ${status.met ? '' : `<span class="credencial__falta">Te falta: ${status.details.filter(d => d.falta).map(d => d.falta).join(', ')}</span>`}
                    <span class="barra" aria-hidden="true"><span class="barra__relleno${status.met ? ' barra__relleno--lista' : ''}" style="width: ${status.progress}%"></span></span>
                </button>
            </li>`;
        }).join('');
    }

    function abrirDialogo(dialogo) {
        if (dialogo.open) return;
        if (typeof dialogo.showModal === 'function') dialogo.showModal();
        else dialogo.setAttribute('open', '');
    }

    function cerrarDialogo(dialogo) {
        if (typeof dialogo.close === 'function') dialogo.close();
        else dialogo.removeAttribute('open');
    }

    // Un curso de la lista de la ficha: un botón que abre su propia ficha.
    function enlaceCurso(codigo, extra) {
        const c = getCourse(codigo);
        return `<button type="button" class="ficha__curso" data-abrir-curso="${codigo}">${c.name} <span class="ficha__codigo">${codigo}</span>${extra || ''}</button>`;
    }

    function openCourseModal(courseCode) {
        const course = getCourse(courseCode);
        const plan = state.selectedPlanId;
        const estado = getCourseStatus(course.code, plan);
        const prerequisites = checkPrerequisites(course.code, plan);
        const camino = logica.cursosQueDependen(course.code, plan, new Set());

        ui.courseModal.name.textContent = course.name;
        ui.courseModal.code.textContent = course.code;
        const aprobado = state.approvedCourses.has(course.code);
        const aprobar = document.getElementById('modal-course-aprobar');
        aprobar.setAttribute('aria-pressed', aprobado);
        aprobar.dataset.curso = course.code;
        aprobar.innerHTML = aprobado ? `${icono('si')}Aprobado` : 'Marcar como aprobado';
        ui.courseModal.state.className = `estado estado--${estado}`;
        ui.courseModal.state.innerHTML = etiquetaEstado(estado);
        ui.courseModal.availability.textContent = PlanificadorLogica.textoOferta(course.availability);
        // Algunos cursos (el TFG) no tienen orientaciones académicas: sin enlace.
        ui.courseModal.syllabusLink.classList.toggle('hidden', course.orientaciones === false);
        ui.courseModal.syllabusLink.href = getSyllabusUrl(course.code, course.availability);
        ui.courseModal.credits.textContent = course.credits;
        ui.courseModal.level.textContent = course.level.toLowerCase();
        ui.courseModal.chair.textContent = course.chair ? `Cátedra de ${course.chair}` : 'Cátedra sin confirmar';

        // Prerrequisitos: ✓ aprobado o ✗ pendiente, en tono neutro.
        const pendiente = '<span class="visualmente-oculto"> (pendiente)</span>';
        const listo = '<span class="visualmente-oculto"> (aprobado)</span>';
        const req = logica.plan(plan).blocks.flatMap(b => b.courses).find(c => c.courseCode === course.code);
        const tipo = req && req.prerequisites ? req.prerequisites.type : 'none';
        if (tipo === 'courses') {
            ui.courseModal.prerequisites.innerHTML = req.prerequisites.courses.map(codigo => {
                const ok = state.approvedCourses.has(codigo);
                return `<li class="ficha__requisito${ok ? ' ficha__requisito--ok' : ''}">${icono(ok ? 'si' : 'no')}${enlaceCurso(codigo, ok ? listo : pendiente)}</li>`;
            }).join('');
        } else {
            const d = prerequisites.details[0];
            ui.courseModal.prerequisites.innerHTML = tipo === 'none'
                ? '<li class="ficha__nada">No tiene prerrequisitos.</li>'
                : `<li class="ficha__requisito${d.met ? ' ficha__requisito--ok' : ''}">${icono(d.met ? 'si' : 'no')}<span>${d.text}${d.met ? listo : pendiente}</span></li>`;
        }

        // Cursos que dependen de este (directa o indirectamente), plegados.
        ui.courseModal.unlocksTitle.textContent = camino.length === 0
            ? 'No es prerrequisito de otros cursos'
            : camino.length === 1 ? 'Abre el camino a 1 curso' : `Abre el camino a ${camino.length} cursos`;
        const orden = getAllCoursesInPlan(plan).map(c => c.code);
        ui.courseModal.unlocks.innerHTML = camino
            .sort((a, b) => orden.indexOf(a) - orden.indexOf(b))
            .map(codigo => `<li>${enlaceCurso(codigo)}</li>`).join('');
        ui.courseModal.unlocksBox.open = false;
        ui.courseModal.unlocksBox.classList.toggle('ficha__plegable--vacio', camino.length === 0);
        ui.courseModal.unlocksBox.querySelector('summary').tabIndex = camino.length === 0 ? -1 : 0;

        abrirDialogo(ui.courseModal.el);
        ui.courseModal.el.querySelector('.ficha').scrollTop = 0;
    }

    function closeCourseModal() {
        cerrarDialogo(ui.courseModal.el);
    }

    function openCredentialModal(credentialId) {
        const credential = DB.credentials[credentialId];
        const allStatuses = getAllCredentialStatuses();
        const status = allStatuses[credentialId] || checkCredentialStatus(credentialId, new Map(), allStatuses);
        const marca = met => `${icono(met ? 'si' : 'no')}<span class="visualmente-oculto">${met ? 'Cumplido: ' : 'Pendiente: '}</span>`;

        ui.credentialModal.name.textContent = `${credential.name}${credential.nivel ? ` · ${credential.nivel}` : ''}`;
        const descripcion = credential.descripcion ? `<p class="credencial-reglas__descripcion">${credential.descripcion}</p>` : '';
        const avance = `<p class="credencial-reglas__avance">${status.met ? 'Completada.' : `Llevas el ${Math.round(status.progress)} %.`}</p>`;
        ui.credentialModal.rules.innerHTML = `${descripcion}${avance}<h4 class="ficha__subtitulo">Requisitos</h4><ul class="ficha__lista">${status.details.map(detail => `
            <li class="ficha__regla">
                <p class="ficha__requisito${detail.met ? ' ficha__requisito--ok' : ''}">${marca(detail.met)}<span>${detail.text}</span></p>
                ${detail.subDetails && detail.subDetails.length ? `<ul class="ficha__sublista">${detail.subDetails.map(sub =>
                    `<li class="ficha__requisito${sub.met ? ' ficha__requisito--ok' : ''}">${marca(sub.met)}<span>${sub.text}</span></li>`).join('')}</ul>` : ''}
            </li>`).join('')}</ul>`;
        abrirDialogo(ui.credentialModal.el);
    }

    function closeCredentialModal() {
        cerrarDialogo(ui.credentialModal.el);
    }

    function openConfirmModal() {
        abrirDialogo(ui.confirmModal.el);
    }

    function closeConfirmModal() {
        cerrarDialogo(ui.confirmModal.el);
    }

    /*
     * «¿Cuál es mi plan?»: si hay un plan de bachillerato que vence («vence» en
     * curriculumdb.json) y otro nuevo, explica a quién le corresponde cada uno,
     * pregunta si te gradúas antes de que venza y muestra en qué se diferencian.
     */
    function renderAyudaPlan() {
        const caja = document.getElementById('ayuda-plan');
        const viejo = DB.programs.find(p => p.vence && p.degree === 'Bachillerato');
        const nuevo = DB.programs.find(p => !p.vence && p.degree === 'Bachillerato');
        const lic = DB.programs.find(p => p.degree === 'Licenciatura');
        if (!viejo || !nuevo) return;
        const nombre = p => `${p.name} (${p.degree})`;
        const lista = cursos => cursos.map(c => `${c.name} <span class="ficha__codigo">${c.code}</span>`).join(', ');
        const dif = logica.diferenciasObligatorias(viejo.id, nuevo.id);
        const vencio = new Date().getFullYear() > viejo.vence;
        const creditosViejo = logica.creditosDelPlan(viejo.id);
        const creditosNuevo = logica.creditosDelPlan(nuevo.id);
        document.getElementById('ayuda-plan-contenido').innerHTML = `
            <p>El plan <strong>${viejo.name}</strong> ${vencio ? 'venció' : 'vence'} en ${viejo.vence}: a partir de ${viejo.vence + 1} solo existe el <strong>${nuevo.name}</strong>. Si te gradúas de bachillerato en ${viejo.vence} o antes, puedes seguir en el de transición; si no, te corresponde el nuevo.${lic ? ` Si ya tienes el bachillerato, elige <strong>${lic.name}</strong>.` : ''}</p>
            ${vencio ? '' : `<p class="ayuda-plan__pregunta">¿Te gradúas de bachillerato en ${viejo.vence} o antes?</p>
            <div class="ayuda-plan__botones">
                <button type="button" class="boton" data-elegir-plan="${viejo.id}" data-respuesta="si">Sí: ${viejo.name}</button>
                <button type="button" class="boton" data-elegir-plan="${nuevo.id}" data-respuesta="no">No: ${nuevo.name}</button>
            </div>`}
            <p class="ayuda-plan__dif"><strong>En qué cambian.</strong> ${creditosViejo === creditosNuevo ? `Los dos suman ${creditosViejo} créditos.` : `El de transición suma ${creditosViejo} créditos y el nuevo, ${creditosNuevo}.`}${dif.soloA.length ? ` Solo el de transición pide ${lista(dif.soloA)}.` : ''}${dif.soloB.length ? ` Solo el nuevo pide ${lista(dif.soloB)}.` : ''} El resto de los cursos es el mismo, con cambios en el orden y en algunas dependencias.</p>`;
        caja.dataset.lista = '1';
        caja.hidden = state.approvedCourses.size > 0;
        caja.addEventListener('click', e => {
            const boton = e.target.closest('[data-elegir-plan]');
            if (!boton) return;
            evento('planificador_ayuda_plan', { accion: boton.dataset.respuesta, plan: boton.dataset.elegirPlan });
            if (ui.planSelect.value !== boton.dataset.elegirPlan) {
                ui.planSelect.value = boton.dataset.elegirPlan;
                handlePlanChange({ target: ui.planSelect });
            }
            caja.open = false;
            ui.planSelect.focus();
        });
    }

    function handlePlanChange(e) {
        
        // Save current program state before switching
        if (state.selectedPlanId) {
            saveState();
        }
        
        // Switch to new program
        const oldPlanId = state.selectedPlanId;
        state.selectedPlanId = e.target.value;
        evento('planificador_plan', { plan: state.selectedPlanId });
        
        // Load state for the new program
        loadProgramState(state.selectedPlanId);
        
        // Restore UI state after loading program state
        restoreUIState();
        
        renderAll();
    }

    function marcarCurso(codigo, aprobado) {
        if (aprobado) {
            state.approvedCourses.add(codigo);
            state.globalApprovedCourses.add(codigo);
        } else {
            state.approvedCourses.delete(codigo);
            state.globalApprovedCourses.delete(codigo);
        }
    }

    function handleCourseCheck(e) {
        if (e.target.type !== 'checkbox') return;
        const bloqueId = e.target.dataset.bloqueTodo;
        if (bloqueId) {
            // «Aprobé todo el bloque»: marca o desmarca todos sus cursos.
            const block = getPlan(state.selectedPlanId).blocks.find(b => b.id === bloqueId);
            block.courses.forEach(c => marcarCurso(c.courseCode, e.target.checked));
            evento('planificador_curso', { accion: e.target.checked ? 'marcar_bloque' : 'desmarcar_bloque', plan: state.selectedPlanId, total: state.approvedCourses.size }, 'bloque-' + e.target.checked);
        } else if (e.target.dataset.courseCode) {
            marcarCurso(e.target.dataset.courseCode, e.target.checked);
            const accion = e.target.checked ? 'marcar' : 'desmarcar';
            evento('planificador_curso', { accion, plan: state.selectedPlanId, total: state.approvedCourses.size }, 'curso-' + accion);
        } else {
            return;
        }
        actualizarBloques();
        renderAll({ sinLista: true });
    }

    function handleChecklistClick(e) {
        const boton = e.target.closest('[data-ver-bloque]');
        if (!boton) return;
        const id = boton.dataset.verBloque;
        const abierto = boton.getAttribute('aria-expanded') !== 'true';
        state.bloquesAbiertos.set(id, abierto);
        boton.setAttribute('aria-expanded', abierto);
        document.getElementById(`lista-${id}`).hidden = !abierto;
    }

    function handleBusqueda(e) {
        state.busqueda = e.target.value;
        renderCourseChecklist(getPlan(state.selectedPlanId));
        if (state.busqueda.trim().length >= 3) evento('planificador_buscar', { plan: state.selectedPlanId }, 'buscar');
    }

    // Primer uso: paso 1 (plan) → paso 2 (cursos aprobados) → «Tu matrícula».
    function primerUsoPaso(paso) {
        const raiz = document.documentElement;
        raiz.classList.toggle('primer-uso--1', paso === 1);
        raiz.classList.toggle('primer-uso--2', paso === 2);
        document.getElementById('primer-uso').hidden = !paso;
        document.getElementById('primer-uso-siguiente').hidden = paso !== 1;
        document.getElementById('primer-uso-fin').hidden = paso !== 2;
        if (paso === 1) return;
        const titulo = document.getElementById('primer-uso-titulo');
        if (paso === 2) {
            document.getElementById('primer-uso-paso').textContent = 'Paso 2 de 2';
            titulo.textContent = 'Marca los cursos que ya aprobaste';
            document.getElementById('primer-uso-texto').textContent = `Plan: ${ui.planSelect.selectedOptions[0].textContent}. Si aprobaste un bloque completo, marca su casilla; para marcar cursos sueltos, abre el bloque con la flecha o búscalos por nombre.`;
            actualizarBloques();
            evento('planificador_primer_uso', { accion: 'paso2', plan: state.selectedPlanId });
            titulo.focus();
            scrollTo(0, 0);
        }
    }

    function terminarPrimerUso() {
        state.primerUso = false;
        primerUsoPaso(0);
        evento('planificador_primer_uso', { accion: 'fin', plan: state.selectedPlanId, total: state.approvedCourses.size });
        mostrarPestana(document.getElementById('pestana-matricula'));
        saveState();
        renderAll();
        document.querySelector('.planificador__pestanas').scrollIntoView();
        document.getElementById('pestana-matricula').focus();
    }

    // Pestañas accesibles (patrón tablist de WAI-ARIA): solo la elegida
    // está en el orden de tabulación; las flechas, Inicio y Fin cambian de pestaña.
    function mostrarPestana(tab) {
        state.activeTab = tab.dataset.tab;
        ui.tabs.forEach(t => {
            const activa = t === tab;
            t.setAttribute('aria-selected', activa ? 'true' : 'false');
            t.tabIndex = activa ? 0 : -1;
        });
        ui.tabPanes.forEach(p => p.classList.toggle('hidden', p.id !== `${state.activeTab}-tab`));
    }

    function elegirPestana(tab) {
        if (tab.dataset.tab === state.activeTab) return;
        mostrarPestana(tab);
        evento('planificador_pestana', { pestana: state.activeTab, plan: state.selectedPlanId });
        saveState(); // Save state when tab changes
    }

    function handleTabClick(e) {
        const tab = e.target.closest('.tab-btn');
        if (tab) elegirPestana(tab);
    }

    function handleTabKeydown(e) {
        const lista = Array.from(ui.tabs);
        const i = lista.indexOf(e.target.closest('.tab-btn'));
        if (i < 0) return;
        let destino = null;
        if (e.key === 'ArrowRight') destino = (i + 1) % lista.length;
        else if (e.key === 'ArrowLeft') destino = (i - 1 + lista.length) % lista.length;
        else if (e.key === 'Home') destino = 0;
        else if (e.key === 'End') destino = lista.length - 1;
        if (destino === null) return;
        e.preventDefault();
        lista[destino].focus();
        elegirPestana(lista[destino]);
    }
    
    function clearAllCourses() {
        openConfirmModal();
    }

    function confirmReset() {
        evento('planificador_reiniciar', { plan: state.selectedPlanId, total: state.globalApprovedCourses.size });
        state.approvedCourses.clear();
        state.globalApprovedCourses.clear();
        state.cachedCredentialStatuses = null; // Clear cache
        saveState(); // Save the cleared state
        renderAll();
        closeConfirmModal();
    }

    function handleStatusFilterChange(e) {
        const casilla = e.target.closest('.status-filter');
        if (!casilla) return;
        state.curriculumFilter[casilla.dataset.status] = casilla.checked;
        saveState();
        if (state.selectedPlanId) renderCurriculumMap(getPlan(state.selectedPlanId));
    }

    /*
     * Llevar el avance a otro dispositivo (#136): un enlace con #avance=… o un
     * archivo de respaldo. Antes de reemplazar un avance existente se pregunta,
     * y después se puede deshacer.
     */
    let avanceAnterior = null;
    let avancePendiente = null;
    const nombrePlan = id => { const p = getPlan(id); return p ? p.name : id; };
    const cursos = n => `${n} ${n === 1 ? 'curso' : 'cursos'}`;

    function enlaceAvance() {
        return `${location.origin}${location.pathname}#avance=${PlanificadorLogica.codificarAvance(state.selectedPlanId, state.globalApprovedCourses)}`;
    }

    function avisoLlevar(texto) {
        document.getElementById('llevar-estado').textContent = texto;
    }

    function aplicarAvance(avance, origen) {
        avanceAnterior = {
            plan: state.selectedPlanId,
            global: Array.from(state.globalApprovedCourses),
            programas: localStorage.getItem('academicPlannerPrograms')
        };
        // Los cursos de cada plan salen del conjunto global al elegirlo.
        const programas = JSON.parse(localStorage.getItem('academicPlannerPrograms') || '{}');
        Object.values(programas).forEach(p => { p.approvedCourses = []; });
        localStorage.setItem('academicPlannerPrograms', JSON.stringify(programas));
        state.globalApprovedCourses = new Set(avance.codigos);
        cambiarAPlan(avance.plan);
        state.primerUso = false;
        primerUsoPaso(0);
        document.getElementById('aviso-avance-texto').textContent =
            `Se cargó tu avance: ${cursos(avance.codigos.length)} aprobados, ${nombrePlan(avance.plan)}.`;
        document.getElementById('aviso-avance').hidden = false;
        evento('planificador_llevar', { accion: origen, total: avance.codigos.length, plan: avance.plan });
    }

    function deshacerAvance() {
        if (!avanceAnterior) return;
        localStorage.setItem('academicPlannerPrograms', avanceAnterior.programas || '{}');
        state.globalApprovedCourses = new Set(avanceAnterior.global);
        cambiarAPlan(avanceAnterior.plan);
        avanceAnterior = null;
        document.getElementById('aviso-avance-texto').textContent = 'Listo: volviste a tu avance anterior.';
        document.querySelector('#aviso-avance [data-llevar="deshacer"]').hidden = true;
        evento('planificador_llevar', { accion: 'deshacer', plan: state.selectedPlanId });
    }

    function cambiarAPlan(planId) {
        state.selectedPlanId = planId;
        ui.planSelect.value = planId;
        loadProgramState(planId);
        restoreUIState();
        renderAll();
    }

    // Si ya hay un avance distinto en este navegador, se pregunta antes.
    function ofrecerAvance(avance, origen) {
        document.querySelector('#aviso-avance [data-llevar="deshacer"]').hidden = false;
        const actual = state.globalApprovedCourses;
        const igual = actual.size === avance.codigos.length && avance.codigos.every(c => actual.has(c)) && avance.plan === state.selectedPlanId;
        if (igual) return;
        if (actual.size === 0) { aplicarAvance(avance, origen); return; }
        avancePendiente = { avance, origen };
        document.getElementById('importar-texto').textContent =
            `En este navegador tienes ${cursos(actual.size)} ${actual.size === 1 ? 'marcado' : 'marcados'} (${nombrePlan(state.selectedPlanId)}). ` +
            `El ${origen === 'cargar_archivo' ? 'respaldo' : 'enlace'} trae ${cursos(avance.codigos.length)} (${nombrePlan(avance.plan)}). ` +
            'Si lo reemplazas, podrás deshacerlo.';
        abrirDialogo(document.getElementById('importar-modal'));
    }

    function avanceDelEnlace() {
        const m = /[#&]avance=([^&]*)/.exec(location.hash);
        if (!m) return null;
        // Quita #avance= de la dirección: así no se vuelve a cargar al recargar.
        history.replaceState(null, '', location.pathname + location.search);
        return PlanificadorLogica.leerAvance(decodeURIComponent(m[1]), DB);
    }

    function handleLlevar(e) {
        const boton = e.target.closest('[data-llevar]');
        if (boton) {
            const accion = boton.dataset.llevar;
            if (accion === 'copiar') {
                const enlace = enlaceAvance();
                (navigator.clipboard ? navigator.clipboard.writeText(enlace) : Promise.reject())
                    .then(() => avisoLlevar(`Enlace copiado (${cursos(state.globalApprovedCourses.size)}). Ábrelo en tu otro dispositivo.`))
                    .catch(() => { window.prompt('Copia este enlace:', enlace); });
                evento('planificador_llevar', { accion: 'copiar', total: state.globalApprovedCourses.size }, 'llevar-copiar');
            } else if (accion === 'compartir') {
                navigator.share({ title: 'Mi avance en el Planificador', url: enlaceAvance() }).catch(() => {});
                evento('planificador_llevar', { accion: 'compartir', total: state.globalApprovedCourses.size }, 'llevar-compartir');
            } else if (accion === 'descargar') {
                const datos = {
                    planificador: 'asoesem.org/recursos/planificador',
                    version: 1,
                    fecha: new Date().toISOString().slice(0, 10),
                    avance: PlanificadorLogica.codificarAvance(state.selectedPlanId, state.globalApprovedCourses)
                };
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' }));
                a.download = `planificador-avance-${datos.fecha}.json`;
                document.body.appendChild(a);
                a.click();
                setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
                avisoLlevar('Respaldo descargado.');
                evento('planificador_llevar', { accion: 'descargar', total: state.globalApprovedCourses.size }, 'llevar-descargar');
            } else if (accion === 'deshacer') {
                deshacerAvance();
            }
        }
        const importar = e.target.closest('[data-importar]');
        if (importar) {
            cerrarDialogo(document.getElementById('importar-modal'));
            if (importar.dataset.importar === 'reemplazar' && avancePendiente) {
                aplicarAvance(avancePendiente.avance, avancePendiente.origen);
            }
            avancePendiente = null;
        }
    }

    function handleRespaldo(e) {
        const archivo = e.target.files && e.target.files[0];
        if (!archivo) return;
        archivo.text().then(texto => {
            let avance = null;
            try { avance = PlanificadorLogica.leerAvance(JSON.parse(texto).avance, DB); } catch (err) { avance = null; }
            if (avance) ofrecerAvance(avance, 'cargar_archivo');
            else avisoLlevar('Ese archivo no es un respaldo del Planificador.');
        });
        e.target.value = '';
    }

    function init() {
        loadState();

        DB.programs.forEach(program => {
            const option = document.createElement('option');
            option.value = program.id;
            option.textContent = `${program.name} (${program.degree})`;
            ui.planSelect.appendChild(option);
        });

        if (state.selectedPlanId) {
            ui.planSelect.value = state.selectedPlanId;
        } else {
            state.selectedPlanId = DB.programs[0].id;
            ui.planSelect.value = state.selectedPlanId;
        }

        ui.planSelect.addEventListener('change', handlePlanChange);
        renderAyudaPlan();
        ui.coursesChecklist.addEventListener('change', handleCourseCheck);
        ui.coursesChecklist.addEventListener('click', handleChecklistClick);
        document.getElementById('buscar-curso').addEventListener('input', handleBusqueda);
        document.addEventListener('click', e => {
            const paso = e.target.closest('[data-primer-uso]');
            if (paso) paso.dataset.primerUso === 'paso2' ? primerUsoPaso(2) : terminarPrimerUso();
        });
        ui.appBody.addEventListener('click', handleTabClick);
        ui.tabList.addEventListener('keydown', handleTabKeydown);
        renderPeriodos();
        ui.periodoSelect.addEventListener('change', handlePeriodoChange);
        
        // Íconos de las piezas fijas de la página
        document.querySelectorAll('[data-icono]').forEach(el => { el.innerHTML = icono(el.dataset.icono); });

        // Filtro de estados de la malla
        ui.statusFilters.forEach(casilla => casilla.addEventListener('change', handleStatusFilterChange));
        
        document.body.addEventListener('click', (e) => {
            const courseCard = e.target.closest('.course-card');
            if(courseCard) {
                const codigo = courseCard.dataset.courseCode;
                const enMatricula = !!courseCard.closest('#matricula-tab');
                evento('planificador_ficha', {
                    curso: codigo,
                    estado: ESTADOS[getCourseStatus(codigo, state.selectedPlanId)],
                    origen: enMatricula ? 'matricula' : 'malla',
                    plan: state.selectedPlanId
                });
                if (enMatricula) {
                    evento('planificador_recomendacion', {
                        curso: codigo,
                        categoria: courseCard.dataset.seccion,
                        posicion: Number(courseCard.dataset.posicion),
                        plan: state.selectedPlanId
                    });
                }
                openCourseModal(codigo);
            }

            // Un prerrequisito o un curso que abre, dentro de la ficha: abre su ficha.
            const otroCurso = e.target.closest('[data-abrir-curso]');
            if (otroCurso) {
                const codigo = otroCurso.dataset.abrirCurso;
                evento('planificador_ficha', {
                    curso: codigo,
                    estado: ESTADOS[getCourseStatus(codigo, state.selectedPlanId)],
                    origen: 'ficha',
                    plan: state.selectedPlanId
                });
                openCourseModal(codigo);
            }

            // «Marcar mis cursos» en «Tu matrícula» lleva a «Mi avance».
            const irA = e.target.closest('[data-ir-pestana]');
            if (irA) {
                const tab = document.querySelector(`.tab-btn[data-tab="${irA.dataset.irPestana}"]`);
                elegirPestana(tab);
                tab.focus();
            }

            const ayuda = e.target.closest('[data-ayuda]');
            if (ayuda) evento('planificador_ayuda', { origen: ayuda.dataset.ayuda, plan: state.selectedPlanId });

            if (e.target.closest('[data-autorizacion]')) {
                evento('planificador_autorizacion', { plan: state.selectedPlanId });
            }

            const credentialItem = e.target.closest('.credential-item');
            if(credentialItem) {
                evento('planificador_credencial', { categoria: credentialItem.dataset.credentialId, plan: state.selectedPlanId });
                openCredentialModal(credentialItem.dataset.credentialId);
            }

            const enlace = e.target.closest('a[href]');
            if (enlace && (enlace.closest('#course-modal') || enlace.closest('#matricula-tab'))) {
                const orientaciones = enlace.href.match(/orientacionesacademicas\.uned\.ac\.cr\/documentos\/\d{5}(\d{5})\.pdf/);
                if (orientaciones) {
                    evento('planificador_orientaciones', { curso: orientaciones[1], origen: enlace.closest('#matricula-tab') ? 'matricula' : 'ficha', plan: state.selectedPlanId });
                }
            }
        });
        
        ui.courseModal.closeBtn.addEventListener('click', closeCourseModal);
        // Marcar o desmarcar desde la ficha (en la malla y en «Tu matrícula»).
        document.getElementById('modal-course-aprobar').addEventListener('click', e => {
            const codigo = e.currentTarget.dataset.curso;
            const aprobado = !state.approvedCourses.has(codigo);
            marcarCurso(codigo, aprobado);
            evento('planificador_curso', { accion: aprobado ? 'marcar_ficha' : 'desmarcar_ficha', plan: state.selectedPlanId, total: state.approvedCourses.size }, 'ficha-' + aprobado);
            renderAll();
            openCourseModal(codigo);
        });
        ui.courseModal.el.addEventListener('click', (e) => { if(e.target === ui.courseModal.el) closeCourseModal()});
        
        ui.credentialModal.closeBtn.addEventListener('click', closeCredentialModal);
        ui.credentialModal.el.addEventListener('click', (e) => { if(e.target === ui.credentialModal.el) closeCredentialModal()});
        
        ui.confirmModal.cancelBtn.addEventListener('click', closeConfirmModal);
        ui.confirmModal.confirmBtn.addEventListener('click', confirmReset);
        ui.confirmModal.el.addEventListener('click', (e) => { if(e.target === ui.confirmModal.el) closeConfirmModal()});

        renderAll();
        evento('planificador_visita', { plan: state.selectedPlanId, total: state.globalApprovedCourses.size });
        if (state.primerUso) primerUsoPaso(1);

        // Llevar el avance: botones, respaldo y un enlace con #avance=…
        document.addEventListener('click', handleLlevar);
        document.getElementById('cargar-respaldo').addEventListener('change', handleRespaldo);
        if (navigator.share && matchMedia('(pointer: coarse)').matches) {
            document.querySelector('[data-llevar="compartir"]').hidden = false;
        }
        const delEnlace = avanceDelEnlace();
        if (delEnlace) ofrecerAvance(delEnlace, 'cargar_enlace');
        
        // Restore UI state after initial render
        restoreUIState();
        
        // Add reset button event listener after rendering
        const resetButton = document.getElementById('reset-button');
        if (resetButton) {
            resetButton.addEventListener('click', clearAllCourses);
        }
    }

    init();
}
