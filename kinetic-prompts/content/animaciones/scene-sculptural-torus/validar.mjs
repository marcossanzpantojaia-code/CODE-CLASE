// Comprobaciones propias propuestas; no se han ejecutado.
export const config = { freezeAt: 3000, poster: { at: 1500 }, video: { start: 0, seconds: 6 } };
export const checks = [
  { name: 'El render usa una malla y un búfer de imagen dentro de presupuesto', async run(page, { base }) {
    const results = []; for (const width of [390, 1280]) { await page.setViewportSize({ width, height: 844 }); await page.goto(`${base}?loop=0`); results.push(await page.evaluate(() => { const canvas = document.querySelector('canvas'), gl = canvas.getContext('webgl'); return { rendered: !canvas.hidden, pixels: canvas.width * canvas.height, bytes: gl && !canvas.hidden ? gl.getBufferParameter(gl.ARRAY_BUFFER, gl.BUFFER_SIZE) : 0 }; })); }
    await page.setViewportSize({ width: 1280, height: 800 }); return { ok: results.every((r) => r.rendered && r.pixels <= 260000 && r.bytes === 276480), detail: JSON.stringify(results) };
  } },
  { name: 'El objeto cambia su render al girar y vuelve al inicio al cerrar', async run(page, { base, send, freeze }) {
    await page.goto(`${base}?loop=0`); await send(page, { type: 'kp:replay' }); await freeze(page, 0); const a = await page.screenshot(); await freeze(page, 3000); const b = await page.screenshot(); await freeze(page, 12000); const c = await page.screenshot();
    return { ok: !a.equals(b) && a.equals(c), detail: `PNG inicial/fase: ${a.equals(b)}; inicial/final: ${a.equals(c)}` };
  } },
  { name: 'Cambiar el grosor reconstruye la geometría y cambia la imagen', async run(page, { base, send }) {
    await page.goto(`${base}?loop=0`); const a = await page.screenshot(); await send(page, { type: 'kp:params', params: { thickness: 0.34, warp: 1 } }); const b = await page.screenshot();
    return { ok: !a.equals(b), detail: `Imagen idéntica: ${a.equals(b)}` };
  } },
  { name: 'La pérdida de contexto muestra el respaldo y la recuperación vuelve al canvas', async run(page, { base }) {
    await page.goto(`${base}?loop=0`); const available = await page.evaluate(() => { const gl = document.querySelector('canvas').getContext('webgl'); window.__kpLoss = gl?.getExtension('WEBGL_lose_context'); window.__kpLoss?.loseContext(); return Boolean(window.__kpLoss); });
    if (!available) return { ok: false, detail: 'La extensión de prueba no está disponible; falta medir este caso.' };
    await page.waitForTimeout(300); const lost = await page.locator('#respaldo').evaluate((el) => !el.hasAttribute('hidden'));
    await page.evaluate(() => window.__kpLoss.restoreContext()); await page.waitForTimeout(700); const restored = await page.locator('canvas').evaluate((el) => !el.hidden); await page.evaluate(() => { delete window.__kpLoss; });
    return { ok: lost && restored, detail: JSON.stringify({ lost, restored }) };
  } },
  { name: 'Movimiento reducido: canvas quieto y fundido al pulsar Reproducir', async run(page, { base, freeze }) {
    await page.emulateMedia({ reducedMotion: 'reduce' }); try { await page.goto(`${base}?loop=0`); const idle = await page.evaluate(() => document.getAnimations().length); await page.getByRole('button', { name: 'Reproducir', exact: true }).click(); await freeze(page, 160); const opacity = await page.locator('#objeto').evaluate((el) => Number(getComputedStyle(el).opacity)); return { ok: idle === 0 && opacity < 0.3, detail: JSON.stringify({ idle, opacity }) }; } finally { await page.emulateMedia({ reducedMotion: 'no-preference' }); }
  } },
];
