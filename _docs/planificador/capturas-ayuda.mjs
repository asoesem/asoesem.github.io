/*
 * Capturas del teléfono para la ayuda del Planificador
 * (_pages/planificador-ayuda.html → images/planificador/ayuda-*.png).
 *
 * 1. Sirve la raíz del repositorio: python3 -m http.server 8000
 * 2. node _docs/planificador/capturas-ayuda.mjs   (necesita el paquete playwright;
 *    CHROME=<ruta> usa otro Chromium, PLANIFICADOR=<url> otra dirección)
 * 3. python3 _scripts/optimize_images.py
 *
 * Usa un estudiante de ejemplo del Plan Nuevo 2025 a mitad de carrera, a 390 px
 * y con densidad 2. Revisa las imágenes: si un recorte cae mal, ajusta su alto.
 */
import { chromium } from 'playwright';
const OUT = new URL('../../images/planificador/', import.meta.url).pathname;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const nuevo = async () => { const c = await b.newContext({viewport:{width:390,height:844}, deviceScaleFactor:2, hasTouch:true, colorScheme:'light'}); const p = await c.newPage(); return p; };
const URLP = process.env.PLANIFICADOR || 'http://localhost:8000/recursos/planificador/';
const ap=["03463","00709","03421","00767","03057","02223","03423","03424","03425","00069","05442"];
const conAvance = async (tab) => { const p = await nuevo(); await p.addInitScript(([ap,tab])=>{ if(sessionStorage.x) return; sessionStorage.x=1; localStorage.setItem('theme','light'); localStorage.setItem('academicPlannerGlobalCourses',JSON.stringify(ap)); localStorage.setItem('academicPlannerSelectedPlan','B2'); localStorage.setItem('academicPlannerPrograms',JSON.stringify({B2:{approvedCourses:ap,activeTab:tab}})); },[ap,tab]); await p.goto(URLP); await p.waitForTimeout(700); return p; };
const desde = async (p, sel, alto=620, margen=8) => { const y = await p.evaluate(([s,m])=>{ const e=document.querySelector(s); return Math.max(0, e.getBoundingClientRect().top+scrollY-m); },[sel,margen]); const total = await p.evaluate(()=>document.documentElement.scrollHeight); return {x:0,y,width:390,height:Math.min(alto,total-y)}; };
// 1. Primer uso, paso 1
let p = await nuevo(); await p.addInitScript(()=>{ localStorage.setItem('theme','light'); }); await p.goto(URLP); await p.waitForTimeout(600);
await p.screenshot({path:OUT+'ayuda-1-plan.png', fullPage:true, clip: await desde(p,'#primer-uso',350)});
// 2. Marcar por bloques (paso 2)
await p.selectOption('#plan-select','B2'); await p.tap('[data-primer-uso="paso2"]'); await p.waitForTimeout(300);
await p.tap('[data-bloque-todo="O"]'); await p.tap('[data-bloque-todo="A"]'); await p.tap('[data-ver-bloque="b-B"]'); await p.tap('#lista-b-B input[data-course-code="02223"]'); await p.tap('#lista-b-B input[data-course-code="03423"]'); await p.tap('#primer-uso-titulo'); await p.mouse.move(380,5);
await p.screenshot({path:OUT+'ayuda-2-marcar.png', fullPage:true, clip: await desde(p,'.buscar',560)});
await p.context().close();
// 3. Tu matrícula
p = await conAvance('matricula');
await p.screenshot({path:OUT+'ayuda-3-matricula.png', fullPage:true, clip: await desde(p,'#matricula-tab',640)});
// 4. Ficha (hoja)
await p.tap('.rec--prioridad .rec__nombre'); await p.waitForTimeout(500);
await p.screenshot({path:OUT+'ayuda-4-ficha.png', clip:{x:0,y:200,width:390,height:644}});
await p.context().close();
// 5. Recordatorio de autorización
p = await conAvance('matricula');
await p.screenshot({path:OUT+'ayuda-5-autorizacion.png', fullPage:true, clip: await desde(p,'.aviso--autorizacion',170,12)});
await p.context().close();
// 6. Malla
p = await conAvance('malla');
await p.evaluate(()=>{ document.getElementById('filter-approved').click(); document.getElementById('filter-locked').click(); });
await p.screenshot({path:OUT+'ayuda-6-malla.png', fullPage:true, clip: await desde(p,'.tarjeta[data-course-code="03420"]',600,40)});
await p.context().close();
// 7. Credenciales
p = await conAvance('avance');
await p.tap('.credenciales-caja summary'); await p.waitForTimeout(200);
await p.screenshot({path:OUT+'ayuda-7-credenciales.png', fullPage:true, clip: await desde(p,'.credenciales-caja',600)});
// 8. Llevar avance
await p.tap('.llevar summary'); await p.waitForTimeout(200);
await p.screenshot({path:OUT+'ayuda-8-llevar.png', fullPage:true, clip: await desde(p,'.llevar',330)});
await b.close();
console.log('ok');
