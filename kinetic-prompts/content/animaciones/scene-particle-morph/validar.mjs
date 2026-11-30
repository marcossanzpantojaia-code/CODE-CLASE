// Medidas de Codex, ejecutadas por Claude.
// 4 s del morph: miles de puntos en movimiento no bajan de 600 KB en 6 s (774 KB) ni en 4,5 s (628 KB) con CRF 44.
export const config = { freezeAt: 6000, poster: { at: 8000 }, video: { start: 2, seconds: 4 } };
export const checks = [
  { name: 'La densidad y el búfer reales se reducen en móvil', async run(page, { base }) {
    const results = [];
    try {
      for (const width of [390,1280]) {
        await page.setViewportSize({ width, height: 844 }); await page.goto(`${base}?loop=0`);
        results.push(await page.evaluate(() => {
          const canvas = document.querySelector('canvas'), gl = canvas.getContext('webgl');
          return { rendered: !canvas.hidden, pixels: canvas.width*canvas.height, bytes: gl && !canvas.hidden ? gl.getBufferParameter(gl.ARRAY_BUFFER, gl.BUFFER_SIZE) : 0 };
        }));
      }
      return { ok: results[0].bytes === 2160*8 && results[1].bytes === 3600*8 && results.every((r) => r.rendered && r.pixels <= 280000), detail: JSON.stringify(results) };
    } finally { await page.setViewportSize({ width:1280,height:800 }); }
  } },
  { name: 'El morph cambia de superficie y el ciclo vuelve a la imagen inicial', async run(page, { base, send, freeze }) {
    await page.goto(`${base}?loop=0`); await send(page, { type:'kp:replay' });
    await freeze(page,0); const a = await page.locator('#objeto').screenshot();
    await freeze(page,8000); const b = await page.locator('#objeto').screenshot();
    await freeze(page,16000); const c = await page.locator('#objeto').screenshot();
    return { ok: !a.equals(b) && a.equals(c), detail: `Esfera/destino iguales: ${a.equals(b)}; inicio/final: ${a.equals(c)}` };
  } },
  { name: 'Elegir hélice cambia el destino real del morph', async run(page, { base, send, freeze }) {
    await page.goto(`${base}?loop=0`); await send(page,{type:'kp:replay'}); await freeze(page,8000);
    const ring = await page.locator('#objeto').screenshot();
    await send(page,{type:'kp:params',params:{shape:'Esfera y hélice',dispersion:.6}});
    await send(page,{type:'kp:replay'}); await freeze(page,8000); const helix = await page.locator('#objeto').screenshot();
    return { ok: !ring.equals(helix), detail: `Destinos idénticos: ${ring.equals(helix)}` };
  } },
  { name: 'POINTS dibuja la cantidad solicitada sin reasignar búferes en cada fase', async run(page, { base, send, freeze }) {
    await page.addInitScript(() => {
      window.__kpPoints = []; window.__kpUploads = 0;
      const proto = WebGLRenderingContext.prototype, draw = proto.drawArrays, upload = proto.bufferData;
      proto.drawArrays = function (...args) { window.__kpPoints.push({ mode:args[0],count:args[2] }); return draw.apply(this,args); };
      proto.bufferData = function (...args) { window.__kpUploads++; return upload.apply(this,args); };
    });
    await page.setViewportSize({width:1280,height:800}); await page.goto(`${base}?loop=0`);
    await send(page,{type:'kp:params',params:{count:6000}}); await send(page,{type:'kp:replay'}); await freeze(page,0);
    const initial = await page.evaluate(() => window.__kpUploads);
    await freeze(page,4000); await page.screenshot(); const after = await page.evaluate(() => ({uploads:window.__kpUploads,last:window.__kpPoints.at(-1)}));
    return { ok: after.last?.mode === 0 && after.last?.count === 6000 && after.uploads === initial, detail: JSON.stringify({initial,...after}) };
  } },
  { name: 'El titular es texto literal y los rangos no aceptan valores inválidos', async run(page, { base, send }) {
    await page.goto(`${base}?loop=0`); await send(page,{type:'kp:params',params:{name:'<Una idea & otra>',count:1000000,size:999,shape:'otro'}});
    const text = await page.locator('#titular').textContent(), children = await page.locator('#titular *').count();
    const rendered = await page.locator('canvas').evaluate((el) => !el.hidden);
    const bytes = await page.evaluate(() => { const gl=document.querySelector('canvas').getContext('webgl'); return gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE); });
    const expected = await page.evaluate(() => matchMedia('(max-width:600px)').matches ? 3600*8 : 6000*8);
    return { ok: text === '<Una idea & otra>' && children === 0 && rendered && bytes === expected, detail: JSON.stringify({text,children,rendered,bytes,expected}) };
  } },
  { name: 'La preferencia reducida deja el reloj quieto y permite fundido tras clic', async run(page, { base, freeze }) {
    await page.emulateMedia({reducedMotion:'reduce'});
    try {
      await page.goto(`${base}?loop=0`); const idle=await page.evaluate(()=>document.getAnimations().length);
      await page.getByRole('button',{name:'Reproducir',exact:true}).click(); await freeze(page,160);
      const opacity=await page.locator('#objeto').evaluate(el=>Number(getComputedStyle(el).opacity));
      const clock=await page.locator('#reloj').evaluate(el=>el.getAnimations().length);
      return {ok:idle===0&&clock===0&&opacity<.3,detail:JSON.stringify({idle,clock,opacity})};
    } finally { await page.emulateMedia({reducedMotion:'no-preference'}); }
  } },
  { name: 'La pérdida y recuperación del contexto alterna respaldo y render', async run(page, { base }) {
    await page.goto(`${base}?loop=0`);
    const available=await page.evaluate(()=>{window.__kpLoss=document.querySelector('canvas').getContext('webgl')?.getExtension('WEBGL_lose_context');window.__kpLoss?.loseContext();return Boolean(window.__kpLoss);});
    if(!available)return {ok:false,detail:'No hay WEBGL_lose_context para medir recuperación.'};
    await page.waitForTimeout(300);const fallback=await page.locator('#respaldo').isVisible();
    await page.evaluate(()=>window.__kpLoss.restoreContext());await page.waitForTimeout(700);const rendered=await page.locator('canvas').isVisible();
    await page.evaluate(()=>{delete window.__kpLoss;});return {ok:fallback&&rendered,detail:JSON.stringify({fallback,rendered})};
  } },
  { name: 'El encuadre compacto separa las cajas de texto y objeto sin desbordamiento', async run(page, { base, send }) {
    await page.setViewportSize({width:390,height:244});
    try {
      await page.goto(`${base}?loop=0`); await send(page,{type:'kp:params',params:{name:'W'.repeat(64)}});
      const result=await page.evaluate(()=>{const text=document.querySelector('.texto').getBoundingClientRect(),object=document.querySelector('#objeto').getBoundingClientRect();return {textRight:text.right,objectLeft:object.left,height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth};});
      return {ok:result.textRight<=result.objectLeft&&result.height<=244&&result.width===390,detail:JSON.stringify(result)};
    } finally {await page.setViewportSize({width:1280,height:800});}
  } },
];
