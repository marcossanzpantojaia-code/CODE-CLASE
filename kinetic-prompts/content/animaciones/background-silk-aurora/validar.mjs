// Comprobaciones propias propuestas; no se han ejecutado.
export const config = { freezeAt: 3500, poster: { at: 2000 }, video: { start: 0, seconds: 7 } };
const states = (page) => page.evaluate(() => [...document.querySelectorAll('.cinta')].map((el) => { const css = getComputedStyle(el); return { transform: css.transform, opacity: css.opacity, filter: css.filter }; }));
export const checks = [
  { name: 'Las cuatro cintas cambian de posición sin filtros animados', async run(page, { base, send, freeze }) {
    await page.goto(`${base}?loop=0`); await send(page, { type: 'kp:replay' });
    await freeze(page, 0); const a = await states(page); await freeze(page, 3500); const b = await states(page);
    return { ok: a.length === 4 && b.every((item, i) => item.transform !== a[i].transform && item.filter === 'none'), detail: JSON.stringify({ a, b }) };
  } },
  { name: 'El ciclo vuelve a las mismas transformaciones y opacidades', async run(page, { base, send, freeze }) {
    await page.goto(`${base}?loop=0`); await send(page, { type: 'kp:replay' }); await freeze(page, 0); const a = await states(page); await freeze(page, 14000); const b = await states(page);
    return { ok: JSON.stringify(a) === JSON.stringify(b), detail: JSON.stringify({ a, b }) };
  } },
  { name: 'El modo capa oculta texto y conserva la base elegida', async run(page, { base, send }) {
    await page.goto(`${base}?loop=0&modo=capa`); await send(page, { type: 'kp:params', params: { base: '#162534', color: '#aabbcc', intensity: 0.3 } });
    const result = await page.evaluate(() => ({ text: getComputedStyle(document.querySelector('.contenido')).display, base: getComputedStyle(document.querySelector('#escena')).backgroundColor, opacity: Number(getComputedStyle(document.querySelector('.cinta')).opacity) }));
    return { ok: result.text === 'none' && result.base === 'rgb(22, 37, 52)' && result.opacity <= 0.3, detail: JSON.stringify(result) };
  } },
  { name: 'Movimiento reducido: quieto antes del clic y solo fundido después', async run(page, { base, freeze }) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    try { await page.goto(`${base}?loop=0`); const a = await states(page); const idle = await page.evaluate(() => document.getAnimations().length); await page.getByRole('button', { name: 'Reproducir', exact: true }).click(); await freeze(page, 160); const b = await states(page); const opacity = await page.locator('#luces').evaluate((el) => Number(getComputedStyle(el).opacity));
      return { ok: idle === 0 && JSON.stringify(a) === JSON.stringify(b) && opacity < 0.3, detail: JSON.stringify({ idle, opacity, a, b }) };
    } finally { await page.emulateMedia({ reducedMotion: 'no-preference' }); }
  } },
];
