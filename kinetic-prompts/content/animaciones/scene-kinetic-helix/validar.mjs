// Plantilla propia: se copia en cada pieza y se configura por sus datos locales.
// Propuesta sin ejecutar. Las mediciones consultan el render y búferes reales.
const kind = 'helix';
const expectedBytes = 64512;
export const config = { freezeAt: 4000, poster: { at: 2000 }, video: { start: 0, seconds: 6 } };
export const checks = [
  { name: 'La malla real y el búfer de imagen respetan sus presupuestos', async run(page, { base }) {
    const results = [];
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 844 }); await page.goto(`${base}?loop=0`);
      results.push(await page.evaluate(() => {
        const canvas = document.querySelector('canvas'), gl = canvas.getContext('webgl');
        const sizes = [];
        if (gl && !canvas.hidden) {
          const previous = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
          for (let i = 0; i < gl.getParameter(gl.MAX_VERTEX_ATTRIBS); i++) {
            const buffer = gl.getVertexAttrib(i, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING);
            if (buffer) { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); sizes.push(gl.getBufferParameter(gl.ARRAY_BUFFER, gl.BUFFER_SIZE)); }
          }
          gl.bindBuffer(gl.ARRAY_BUFFER, previous);
        }
        return { rendered: !canvas.hidden, pixels: canvas.width * canvas.height, sizes };
      }));
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    return { ok: results.every((r) => r.rendered && r.pixels <= 280000 && r.sizes.includes(expectedBytes)), detail: JSON.stringify(results) };
  } },
  { name: 'El ciclo cambia la imagen y cierra sobre el encuadre inicial', async run(page, { base, send, freeze }) {
    await page.goto(`${base}?loop=0`); await send(page, { type: 'kp:replay' });
    await freeze(page, 0); const start = await page.locator('#objeto').screenshot();
    await freeze(page, 4000); const quarter = await page.locator('#objeto').screenshot();
    await freeze(page, 16000); const end = await page.locator('#objeto').screenshot();
    return { ok: !start.equals(quarter) && start.equals(end), detail: `Inicial/cuarto idénticos: ${start.equals(quarter)}; inicial/final: ${start.equals(end)}` };
  } },
  { name: 'Los controles de forma modifican el render, conservando el titular literal', async run(page, { base, send }) {
    await page.goto(`${base}?loop=0`); const start = await page.locator('#objeto').screenshot();
    const shape = kind === 'mobius' ? { width: 0.5, twists: 'Giro y medio' } : kind === 'orbits' ? { radius: 1.6, inclination: 70, size: 0.18 } : { twist: 540, width: 0.8, height: 2.4, amplitude: 0.5 };
    await send(page, { type: 'kp:params', params: shape }); const changed = await page.locator('#objeto').screenshot();
    await send(page, { type: 'kp:params', params: { name: '<Ideas & formas>' } });
    const text = await page.locator('#titular').textContent(); const injected = await page.locator('#titular *').count();
    return { ok: !start.equals(changed) && text === '<Ideas & formas>' && injected === 0, detail: JSON.stringify({ changed: !start.equals(changed), text, injected }) };
  } },
  { name: 'Las llamadas reales dibujan el número solicitado de piezas', async run(page, { base, send }) {
    await page.addInitScript(() => {
      window.__kpDraws = [];
      const prototype = WebGLRenderingContext.prototype;
      const draw = prototype.drawArrays, extension = prototype.getExtension;
      prototype.drawArrays = function (...args) { window.__kpDraws.push({ count: 1, vertices: args[2] }); return draw.apply(this, args); };
      prototype.getExtension = function (...args) {
        const result = extension.apply(this, args);
        if (args[0] === 'ANGLE_instanced_arrays' && result && !result.__kpWrapped) {
          const drawInstanced = result.drawArraysInstancedANGLE.bind(result);
          result.drawArraysInstancedANGLE = (...values) => { window.__kpDraws.push({ count: values[3], vertices: values[2] }); return drawInstanced(...values); };
          result.__kpWrapped = true;
        }
        return result;
      };
    });
    await page.goto(`${base}?loop=0`); await page.evaluate(() => { window.__kpDraws = []; });
    await send(page, { type: 'kp:params', params: kind === 'mobius' ? { pose: 45 } : { count: 12 } });
    const calls = await page.evaluate(() => window.__kpDraws);
    const pieces = kind === 'mobius' ? 1 : kind === 'orbits' ? 13 : 12;
    const vertices = expectedBytes / 28;
    // ResizeObserver puede volver a dibujar la misma fase: medir el último lote.
    const last = calls.at(-1); const total = last?.count > 1 ? last.count : calls.slice(-pieces).reduce((sum, call) => sum + call.count, 0);
    return { ok: total === pieces && calls.length > 0 && calls.every((call) => call.vertices === vertices), detail: JSON.stringify({ pieces, total, calls }) };
  } },
  { name: 'Movimiento reducido conserva la geometría quieta y ofrece un fundido', async run(page, { base, freeze }) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    try {
      await page.goto(`${base}?loop=0`); const idle = await page.evaluate(() => document.getAnimations().length);
      await page.getByRole('button', { name: 'Reproducir', exact: true }).click(); await freeze(page, 160);
      const opacity = await page.locator('#objeto').evaluate((el) => Number(getComputedStyle(el).opacity));
      const clock = await page.locator('#reloj').evaluate((el) => el.getAnimations().length);
      return { ok: idle === 0 && clock === 0 && opacity < 0.3, detail: JSON.stringify({ idle, clock, opacity }) };
    } finally { await page.emulateMedia({ reducedMotion: 'no-preference' }); }
  } },
  { name: 'El respaldo aparece tras perder WebGL y se recupera el render', async run(page, { base }) {
    await page.goto(`${base}?loop=0`);
    const available = await page.evaluate(() => { window.__kpLoss = document.querySelector('canvas').getContext('webgl')?.getExtension('WEBGL_lose_context'); window.__kpLoss?.loseContext(); return Boolean(window.__kpLoss); });
    if (!available) return { ok: false, detail: 'No se dispone de WEBGL_lose_context para medir este caso.' };
    await page.waitForTimeout(300); const fallback = await page.locator('#respaldo').isVisible();
    await page.evaluate(() => window.__kpLoss.restoreContext()); await page.waitForTimeout(700);
    const rendered = await page.locator('canvas').isVisible();
    await page.evaluate(() => { delete window.__kpLoss; });
    return { ok: fallback && rendered, detail: JSON.stringify({ fallback, rendered }) };
  } },
  { name: 'El encuadre compacto separa texto y objeto sin desbordamiento', async run(page, { base, send }) {
    await page.setViewportSize({ width:390,height:244 });
    try {
      await page.goto(`${base}?loop=0`); await send(page,{type:'kp:params',params:{name:'W'.repeat(64)}});
      const result=await page.evaluate(()=>{const text=document.querySelector('.texto').getBoundingClientRect(),object=document.querySelector('#objeto').getBoundingClientRect();return {textRight:text.right,objectLeft:object.left,height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth};});
      return {ok:result.textRight<=result.objectLeft&&result.height<=244&&result.width===390,detail:JSON.stringify(result)};
    } finally { await page.setViewportSize({width:1280,height:800}); }
  } },
];


