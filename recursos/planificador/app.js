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
        activeTab: 'avance',
        periodFilter: 'all',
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
        availableCoursesList: document.getElementById('available-courses-list'),
        periodFilterBtns: document.querySelectorAll('.period-btn'),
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
            authorization: document.getElementById('modal-course-authorization'),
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
    let cursoEnFicha = null;

    // Cálculos puros en js/logica.js (probados en _pruebas/); aquí solo se
    // les pasa el estado actual.
    const logica = PlanificadorLogica.crear(DB);
    const getCourse = logica.curso;
    const getPlan = logica.plan;
    const getAllCoursesInPlan = logica.cursosDelPlan;
    const getElectiveCoursesGroupedByName = logica.electivasPorNombre;
    const calculateTotalPlanCredits = logica.creditosDelPlan;
    const getSyllabusUrl = (codigo, disponibilidad) => PlanificadorLogica.urlOrientaciones(codigo, disponibilidad);
    const getAvailabilityText = disponibilidad => PlanificadorLogica.textoDisponibilidad(disponibilidad);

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
            periodFilter: state.periodFilter,
            curriculumFilter: { ...state.curriculumFilter }
        };
        
        // Save program states and selected plan separately
        localStorage.setItem('academicPlannerPrograms', JSON.stringify(allProgramsState));
        localStorage.setItem('academicPlannerSelectedPlan', state.selectedPlanId);
        
        // Save global approved courses separately
        localStorage.setItem('academicPlannerGlobalCourses', JSON.stringify(Array.from(state.globalApprovedCourses)));
        
    }

    function loadState() {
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
                state.activeTab = programState.activeTab || 'avance';
                state.periodFilter = programState.periodFilter || 'all';
                state.curriculumFilter = { ...state.curriculumFilter, ...programState.curriculumFilter };
            }
        }
    }

    function loadProgramState(planId) {
        
        const allProgramsState = JSON.parse(localStorage.getItem('academicPlannerPrograms') || '{}');
        
        if (allProgramsState[planId]) {
            const programState = allProgramsState[planId];
            
            state.approvedCourses = new Set(programState.approvedCourses || []);
            state.activeTab = programState.activeTab || 'avance';
            state.periodFilter = programState.periodFilter || 'all';
            state.curriculumFilter = { 
                approved: false,
                available: true,
                locked: false,
                ...programState.curriculumFilter 
            };
            
        } else {
            // Reset to defaults for new program
            state.approvedCourses = new Set();
            state.activeTab = 'avance';
            state.periodFilter = 'all';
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
        
        // Restore period filter
        ui.periodFilterBtns.forEach(b => {
            b.classList.remove('bg-amber-500', 'text-white');
            b.classList.add('bg-slate-200', 'text-slate-700');
        });
        
        const activePeriodBtn = document.querySelector(`[data-period="${state.periodFilter}"]`);
        if (activePeriodBtn) {
            activePeriodBtn.classList.remove('bg-slate-200', 'text-slate-700');
            activePeriodBtn.classList.add('bg-amber-500', 'text-white');
        }
        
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
        renderAvailableCourses();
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
        ui.stats.percent.textContent = `${porcentaje} %`;
        ui.stats.bar.style.width = `${porcentaje}%`;
    }

    function casillaCurso(course) {
        const marcado = state.approvedCourses.has(course.code) ? ' checked' : '';
        return `<label class="marcar__curso">
                    <input type="checkbox" data-course-code="${course.code}"${marcado}>
                    <span class="marcar__nombre">${course.name}</span>
                    <span class="marcar__codigo">${course.code} · ${course.credits} créditos</span>
                </label>`;
    }

    function renderCourseChecklist(plan) {
        let html = '';
        plan.blocks.forEach(block => {
            if (!block.courses.length) return;
            html += `<fieldset class="marcar__bloque">
                        <legend>${block.name}</legend>
                        <div class="marcar__lista">${block.courses.map(c => casillaCurso(getCourse(c.courseCode))).join('')}</div>
                    </fieldset>`;
        });

        const electivesByName = getElectiveCoursesGroupedByName(state.selectedPlanId);
        const grupos = Object.entries(electivesByName).filter(([, datos]) => datos.courses.length > 0);
        if (grupos.length > 0) {
            html += `<fieldset class="marcar__bloque marcar__bloque--electivas">
                        <legend>Cursos electivos</legend>
                        ${grupos.map(([nombre, datos]) => `<fieldset class="marcar__grupo">
                            <legend>${nombre} <span>· ${datos.creditsRequired} créditos</span></legend>
                            <div class="marcar__lista">${datos.courses.map(casillaCurso).join('')}</div>
                        </fieldset>`).join('')}
                    </fieldset>`;
        }
        ui.coursesChecklist.innerHTML = html;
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

    function renderAvailableCourses() {
        const filteredCourses = logica.cursosDisponibles(state.selectedPlanId, state.approvedCourses, state.periodFilter);
        
        let html = '';
        if (filteredCourses.length === 0) {
            html = `<div class="col-span-full text-center py-12">
                        <ion-icon name="search-outline" class="text-slate-400 text-6xl mb-4"></ion-icon>
                        <p class="text-slate-500 text-lg mb-2">No hay cursos disponibles</p>
                        <p class="text-slate-400 text-sm">No hay cursos que coincidan con el periodo elegido. Prueba con «Todos» o revisa los cursos que marcaste como aprobados.</p>
                    </div>`;
        } else {
            filteredCourses.forEach(course => {
                html += `<div data-course-code="${course.code}" class="course-card cursor-pointer p-4 rounded-lg border border-slate-200 bg-white hover:border-amber-500 hover:shadow-md transition-all">
                            <div class="flex items-start justify-between mb-2">
                                <div class="flex items-center">
                                    <ion-icon name="book-outline" class="text-blue-500 text-lg mr-2 flex-shrink-0"></ion-icon>
                                    <span class="text-sm text-slate-500">${course.code}</span>
                                </div>
                                <div class="flex items-center">
                                    <ion-icon name="star" class="text-amber-500 text-sm mr-1"></ion-icon>
                                    <span class="text-xs text-slate-500">${course.credits} cr</span>
                                </div>
                            </div>
                            <p class="font-semibold text-slate-800 mb-2 leading-tight">${course.name}</p>
                            <div class="flex items-center text-xs text-slate-600">
                                <ion-icon name="calendar-outline" class="text-slate-500 text-sm mr-1"></ion-icon>
                                ${getAvailabilityText(course.availability, true)}
                            </div>
                        </div>`;
            });
        }
        ui.availableCoursesList.innerHTML = html;
    }

    function renderCredentialsProgress() {
        const allCredentialStatuses = getAllCredentialStatuses();
        ui.credentialsProgress.innerHTML = Object.keys(DB.credentials).map(credId => {
            const status = allCredentialStatuses[credId] || checkCredentialStatus(credId, new Map(), allCredentialStatuses);
            const credential = DB.credentials[credId];
            const avance = Math.round(status.progress);
            return `<li>
                <button type="button" data-credential-id="${credId}" class="credencial credential-item">
                    <span class="credencial__fila">
                        <span class="credencial__nombre">${credential.name}</span>
                        <span class="credencial__estado">${status.met ? 'Completada' : `${avance} %`}</span>
                    </span>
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
        cursoEnFicha = course.code;

        ui.courseModal.name.textContent = course.name;
        ui.courseModal.code.textContent = course.code;
        ui.courseModal.state.className = `estado estado--${estado}`;
        ui.courseModal.state.innerHTML = etiquetaEstado(estado);
        ui.courseModal.availability.textContent = PlanificadorLogica.textoOferta(course.availability);
        // Algunos cursos (el TFG) no tienen orientaciones académicas: sin enlace.
        ui.courseModal.syllabusLink.classList.toggle('hidden', course.orientaciones === false);
        ui.courseModal.syllabusLink.href = getSyllabusUrl(course.code, course.availability);
        ui.courseModal.authorization.classList.toggle('hidden', !course.requiresAuth);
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

        ui.credentialModal.name.textContent = `${credential.name}${status.met ? ': completada' : `: ${Math.round(status.progress)} %`}`;
        ui.credentialModal.rules.innerHTML = `<ul class="ficha__lista">${status.details.map(detail => `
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

    function handleCourseCheck(e) {
        if (e.target.type === 'checkbox') {
            const courseCode = e.target.dataset.courseCode;
            if (e.target.checked) {
                state.approvedCourses.add(courseCode);
                state.globalApprovedCourses.add(courseCode);
            } else {
                state.approvedCourses.delete(courseCode);
                state.globalApprovedCourses.delete(courseCode);
            }
            const accion = e.target.checked ? 'marcar' : 'desmarcar';
            evento('planificador_curso', { accion, plan: state.selectedPlanId, total: state.approvedCourses.size }, 'curso-' + accion);
            renderAll({ sinLista: true });
        }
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
    
    function handlePeriodFilterClick(e) {
        const btn = e.target.closest('.period-btn');
        if (!btn) return;

        state.periodFilter = btn.dataset.period;
        evento('planificador_periodo', { categoria: state.periodFilter, plan: state.selectedPlanId });
        saveState(); // Save state when period filter changes
        
        // Reset all buttons to inactive state
        ui.periodFilterBtns.forEach(b => {
            b.classList.remove('bg-amber-500', 'text-white');
            b.classList.add('bg-slate-200', 'text-slate-700');
        });
        // Set clicked button to active state
        btn.classList.remove('bg-slate-200', 'text-slate-700');
        btn.classList.add('bg-amber-500', 'text-white');

        renderAll();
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
        ui.coursesChecklist.addEventListener('change', handleCourseCheck);
        ui.appBody.addEventListener('click', handleTabClick);
        ui.tabList.addEventListener('keydown', handleTabKeydown);
        ui.periodFilterBtns.forEach(btn => btn.addEventListener('click', handlePeriodFilterClick));
        
        // Íconos de las piezas fijas de la página
        document.querySelectorAll('[data-icono]').forEach(el => { el.innerHTML = icono(el.dataset.icono); });

        // Filtro de estados de la malla
        ui.statusFilters.forEach(casilla => casilla.addEventListener('change', handleStatusFilterChange));
        
        document.body.addEventListener('click', (e) => {
            const courseCard = e.target.closest('.course-card');
            if(courseCard) {
                const codigo = courseCard.dataset.courseCode;
                evento('planificador_ficha', {
                    curso: codigo,
                    estado: ESTADOS[getCourseStatus(codigo, state.selectedPlanId)],
                    origen: courseCard.closest('#curriculum-map') ? 'malla' : 'disponibles',
                    plan: state.selectedPlanId
                });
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

            const credentialItem = e.target.closest('.credential-item');
            if(credentialItem) {
                evento('planificador_credencial', { categoria: credentialItem.dataset.credentialId, plan: state.selectedPlanId });
                openCredentialModal(credentialItem.dataset.credentialId);
            }

            const enlace = e.target.closest('a[href]');
            if (enlace && enlace.closest('#course-modal')) {
                const orientaciones = enlace.href.match(/orientacionesacademicas\.uned\.ac\.cr\/documentos\/\d{5}(\d{5})\.pdf/);
                if (orientaciones) {
                    evento('planificador_orientaciones', { curso: orientaciones[1], origen: 'ficha', plan: state.selectedPlanId });
                } else if (enlace.closest('#modal-course-authorization')) {
                    evento('planificador_autorizacion', { curso: cursoEnFicha, plan: state.selectedPlanId });
                }
            }
        });
        
        ui.courseModal.closeBtn.addEventListener('click', closeCourseModal);
        ui.courseModal.el.addEventListener('click', (e) => { if(e.target === ui.courseModal.el) closeCourseModal()});
        
        ui.credentialModal.closeBtn.addEventListener('click', closeCredentialModal);
        ui.credentialModal.el.addEventListener('click', (e) => { if(e.target === ui.credentialModal.el) closeCredentialModal()});
        
        ui.confirmModal.cancelBtn.addEventListener('click', closeConfirmModal);
        ui.confirmModal.confirmBtn.addEventListener('click', confirmReset);
        ui.confirmModal.el.addEventListener('click', (e) => { if(e.target === ui.confirmModal.el) closeConfirmModal()});

        renderAll();
        evento('planificador_visita', { plan: state.selectedPlanId, total: state.globalApprovedCourses.size });
        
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
