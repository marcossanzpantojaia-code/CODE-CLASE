// Medidas propuestas para Díptico en profundidad. No ejecutadas por Codex.
const DURATION = 1600;
export const config = { freezeAt: 800 + DURATION * 0.28, poster: { at: 800 + DURATION * 0.28 }, video: { start: 0, seconds: 3.6 + DURATION / 500 } };

export const checks = [
  {
    name: "La cobertura real tapa el viewport y la geometría intermedia cambia",
    async run(page, { base, send, freeze }) {
      const original = page.viewportSize(); const samples = [];
      try {
        for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
          await page.setViewportSize(viewport); await page.goto(`${base}?modo=capa&loop=0`);
          for (const variation of [{ depth:.8 },{ depth:2.2 }]) {
            await send(page, { type: "kp:params", params: variation }); await send(page, { type: "kp:replay" });
            await freeze(page, DURATION * 0.2);
            const moving = await page.evaluate(() => { const a=new DOMMatrix(getComputedStyle(document.querySelector(".hoja-0")).transform),b=new DOMMatrix(getComputedStyle(document.querySelector(".hoja-1")).transform); return a.m13*b.m13<0 && Math.abs(a.m13)>.01 && parseFloat(getComputedStyle(document.querySelector(".diptico")).perspective)>0; });
            await freeze(page, DURATION * 0.5);
            const cover = await page.evaluate(() => { const leaves=[...document.querySelectorAll(".hoja")]; const r=leaves.map(n=>n.getBoundingClientRect()); return r[0].left<=0 && r[1].right>=innerWidth && r[0].right>=r[1].left && r.every(b=>b.top<=0 && b.bottom>=innerHeight) && leaves.every(n=>Math.abs(new DOMMatrix(getComputedStyle(n).transform).m13)<.001); });
            await freeze(page, DURATION);
            const hidden = await page.evaluate(() => [...document.querySelectorAll(".hoja")].every(n=>Number(getComputedStyle(n).opacity)===0));
            samples.push({ width: viewport.width, variation, moving, cover, hidden });
          }
        }
      } finally { if (original) await page.setViewportSize(original); }
      return { ok: samples.every((r) => r.moving && r.cover && r.hidden), detail: JSON.stringify(samples) };
    },
  },
  {
    name: "El texto se inserta literal y el contraste se recalcula sobre los colores reales",
    async run(page, { base, send }) {
      await page.goto(`${base}?modo=capa&loop=0`); const samples = [];
      const text = '<img> Áñ & texto de marca muy largo';
      for (const color of ["#ffffff", "#000000", "#9d6bff"]) {
        await send(page, { type: "kp:params", params: { color, paper: color, name: text } });
        samples.push(await page.evaluate(() => {
          const titles = [...document.querySelectorAll('.hoja-titulo')];
          const lum = (value) => value.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => { const c = v / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }).reduce((s,v,i) => s + v * [.2126,.7152,.0722][i],0);
          return titles.map((node) => {
            const a = lum(getComputedStyle(node).color), b = lum(getComputedStyle(node.closest('.hoja')).backgroundColor);
            const parentStyle = getComputedStyle(node.parentElement);
            return { text: node.textContent, children: node.children.length, ratio: (Math.max(a,b)+.05)/(Math.min(a,b)+.05), width: node.scrollWidth, available: node.parentElement.clientWidth - parseFloat(parentStyle.paddingLeft) - parseFloat(parentStyle.paddingRight) };
          });
        }));
      }
      return { ok: samples.every((rows) => rows[0].text === text.slice(0,16) && rows.every((r) => r.children === 0 && r.ratio >= 4.5 && r.width <= r.available)), detail: JSON.stringify(samples) };
    },
  },
  {
    name: "Un aviso por replay y un único reloj después de repetir",
    async run(page, { base, send, freeze }) {
      await page.addInitScript(() => { window.__avisosCine = 0; addEventListener("message", (e) => { if (e.data?.type === "kp:covered") window.__avisosCine++; }); });
      await page.goto(`${base}?modo=capa&loop=0`);
      await send(page,{type:"kp:replay"}); await freeze(page,DURATION*.5); await freeze(page,DURATION*.8);
      const first = await page.evaluate(() => window.__avisosCine);
      await send(page,{type:"kp:replay"}); await freeze(page,DURATION*.5);
      const result = await page.evaluate(() => ({ events:window.__avisosCine, clocks:document.getAnimations().filter((a)=>a.effect.target.id==="reloj").length }));
      return {ok:first===1 && result.events===2 && result.clocks===1,detail:JSON.stringify({first,...result})};
    },
  },
  {
    name: "Movimiento reducido quieto y reproducción únicamente por opacidad",
    async run(page,{base}) {
      try {
        await page.emulateMedia({reducedMotion:"reduce"}); await page.goto(base); await page.waitForTimeout(200);
        const idle = await page.evaluate(() => document.getAnimations().length===0);
        await page.getByRole("button",{name:"Reproducir",exact:true}).click();
        const result = await page.evaluate(()=>({ hidden:getComputedStyle(document.querySelector('.diptico')).display==="none", keys:document.getAnimations().flatMap(a=>a.effect.getKeyframes().flatMap(k=>Object.keys(k))).filter(k=>!["offset","computedOffset","easing","composite"].includes(k)) }));
        return {ok:idle && result.hidden && result.keys.length>0 && result.keys.every(k=>k==="opacity"),detail:JSON.stringify({idle,...result})};
      } finally {await page.emulateMedia({reducedMotion:"no-preference"});}
    },
  },
];
