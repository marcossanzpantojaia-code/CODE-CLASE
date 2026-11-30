// Comprobaciones propias (de Codex, ejecutadas y corregidas por Claude).
export const config = { freezeAt: 2500, poster: { at: 1200 }, video: { start: 0, seconds: 5 } };
export const checks = [
  { name: 'Una cuarta parte del ciclo desplaza la malla un cuarto de celda', async run(page, { base, send, freeze }) {
    await page.goto(`${base}?loop=0`); await send(page, { type: 'kp:params', params: { cell: 64, duration: 10 } }); await send(page, { type: 'kp:replay' }); await freeze(page, 2500);
    const result = await page.locator('.malla').evaluate((el) => ({ y: new DOMMatrixReadOnly(getComputedStyle(el).transform).m42, tile: getComputedStyle(el).backgroundSize }));
    // La malla son dos degradados (líneas horizontales y verticales): backgroundSize sale una vez por capa.
    return { ok: Math.abs(result.y - 16) < 0.2 && result.tile.split(', ').every((t) => t === '64px 64px'), detail: JSON.stringify(result) };
  } },
  { name: 'La perspectiva es real y las capas desplazadas no usan filtros', async run(page, { base }) {
    await page.goto(`${base}?loop=0`); const result = await page.evaluate(() => ({ perspective: getComputedStyle(document.querySelector('.plano')).perspective, matrix: getComputedStyle(document.querySelector('.inclinacion')).transform, filter: getComputedStyle(document.querySelector('.malla')).filter }));
    return { ok: parseFloat(result.perspective) > 0 && result.matrix.startsWith('matrix3d') && result.filter === 'none', detail: JSON.stringify(result) };
  } },
  { name: 'La malla sobredimensionada cubre su plano en ambos anchos', async run(page, { base }) {
    const results = []; for (const width of [390, 1280]) { await page.setViewportSize({ width, height: 844 }); await page.goto(`${base}?loop=0`); results.push(await page.evaluate(() => { const mesh = document.querySelector('.malla'), plane = mesh.parentElement; return { viewport: innerWidth, document: document.documentElement.scrollWidth, width: mesh.offsetWidth, parent: plane.offsetWidth, height: mesh.offsetHeight, parentHeight: plane.offsetHeight }; })); }
    await page.setViewportSize({ width: 1280, height: 800 }); return { ok: results.every((r) => r.document <= r.viewport && r.width > r.parent && r.height > r.parentHeight), detail: JSON.stringify(results) };
  } },
  { name: 'Con movimiento reducido no existe un reloj en marcha', async run(page, { base }) {
    await page.emulateMedia({ reducedMotion: 'reduce' }); try { await page.goto(base); const result = await page.evaluate(() => ({ animations: document.getAnimations().length, y: new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.malla')).transform).m42 })); return { ok: result.animations === 0 && result.y === 0, detail: JSON.stringify(result) }; } finally { await page.emulateMedia({ reducedMotion: 'no-preference' }); }
  } },
];
