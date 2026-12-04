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
        tabs: document.querySelectorAll('.tab-btn'),
        tabPanes: document.querySelectorAll('.tab-pane'),
        coursesChecklist: document.getElementById('courses-checklist'),
        curriculumMap: document.getElementById('curriculum-map'),
        availableCoursesList: document.getElementById('available-courses-list'),
        periodFilterBtns: document.querySelectorAll('.period-btn'),
        
        stats: {
            approvedCourses: document.getElementById('approved-courses-count'),
            approvedCredits: document.getElementById('approved-credits-count'),
            totalCredits: document.getElementById('total-credits'),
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

    let creditsChart = null;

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
    let cursoEnFicha = null;

    function getCourse(code) {
        return DB.courseCatalog[code];
    }

    function getPlan(planId) {
        return DB.programs.find(p => p.id === planId);
    }
    
    function getAllCoursesInPlan(planId) {
        const plan = getPlan(planId);
        if (!plan) return [];
        const courses = new Map();
        plan.blocks.forEach(block => {
            block.courses.forEach(c => {
                if (!courses.has(c.courseCode)) {
                    courses.set(c.courseCode, getCourse(c.courseCode));
                }
            });
            if (block.electives) {
                block.electives.forEach(elective => {
                    // Handle both old categoryRequirements and new courseRequirements structure
                    if (elective.categoryRequirements) {
                        elective.categoryRequirements.forEach(req => {
                            req.availableCourses.forEach(code => {
                                if (!courses.has(code)) {
                                    courses.set(code, getCourse(code));
                                }
                            });
                        });
                    }
                    
                    if (elective.courseRequirements) {
                        elective.courseRequirements.forEach(req => {
                            req.availableCourses.forEach(code => {
                                if (!courses.has(code)) {
                                    courses.set(code, getCourse(code));
                                }
                            });
                        });
                    }
                });
            }
        });
        return Array.from(courses.values());
    }

    function getElectiveCoursesGroupedByName(planId) {
        const plan = getPlan(planId);
        if (!plan) return {};
        
        const electivesByName = {};
        
        plan.blocks.forEach(block => {
            if (block.electives) {
                block.electives.forEach(elective => {
                    if (!electivesByName[elective.name]) {
                        electivesByName[elective.name] = {
                            courses: new Set(),
                            creditsRequired: elective.creditsRequired
                        };
                    }
                    
                    // Handle both old categoryRequirements and new courseRequirements structure
                    if (elective.categoryRequirements) {
                        elective.categoryRequirements.forEach(req => {
                            req.availableCourses.forEach(code => {
                                const course = getCourse(code);
                                if (course) {
                                    electivesByName[elective.name].courses.add(course);
                                }
                            });
                        });
                    }
                    
                    if (elective.courseRequirements) {
                        elective.courseRequirements.forEach(req => {
                            req.availableCourses.forEach(code => {
                                const course = getCourse(code);
                                if (course) {
                                    electivesByName[elective.name].courses.add(course);
                                }
                            });
                        });
                    }
                });
            }
        });
        
        // Convert Sets to Arrays for easier rendering
        Object.keys(electivesByName).forEach(name => {
            electivesByName[name].courses = Array.from(electivesByName[name].courses);
        });
        
        return electivesByName;
    }

    function calculateTotalPlanCredits(planId) {
        const plan = getPlan(planId);
        if (!plan) return 0;
        
        let totalCredits = 0;
        
        plan.blocks.forEach(block => {
            // Add credits from required courses
            block.courses.forEach(courseInfo => {
                const course = getCourse(courseInfo.courseCode);
                if (course) {
                    totalCredits += course.credits;
                }
            });
            
            // Add credits from electives (only the required amount, not all available courses)
            if (block.electives) {
                block.electives.forEach(elective => {
                    totalCredits += elective.creditsRequired;
                });
            }
        });
        
        return totalCredits;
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
        // Restore active tab
        ui.tabs.forEach(t => t.classList.remove('tab-active'));
        ui.tabPanes.forEach(p => p.classList.add('hidden'));
        
        const activeTab = document.querySelector(`[data-tab="${state.activeTab}"]`);
        if (activeTab) {
            activeTab.classList.add('tab-active');
            const tabPane = document.getElementById(`${state.activeTab}-tab`);
            if (tabPane) {
                tabPane.classList.remove('hidden');
            }
        } else {
            // Fallback to first tab if active tab not found
            if (ui.tabs.length > 0) {
                ui.tabs[0].classList.add('tab-active');
                const firstTabPane = document.getElementById(`${ui.tabs[0].dataset.tab}-tab`);
                if (firstTabPane) {
                    firstTabPane.classList.remove('hidden');
                }
                state.activeTab = ui.tabs[0].dataset.tab;
            }
        }
        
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
        Object.keys(state.curriculumFilter).forEach(status => {
            const checkboxCustom = document.querySelector(`[data-status="${status}"]`);
            const checkbox = checkboxCustom?.closest('label').querySelector('.status-filter');
            const checkIcon = checkboxCustom?.querySelector('ion-icon');
            
            if (checkboxCustom && checkbox && checkIcon) {
                checkbox.checked = state.curriculumFilter[status];
                
                if (state.curriculumFilter[status]) {
                    checkboxCustom.style.backgroundColor = `var(--status-${status})`;
                    checkboxCustom.style.borderColor = `var(--status-${status})`;
                    checkboxCustom.classList.remove('bg-white');
                    checkIcon.classList.remove('hidden');
                    checkIcon.classList.add('text-white');
                    checkIcon.style.color = 'white';
                } else {
                    checkboxCustom.style.backgroundColor = 'white';
                    checkboxCustom.style.borderColor = `var(--status-${status})`;
                    checkboxCustom.classList.add('bg-white');
                    checkIcon.classList.add('hidden');
                    checkIcon.classList.remove('text-white');
                    checkIcon.style.color = `var(--status-${status})`;
                }
            }
        });
    }
    
    function checkPrerequisites(courseCode, planId) {
        const plan = getPlan(planId);
        let prerequisites = null;
        
        for (const block of plan.blocks) {
            const courseInfo = block.courses.find(c => c.courseCode === courseCode);
            if (courseInfo) {
                prerequisites = courseInfo.prerequisites;
                break;
            }
        }

        if (!prerequisites || prerequisites.type === 'none') {
            return { met: true, details: [{ text: "Ninguno", met: true }] };
        }

        if (prerequisites.type === 'courses') {
            const details = prerequisites.courses.map(reqCode => {
                const met = state.approvedCourses.has(reqCode);
                return { text: `${getCourse(reqCode).name} (${reqCode})`, met };
            });
            return { met: details.every(d => d.met), details };
        }

        if (prerequisites.type === 'blocks') {
            let allCoursesInRequiredBlocks = [];
            prerequisites.blocks.forEach(blockId => {
                const requiredBlock = plan.blocks.find(b => b.id === blockId);
                if (requiredBlock) {
                    requiredBlock.courses.forEach(c => allCoursesInRequiredBlocks.push(c.courseCode));
                }
            });

            const details = allCoursesInRequiredBlocks.map(reqCode => {
                const met = state.approvedCourses.has(reqCode);
                return { text: `${getCourse(reqCode).name} (${reqCode})`, met, block: true };
            });

            const met = details.every(d => d.met);
            const summaryDetail = { text: `Todos los cursos de los bloques: ${prerequisites.blocks.join(', ')}`, met };

            return { met, details: [summaryDetail] };
        }

        return { met: false, details: [] };
    }

    function getCourseStatus(courseCode, planId) {
        if (state.approvedCourses.has(courseCode)) {
            return 'approved';
        }
        if (checkPrerequisites(courseCode, planId).met) {
            return 'available';
        }
        return 'locked';
    }

    function checkCredentialStatus(credentialId, allocatedCourses = new Map(), globalCredentialResults = null) {
        const credential = DB.credentials[credentialId];
        if (!credential) return { met: false, progress: 0, details: [], allocatedCourses: new Map() };

        const conditions = credential.rules.conditions;
        let totalConditions = 0;
        let metConditions = 0;
        let totalProgressPoints = 0;
        let earnedProgressPoints = 0;
        const details = [];
        const localAllocatedCourses = new Map(allocatedCourses);

        const check = (conds) => {
            conds.forEach(condition => {
                totalConditions++;
                let conditionMet = false;
                let conditionProgress = 0;
                let detailText = "";
                let subDetails = [];

                if (condition.type === 'courses' && condition.operator === 'all') {
                    let metCount = 0;
                    condition.courses.forEach(c => {
                        if (state.globalApprovedCourses.has(c)) metCount++;
                        subDetails.push({ text: `${getCourse(c).name} (${c})`, met: state.globalApprovedCourses.has(c) });
                    });
                    conditionMet = metCount === condition.courses.length;
                    conditionProgress = condition.courses.length > 0 ? metCount / condition.courses.length : 0;
                    detailText = `Aprobar ${condition.courses.length} cursos específicos (${metCount}/${condition.courses.length})`;
                    
                } else if (condition.type === 'categories' && condition.operator === 'credits') {
                    // Get available courses (approved and not already allocated)
                    const availableCoursesInCategory = Array.from(state.globalApprovedCourses)
                        .filter(courseCode => !localAllocatedCourses.has(courseCode))
                        .map(getCourse)
                        .filter(c => c.categories.some(cat => condition.categories.includes(cat)));
                    
                    // Sort by credits descending to optimize allocation
                    availableCoursesInCategory.sort((a, b) => b.credits - a.credits);
                    
                    let creditsNeeded = condition.creditsRequired;
                    let allocatedForThisCondition = [];
                    
                    // Allocate courses for this condition
                    for (let course of availableCoursesInCategory) {
                        if (creditsNeeded <= 0) break;
                        allocatedForThisCondition.push(course.code);
                        localAllocatedCourses.set(course.code, credentialId);
                        creditsNeeded -= course.credits;
                    }
                    
                    const creditsEarned = condition.creditsRequired - Math.max(0, creditsNeeded);
                    conditionMet = creditsEarned >= condition.creditsRequired;
                    conditionProgress = condition.creditsRequired > 0 ? Math.min(creditsEarned / condition.creditsRequired, 1) : 0;
                    detailText = `Obtener ${condition.creditsRequired} créditos en ${condition.categories.join('/')} (${creditsEarned}/${condition.creditsRequired})`;
                    
                    // Add subdetails showing which courses were allocated
                    allocatedForThisCondition.forEach(courseCode => {
                        const course = getCourse(courseCode);
                        subDetails.push({ 
                            text: `${course.name} (${courseCode}) - ${course.credits} créditos`, 
                            met: true 
                        });
                    });
                    
                } else if (condition.type === 'credentials' && condition.operator === 'all') {
                    const dependentCredentialId = condition.credentials[0];
                    let subCredentialStatus;
                    
                    // Always use global results if available to ensure consistency
                    if (globalCredentialResults && globalCredentialResults[dependentCredentialId]) {
                        subCredentialStatus = globalCredentialResults[dependentCredentialId];
                    } else {
                        // For isolated checks or when dependency hasn't been processed yet
                        // Use a fresh allocation context to avoid interference
                        subCredentialStatus = checkCredentialStatus(dependentCredentialId, new Map(), globalCredentialResults);
                    }
                    
                    conditionMet = subCredentialStatus.met;
                    conditionProgress = subCredentialStatus.progress / 100; // Convert to 0-1 scale
                    detailText = `Tener la credencial ${DB.credentials[dependentCredentialId].name}`;
                    subDetails = subCredentialStatus.details;
                    
                } else if (condition.type === 'courses' && condition.operator === 'credits') {
                    const approvedElectives = Array.from(state.globalApprovedCourses)
                        .filter(c => condition.availableCourses.includes(c));
                    const creditsEarned = approvedElectives.reduce((sum, c) => sum + getCourse(c).credits, 0);
                    conditionMet = creditsEarned >= condition.creditsRequired;
                    conditionProgress = condition.creditsRequired > 0 ? Math.min(creditsEarned / condition.creditsRequired, 1) : 0;
                    detailText = `Obtener ${condition.creditsRequired} créditos de cursos electivos (${creditsEarned}/${condition.creditsRequired})`;
                }
                
                totalProgressPoints += 1;
                earnedProgressPoints += conditionProgress;
                
                if(conditionMet) metConditions++;
                details.push({ text: detailText, met: conditionMet, subDetails });
            });
        }
        check(conditions);
        
        return {
            met: metConditions === totalConditions,
            progress: totalProgressPoints > 0 ? (earnedProgressPoints / totalProgressPoints) * 100 : 0,
            details,
            allocatedCourses: localAllocatedCourses
        };
    }

    // Global function that manages course allocation across all credentials
    function getAllCredentialStatuses(forceRefresh = false) {
        if (!forceRefresh && state.cachedCredentialStatuses) {
            return state.cachedCredentialStatuses;
        }
        
        const globalAllocatedCourses = new Map();
        const credentialResults = {};
        
        // Process credentials in dependency order (MT1 before MT2, etc.)
        const credentialOrder = ['MT1', 'MT2', 'MT3', 'MT4', 'MT5', 'MT6'];
        
        credentialOrder.forEach(credentialId => {
            if (DB.credentials[credentialId]) {
                const result = checkCredentialStatus(credentialId, globalAllocatedCourses, credentialResults);
                credentialResults[credentialId] = result;
                
                // Update global allocation map
                result.allocatedCourses.forEach((credId, courseCode) => {
                    globalAllocatedCourses.set(courseCode, credId);
                });
            }
        });
        
        state.cachedCredentialStatuses = credentialResults;
        return credentialResults;
    }

    function renderAll() {
        // Clear cached credential statuses when rendering (courses may have changed)
        state.cachedCredentialStatuses = null;
        
        if (!state.selectedPlanId) {
            ui.appBody.classList.add('hidden');
            return;
        }
        ui.appBody.classList.remove('hidden');

        const plan = getPlan(state.selectedPlanId);
        const allCourses = getAllCoursesInPlan(state.selectedPlanId);

        renderStats(allCourses);
        renderCourseChecklist(plan);
        renderCurriculumMap(plan);
        renderAvailableCourses(allCourses);
        renderCredentialsProgress();
        
        saveState();
    }
    
    function renderStats(allCourses) {
        const approvedCoursesObjects = Array.from(state.approvedCourses)
            .map(getCourse)
            .filter(c => c); 
        const approvedCredits = approvedCoursesObjects.reduce((sum, course) => sum + course.credits, 0);
        const totalCredits = calculateTotalPlanCredits(state.selectedPlanId);

        ui.stats.approvedCourses.textContent = approvedCoursesObjects.length;
        ui.stats.approvedCredits.textContent = approvedCredits;
        ui.stats.totalCredits.textContent = totalCredits;
        
        renderCreditsChart(approvedCredits, totalCredits - approvedCredits);
    }

    function renderCreditsChart(approved, pending) {
        const ctx = document.getElementById('credits-chart').getContext('2d');
        const total = approved + pending;
        const percentage = total > 0 ? Math.round((approved / total) * 100) : 0;
        
        // Get computed colors for dark mode compatibility
        const approvedColor = getComputedStyle(document.documentElement).getPropertyValue('--status-approved').trim();
        const pendingColor = getComputedStyle(document.documentElement).getPropertyValue('--color-secondary').trim();
        const borderColor = getComputedStyle(document.documentElement).getPropertyValue('--color-surface').trim();
        
        const data = {
            labels: ['Aprobados', 'Pendientes'],
            datasets: [{
                data: [approved, pending],
                backgroundColor: [approvedColor, pendingColor],
                borderColor: [borderColor, borderColor],
                borderWidth: 2,
            }]
        };
        if (creditsChart) {
            creditsChart.data = data;
            creditsChart.options.plugins.centerText = { percentage };
            creditsChart.update();
        } else {
            creditsChart = new Chart(ctx, {
                type: 'doughnut',
                data: data,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '70%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `${context.label}: ${context.raw} créditos`;
                                }
                            }
                        },
                        centerText: { percentage }
                    }
                },
                plugins: [{
                    id: 'centerText',
                    beforeDraw: function(chart) {
                        const width = chart.width;
                        const height = chart.height;
                        const ctx = chart.ctx;
                        
                        ctx.save();
                        const fontSize = Math.min(width, height) / 8;
                        ctx.font = `bold ${fontSize}px Inter, sans-serif`;
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-text-primary').trim();
                        
                        const currentPercentage = chart.options.plugins.centerText?.percentage || 0;
                        const text = `${currentPercentage}%`;
                        
                        ctx.fillText(text, width / 2, height / 2);
                        ctx.restore();
                    }
                }]
            });
        }
    }
    
    function renderCourseChecklist(plan) {
        let html = '';
        let checkedCount = 0;
        
        // Render regular course blocks
        plan.blocks.forEach(block => {
            html += `<div class="p-4 border border-slate-200 rounded-lg">
                        <h4 class="text-lg font-semibold text-slate-700 mb-3">${block.name}</h4>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">`;
            block.courses.forEach(courseInfo => {
                const course = getCourse(courseInfo.courseCode);
                const isChecked = state.approvedCourses.has(course.code);
                if (isChecked) checkedCount++;
                html += `<label class="flex items-center space-x-3 p-2 rounded-md hover:bg-slate-50 transition">
                            <input type="checkbox" data-course-code="${course.code}" class="h-5 w-5 rounded border-gray-300 text-amber-600 focus:ring-amber-500" ${isChecked ? 'checked' : ''}>
                            <span>${course.name} (${course.code})</span>
                        </label>`;
            });
            html += `</div></div>`;
        });
        
        // Render elective courses pseudoblock
        const electivesByName = getElectiveCoursesGroupedByName(state.selectedPlanId);
        if (Object.keys(electivesByName).length > 0) {
            html += `<div class="p-4 border border-amber-200 rounded-lg bg-amber-50">
                        <h4 class="text-lg font-semibold text-amber-800 mb-3">Cursos Electivos</h4>`;
            
            Object.entries(electivesByName).forEach(([electiveName, electiveData]) => {
                if (electiveData.courses.length > 0) {
                    html += `<div class="mb-4 p-4 border border-slate-200 rounded-lg">
                                <h5 class="text-md font-medium text-slate-700 mb-3">${electiveName} 
                                    <span class="text-sm font-normal text-slate-500">(${electiveData.creditsRequired} créditos requeridos)</span>
                                </h5>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">`;
                    
                    electiveData.courses.forEach(course => {
                        const isChecked = state.approvedCourses.has(course.code);
                        if (isChecked) checkedCount++;
                        html += `<label class="flex items-center space-x-3 p-2 rounded-md hover:bg-amber-100 transition">
                                    <input type="checkbox" data-course-code="${course.code}" class="h-5 w-5 rounded border-gray-300 text-amber-600 focus:ring-amber-500" ${isChecked ? 'checked' : ''}>
                                    <span>${course.name} (${course.code})</span>
                                </label>`;
                    });
                    html += `</div></div>`;
                }
            });
            html += `</div>`;
        }
        
        ui.coursesChecklist.innerHTML = html;
    }

    function renderCurriculumMap(plan) {
        let html = '';
        plan.blocks.forEach(block => {
            // Filter courses based on selected status filters
            const filteredCourses = block.courses.filter(courseInfo => {
                const course = getCourse(courseInfo.courseCode);
                const status = getCourseStatus(course.code, state.selectedPlanId);
                return state.curriculumFilter[status];
            });
            
            // Only show block if it has courses to display
            if (filteredCourses.length > 0) {
                html += `<div class="p-4 border border-slate-200 rounded-lg">
                        <h4 class="text-lg font-semibold text-slate-700 mb-4">${block.name}</h4>
                        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">`;
                
                filteredCourses.forEach(courseInfo => {
                    const course = getCourse(courseInfo.courseCode);
                    const status = getCourseStatus(course.code, state.selectedPlanId);
                    const statusConfig = {
                        approved: {
                            colorStyle: 'background-color: var(--status-approved);',
                            hoverStyle: 'onmouseover="this.style.opacity=\'0.9\'" onmouseout="this.style.opacity=\'1\'"',
                            icon: 'checkmark-circle',
                            iconColor: 'text-white'
                        },
                        available: {
                            colorStyle: 'background-color: var(--status-available);',
                            hoverStyle: 'onmouseover="this.style.opacity=\'0.9\'" onmouseout="this.style.opacity=\'1\'"',
                            icon: 'play-circle',
                            iconColor: 'text-white'
                        },
                        locked: {
                            colorStyle: 'background-color: var(--status-locked);',
                            hoverStyle: 'onmouseover="this.style.opacity=\'0.9\'" onmouseout="this.style.opacity=\'1\'"',
                            icon: 'lock-closed',
                            iconColor: 'text-white'
                        }
                    }[status];
                    
                    html += `<div data-course-code="${course.code}" class="course-card cursor-pointer p-3 rounded-lg text-white" style="${statusConfig.colorStyle}" ${statusConfig.hoverStyle}>
                                <div class="flex items-start justify-between mb-2">
                                    <ion-icon name="${statusConfig.icon}" class="${statusConfig.iconColor} text-lg flex-shrink-0"></ion-icon>
                                    <span class="text-xs opacity-80 ml-2">${course.code}</span>
                                </div>
                                <p class="font-semibold text-sm leading-tight">${course.name}</p>
                            </div>`;
                });
                html += `</div></div>`;
            }
        });
        
        // Show message if no courses match the filter
        if (html === '') {
            html = `<div class="text-center py-12">
                        <ion-icon name="filter-outline" class="text-slate-400 text-6xl mb-4"></ion-icon>
                        <p class="text-slate-500 text-lg mb-2">No hay cursos para mostrar</p>
                        <p class="text-slate-400 text-sm">Seleccione al menos una categoría en los filtros arriba</p>
                    </div>`;
        }
        
        ui.curriculumMap.innerHTML = html;
    }

    function isElectiveGroupSatisfied(planId, blockId, electiveName) {
        const plan = getPlan(planId);
        const block = plan.blocks.find(b => b.id === blockId);
        if (!block || !block.electives) return false;
        
        const elective = block.electives.find(e => e.name === electiveName);
        if (!elective) return false;
        
        let approvedCredits = 0;
        
        // Check categoryRequirements
        if (elective.categoryRequirements) {
            elective.categoryRequirements.forEach(catReq => {
                const approvedInCategory = Array.from(state.approvedCourses)
                    .map(getCourse)
                    .filter(course => 
                        catReq.availableCourses.includes(course.code) &&
                        course.categories.some(cat => catReq.categories.includes(cat))
                    );
                approvedCredits += approvedInCategory.reduce((sum, c) => sum + c.credits, 0);
            });
        }
        
        // Check courseRequirements
        if (elective.courseRequirements) {
            elective.courseRequirements.forEach(courseReq => {
                const approvedElectiveCourses = Array.from(state.approvedCourses)
                    .filter(courseCode => courseReq.availableCourses.includes(courseCode));
                approvedCredits += approvedElectiveCourses.reduce((sum, code) => sum + getCourse(code).credits, 0);
            });
        }
        
        return approvedCredits >= elective.creditsRequired;
    }

    function getCourseElectiveInfo(courseCode, planId) {
        const plan = getPlan(planId);
        for (const block of plan.blocks) {
            if (!block.electives) continue;
            
            for (const elective of block.electives) {
                // Check if course is in categoryRequirements
                if (elective.categoryRequirements) {
                    for (const catReq of elective.categoryRequirements) {
                        if (catReq.availableCourses && catReq.availableCourses.includes(courseCode)) {
                            return {
                                blockId: block.id,
                                electiveName: elective.name,
                                isElective: true
                            };
                        }
                    }
                }
                
                // Check if course is in courseRequirements
                if (elective.courseRequirements) {
                    for (const courseReq of elective.courseRequirements) {
                        if (courseReq.availableCourses && courseReq.availableCourses.includes(courseCode)) {
                            return {
                                blockId: block.id,
                                electiveName: elective.name,
                                isElective: true
                            };
                        }
                    }
                }
            }
        }
        return { isElective: false };
    }

    function renderAvailableCourses(allCourses) {
        const availableCourses = allCourses.filter(course => {
            const status = getCourseStatus(course.code, state.selectedPlanId);
            if (status !== 'available') return false;
            
            // Check if this is an elective course and if its group is already satisfied
            const electiveInfo = getCourseElectiveInfo(course.code, state.selectedPlanId);
            if (electiveInfo.isElective) {
                // If the elective group is already satisfied, don't show this course
                return !isElectiveGroupSatisfied(state.selectedPlanId, electiveInfo.blockId, electiveInfo.electiveName);
            }
            
            return true;
        });

            const periodMap = { q1: 'quarters', q2: 'quarters', q3: 'quarters', s1: 'semesters', s2: 'semesters' };
            const periodNum = { q1: 1, q2: 2, q3: 3, s1: 1, s2: 2 };

            const filteredCourses = state.periodFilter === 'all' 
            ? availableCourses
            : availableCourses.filter(course => {
                const availability = course.availability;
                const periodType = periodMap[state.periodFilter];
                return availability[periodType] && availability[periodType].includes(periodNum[state.periodFilter]);
            });
        
        let html = '';
        if (filteredCourses.length === 0) {
            html = `<div class="col-span-full text-center py-12">
                        <ion-icon name="search-outline" class="text-slate-400 text-6xl mb-4"></ion-icon>
                        <p class="text-slate-500 text-lg mb-2">No hay cursos disponibles</p>
                        <p class="text-slate-400 text-sm">No hay cursos que coincidan con el filtro seleccionado. Intenta seleccionar "Todos" o verifica tus cursos aprobados.</p>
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
        let html = '';
        const allCredentialStatuses = getAllCredentialStatuses();
        
        Object.keys(DB.credentials).forEach(credId => {
            const status = allCredentialStatuses[credId] || checkCredentialStatus(credId, new Map(), allCredentialStatuses);
            const credential = DB.credentials[credId];
            html += `
                <div data-credential-id="${credId}" class="credential-item cursor-pointer">
                    <div class="flex justify-between mb-1">
                        <span class="text-base font-medium text-slate-700">${credential.name}</span>
                        <span class="text-sm font-medium ${status.met ? 'text-green-600' : 'text-slate-500'}">${status.met ? 'Completado' : `${Math.round(status.progress)}%`}</span>
                    </div>
                    <div class="w-full bg-slate-200 rounded-full h-2.5">
                        <div class="bg-${status.met ? 'green' : 'amber'}-500 h-2.5 rounded-full progress-bar-fill" style="width: ${status.progress}%"></div>
                    </div>
                </div>`;
        });
        ui.credentialsProgress.innerHTML = html;
    }

    function openCourseModal(courseCode) {
        const course = getCourse(courseCode);
        const prerequisites = checkPrerequisites(course.code, state.selectedPlanId);
        const allCoursesInPlan = getAllCoursesInPlan(state.selectedPlanId);
        const unlocks = allCoursesInPlan.filter(c => {
            let prereqsForC = null;
                getPlan(state.selectedPlanId).blocks.forEach(block => {
                const courseInfo = block.courses.find(ci => ci.courseCode === c.code);
                if (courseInfo) prereqsForC = courseInfo.prerequisites;
            });
            return prereqsForC && prereqsForC.type === 'courses' && prereqsForC.courses.includes(course.code);
        });

        cursoEnFicha = course.code;
        ui.courseModal.name.textContent = course.name;
        ui.courseModal.code.textContent = course.code;
        ui.courseModal.chair.querySelector('span').textContent = course.chair || 'No disponible';
        // Algunos cursos (el TFG) no tienen orientaciones académicas: sin enlace.
        ui.courseModal.syllabusLink.classList.toggle('hidden', course.orientaciones === false);
        ui.courseModal.syllabusLink.href = getSyllabusUrl(course.code, course.availability);
        ui.courseModal.credits.textContent = course.credits;
        ui.courseModal.level.textContent = course.level;
        ui.courseModal.availability.textContent = getAvailabilityText(course.availability);
        
        ui.courseModal.prerequisites.innerHTML = prerequisites.details.length > 0
            ? prerequisites.details.map(p => {
                // Extract course code from prerequisite text (assuming format like "Course Name (CODE)")
                const codeMatch = p.text.match(/\(([^)]+)\)/);
                const prereqCourseCode = codeMatch ? codeMatch[1] : null;
                const prereqCourse = prereqCourseCode ? getCourse(prereqCourseCode) : null;
                const syllabusUrl = prereqCourse && prereqCourse.orientaciones !== false ? getSyllabusUrl(prereqCourseCode, prereqCourse.availability) : null;
                
                return `
                <div class="flex items-center justify-between ${p.met ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} border rounded-lg p-3">
                    <div class="flex items-center">
                        <ion-icon name="${p.met ? 'checkmark-circle' : 'close-circle'}" class="text-lg mr-3 flex-shrink-0 ${p.met ? 'text-green-600' : 'text-red-600'}"></ion-icon>
                        <span class="${p.met ? 'text-green-700' : 'text-red-700'} font-medium">${p.text}</span>
                    </div>
                    ${syllabusUrl ? `
                        <a href="${syllabusUrl}" target="_blank" class="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-full text-xs font-medium transition-colors" title="Descargar orientaciones">
                            <ion-icon name="download-outline" class="text-sm"></ion-icon>
                            Orientaciones
                        </a>
                    ` : ''}
                </div>`;
            }).join('')
            : '<div class="flex items-center text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3"><ion-icon name="information-circle" class="text-lg mr-3"></ion-icon>Sin prerrequisitos</div>';

        ui.courseModal.unlocks.innerHTML = unlocks.length > 0
            ? unlocks.map(c => {
                const syllabusUrl = c.orientaciones === false ? null : getSyllabusUrl(c.code, c.availability);
                return `
                <div class="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
                    <div class="flex items-center">
                        <ion-icon name="lock-open" class="text-green-600 text-lg mr-3 flex-shrink-0"></ion-icon>
                        <span class="text-green-700 font-medium">${c.name} (${c.code})</span>
                    </div>
                    ${syllabusUrl ? `<a href="${syllabusUrl}" target="_blank" class="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-full text-xs font-medium transition-colors" title="Descargar orientaciones">
                        <ion-icon name="download-outline" class="text-sm"></ion-icon>
                        Orientaciones
                    </a>` : ''}
                </div>`;
            }).join('')
            : '<div class="flex items-center text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3"><ion-icon name="information-circle" class="text-lg mr-3"></ion-icon>No desbloquea cursos directamente</div>';

        // Show or hide authorization section
        if (course.requiresAuth) {
            ui.courseModal.authorization.classList.remove('hidden');
        } else {
            ui.courseModal.authorization.classList.add('hidden');
        }

        ui.courseModal.el.classList.remove('hidden');
        setTimeout(() => {
            ui.courseModal.el.querySelector('.modal-content').classList.remove('scale-95', 'opacity-0');
            ui.courseModal.el.classList.remove('opacity-0');
        }, 10);
    }
    
    function closeCourseModal() {
        ui.courseModal.el.querySelector('.modal-content').classList.add('scale-95', 'opacity-0');
        ui.courseModal.el.classList.add('opacity-0');
        setTimeout(() => ui.courseModal.el.classList.add('hidden'), 300);
    }
    
    function openCredentialModal(credentialId) {
        const credential = DB.credentials[credentialId];
        const allStatuses = getAllCredentialStatuses();
        const status = allStatuses[credentialId] || checkCredentialStatus(credentialId, new Map(), allStatuses);

        ui.credentialModal.name.textContent = `${credential.name} - Detalles`;
        let rulesHtml = '';
        status.details.forEach(detail => {
            const icon = detail.met ? '<span class="text-green-500 mr-2">&#10003;</span>' : '<span class="text-red-500 mr-2">&#10007;</span>';
            rulesHtml += `<div>${icon}${detail.text}</div>`;
            if (detail.subDetails && detail.subDetails.length > 0) {
                rulesHtml += `<ul class="list-disc list-inside pl-6 text-sm text-slate-600">`;
                detail.subDetails.forEach(sub => {
                    const subIcon = sub.met ? 'text-green-500' : 'text-red-500';
                    rulesHtml += `<li class="${subIcon}">${sub.text}</li>`;
                });
                rulesHtml += `</ul>`;
            }
        });

        ui.credentialModal.rules.innerHTML = rulesHtml;
        ui.credentialModal.el.classList.remove('hidden');
        setTimeout(() => {
            ui.credentialModal.el.querySelector('.modal-content').classList.remove('scale-95', 'opacity-0');
            ui.credentialModal.el.classList.remove('opacity-0');
        }, 10);
    }

    function closeCredentialModal() {
        ui.credentialModal.el.querySelector('.modal-content').classList.add('scale-95', 'opacity-0');
        ui.credentialModal.el.classList.add('opacity-0');
        setTimeout(() => ui.credentialModal.el.classList.add('hidden'), 300);
    }

    function openConfirmModal() {
        ui.confirmModal.el.classList.remove('hidden');
        ui.confirmModal.el.classList.remove('opacity-0');
        setTimeout(() => {
            ui.confirmModal.el.querySelector('.modal-content').classList.remove('scale-95', 'opacity-0');
            ui.confirmModal.el.classList.remove('opacity-0');
        }, 10);
    }

    function closeConfirmModal() {
        ui.confirmModal.el.querySelector('.modal-content').classList.add('scale-95', 'opacity-0');
        ui.confirmModal.el.classList.add('opacity-0');
        setTimeout(() => ui.confirmModal.el.classList.add('hidden'), 300);
    }

    function getSyllabusUrl(courseCode, courseAvailability) {
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth() + 1; // JavaScript months are 0-indexed
        
        // Check if course is offered in quarters or semesters
        const hasQuarters = courseAvailability.quarters && courseAvailability.quarters.length > 0;
        const hasSemesters = courseAvailability.semesters && courseAvailability.semesters.length > 0;
        
        let availablePeriods = [];
        
        if (hasQuarters) {
            // Convert quarter numbers to period numbers (1st quarter = period 3, 2nd quarter = period 4, 3rd quarter = period 5)
            availablePeriods = courseAvailability.quarters.map(q => q + 2);
        } else if (hasSemesters) {
            // Semester numbers are period numbers (1st semester = period 1, 2nd semester = period 2)
            availablePeriods = courseAvailability.semesters;
        } else {
            // Default to all quarters if no availability info
            availablePeriods = [3, 4, 5];
        }
        
        // Find the most recent period where the course was offered
        let bestYear = currentYear;
        let bestPeriod = null;
        
        // Current period mapping
        let currentPeriod;
        if (currentMonth >= 2 && currentMonth <= 5) {
            currentPeriod = 3; // First quarter (Feb-May)
        } else if (currentMonth >= 6 && currentMonth <= 9) {
            currentPeriod = 4; // Second quarter (Jun-Sep)
        } else {
            currentPeriod = 5; // Third quarter (Oct-Jan)
        }
        
        // If we're in Jan (month 1), we're actually in the 3rd quarter of the previous academic year
        if (currentMonth === 1) {
            currentPeriod = 5;
            bestYear = currentYear - 1;
        }
        
        // Look for the most recent offering
        // First, check if the course is offered in the current period
        if (availablePeriods.includes(currentPeriod)) {
            bestPeriod = currentPeriod;
        } else {
            // Find the most recent period before the current one
            // Go backwards from current period in current year, then previous year
            for (let yearOffset = 0; yearOffset <= 2; yearOffset++) {
                const checkYear = bestYear - yearOffset;
                
                // For current year, only check periods before current period
                // For previous years, check all periods in reverse order
                const periodsToCheck = yearOffset === 0 
                    ? availablePeriods.filter(p => p < currentPeriod).sort((a, b) => b - a)
                    : [...availablePeriods].sort((a, b) => b - a);
                
                if (periodsToCheck.length > 0) {
                    bestYear = checkYear;
                    bestPeriod = periodsToCheck[0];
                    break;
                }
            }
            
            // Fallback: if no previous offering found, use the latest period offered in current year
            if (bestPeriod === null) {
                bestYear = currentYear;
                bestPeriod = Math.max(...availablePeriods);
            }
        }
        
        return `https://orientacionesacademicas.uned.ac.cr/documentos/${bestYear}${bestPeriod}${courseCode}.pdf`;
    }

    function getAvailabilityText(availability, compact = false) {
        let text = [];
        if (availability.quarters) {
            const quarterText = availability.quarters.map(q => `${q}C`).join(', ');
            text.push(quarterText);
        }
        if (availability.semesters) {
            const semesterText = availability.semesters.map(s => `${s}S`).join(', ');
            text.push(semesterText);
        }
        return text.join(' | ');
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
            renderAll();
        }
    }

    function handleTabClick(e) {
        const tab = e.target.closest('.tab-btn');
        if (!tab) return;
        
        state.activeTab = tab.dataset.tab;
        evento('planificador_pestana', { pestana: state.activeTab, plan: state.selectedPlanId });
        saveState(); // Save state when tab changes

        ui.tabs.forEach(t => t.classList.remove('tab-active'));
        tab.classList.add('tab-active');

        ui.tabPanes.forEach(p => p.classList.add('hidden'));
        document.getElementById(`${state.activeTab}-tab`).classList.remove('hidden');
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

    function handleCurriculumFilterClick(e) {
        const checkboxCustom = e.target.closest('.checkbox-custom');
        if (!checkboxCustom) return;
        
        const status = checkboxCustom.dataset.status;
        const checkbox = checkboxCustom.closest('label').querySelector('.status-filter');
        const checkIcon = checkboxCustom.querySelector('ion-icon');
        
        // Toggle the state
        state.curriculumFilter[status] = !state.curriculumFilter[status];
        checkbox.checked = state.curriculumFilter[status];
        
        // Update visual state
        if (state.curriculumFilter[status]) {
            checkboxCustom.style.backgroundColor = `var(--status-${status})`;
            checkboxCustom.style.borderColor = `var(--status-${status})`;
            checkboxCustom.classList.remove('bg-white');
            checkIcon.classList.remove('hidden');
            checkIcon.classList.add('text-white');
            checkIcon.style.color = 'white';
        } else {
            checkboxCustom.style.backgroundColor = 'white';
            checkboxCustom.style.borderColor = `var(--status-${status})`;
            checkboxCustom.classList.add('bg-white');
            checkIcon.classList.add('hidden');
            checkIcon.classList.remove('text-white');
            checkIcon.style.color = `var(--status-${status})`;
        }
        
        // Save state and re-render curriculum map
        saveState();
        if (state.selectedPlanId) {
            const plan = getPlan(state.selectedPlanId);
            renderCurriculumMap(plan);
        }
    }

    // Function to handle theme changes and update chart colors
    function handleThemeChange() {
        // Re-render the chart with updated colors
        if (creditsChart && state.selectedPlanId) {
            const approvedCoursesObjects = Array.from(state.approvedCourses)
                .map(getCourse)
                .filter(c => c); 
            const approvedCredits = approvedCoursesObjects.reduce((sum, course) => sum + course.credits, 0);
            const totalCredits = calculateTotalPlanCredits(state.selectedPlanId);
            renderCreditsChart(approvedCredits, totalCredits - approvedCredits);
        }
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
        ui.periodFilterBtns.forEach(btn => btn.addEventListener('click', handlePeriodFilterClick));
        
        // Handle curriculum filter checkboxes
        document.addEventListener('click', handleCurriculumFilterClick);
        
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

            const credentialItem = e.target.closest('.credential-item');
            if(credentialItem) {
                evento('planificador_credencial', { categoria: credentialItem.dataset.credentialId, plan: state.selectedPlanId });
                openCredentialModal(credentialItem.dataset.credentialId);
            }

            const enlace = e.target.closest('a[href]');
            if (enlace && enlace.closest('#course-modal')) {
                const orientaciones = enlace.href.match(/orientacionesacademicas\.uned\.ac\.cr\/documentos\/\d{5}(\d{5})\.pdf/);
                if (orientaciones) {
                    const origen = enlace.closest('#modal-course-prerequisites') ? 'prerrequisito'
                        : enlace.closest('#modal-course-unlocks') ? 'desbloquea' : 'ficha';
                    evento('planificador_orientaciones', { curso: orientaciones[1], origen, plan: state.selectedPlanId });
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
        
        // Add theme change observer for chart color updates
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.type === 'attributes' && 
                    (mutation.attributeName === 'dark' || mutation.attributeName === 'class')) {
                    // Small delay to ensure CSS variables are updated
                    setTimeout(handleThemeChange, 50);
                }
            });
        });
        
        // Observe changes to both dark attribute and class changes on the root element
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['dark', 'class']
        });
        
        // Also listen for theme changes via media query (system preference changes)
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addListener(function(e) {
                setTimeout(handleThemeChange, 50);
            });
        }
    }

    init();
}
