/*
 * Imágenes del canal de YouTube «Euclidio Matemático».
 *
 *   node _docs/youtube/generar.mjs   (necesita el paquete playwright;
 *                                     CHROME=<ruta> usa otro Chromium)
 *
 * - banner.html → banner.png (2560×1440). Todo el contenido va dentro de la
 *   franja central de 1546×423, la única que YouTube muestra en el teléfono.
 * - perfil.svg → perfil.png (800×800). YouTube la recorta en círculo.
 *
 * El retrato es el símbolo latex-icono-euclidio de _includes/latex/iconos.html,
 * copiado en los dos archivos: si cambia allá, cópialo aquí.
 */
import { chromium } from 'playwright';
const dir = new URL('./', import.meta.url).pathname;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage({ viewport: { width: 2560, height: 1440 } });
await p.goto('file://' + dir + 'banner.html');
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
await p.screenshot({ path: dir + 'banner.png' });
await p.setViewportSize({ width: 800, height: 800 });
await p.goto('file://' + dir + 'perfil.svg');
await p.screenshot({ path: dir + 'perfil.png' });
await b.close();
