// Medidas de Codex, ejecutadas y corregidas por Claude. Cada pieza incluye su copia autocontenida.
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
// Igualdad a la vista: ningún píxel se aparta más de 8/255. Tras animar, el navegador puede pasar el contenido a
// su propia capa y suavizar los bordes de un trazo con otro antialias (±5/255): no es un salto visible.
async function sameToTheEye(a,b){const [A,B]=await Promise.all([a,b].map(x=>sharp(x).raw().toBuffer()));if(A.length!==B.length)return false;for(let i=0;i<A.length;i++)if(Math.abs(A[i]-B[i])>8)return false;return true;}
const item=JSON.parse(readFileSync(new URL('./item.json',import.meta.url),'utf8'));
const kind=item.slug==='micro-radial-fill'?'radial':item.slug==='micro-spotlight-card'?'spotlight':'depth';
export const config={freezeAt:2400,poster:{at:2400},video:{start:0,seconds:6}};
export const checks=[
  {name:'La muestra cambia el render y cierra sobre el estado inicial sin activar acciones',async run(page,{base,send,freeze}){
    await page.goto(`${base}?loop=0`);const idle=await page.evaluate(()=>document.getAnimations().length);
    await send(page,{type:'kp:replay'});await freeze(page,0);const a=await page.locator('#objetivo').screenshot();
    await freeze(page,2400);const b=await page.locator('#objetivo').screenshot();
    await freeze(page,6000);const c=await page.locator('#objetivo').screenshot();
    const announcement=await page.locator('#anuncio').textContent();const closed=await sameToTheEye(a,c);
    return {ok:idle===0&&!a.equals(b)&&closed&&announcement==='',detail:JSON.stringify({idle,changed:!a.equals(b),closed,announcement})};
  }},
  {name:'La geometría propia cumple cobertura, seguimiento o límites de profundidad',async run(page,{base,send,freeze}){
    await page.goto(`${base}?loop=0`);
    if(kind==='radial'){
      await send(page,{type:'kp:replay'});await freeze(page,2400);
      const result=await page.evaluate(()=>{const target=document.querySelector('#objetivo'),fill=target.querySelector('.relleno'),box=target.getBoundingClientRect(),m=new DOMMatrix(getComputedStyle(fill).transform),r=parseFloat(getComputedStyle(fill).width)/2,x=m.e+r,y=m.f+r;return {r,scale:m.a,needed:Math.max(...[[0,0],[box.width,0],[0,box.height],[box.width,box.height]].map(([a,b])=>Math.hypot(a-x,b-y)))};});
      return {ok:result.scale>.999&&result.r>=result.needed,detail:JSON.stringify(result)};
    }
    const box=await page.locator('#objetivo').boundingBox();
    await page.mouse.move(box.x+box.width*.15,box.y+box.height*.2);await page.waitForTimeout(450);
    const before=await page.locator('#objetivo').boundingBox();
    await page.mouse.move(box.x+box.width*.85,box.y+box.height*.8);await page.waitForTimeout(450);
    if(kind==='spotlight'){
      const result=await page.evaluate(()=>{const t=document.querySelector('#objetivo'),a=t.querySelector('.luz-interna'),b=t.querySelector('.borde-luz'),m=new DOMMatrix(getComputedStyle(a).transform),n=new DOMMatrix(getComputedStyle(b).transform),r=parseFloat(getComputedStyle(a).width)/2,box=t.getBoundingClientRect();return {x:m.e+r,y:m.f+r,expectedX:box.width*.85,expectedY:box.height*.8,same:Math.abs(m.e-n.e)+Math.abs(m.f-n.f),opacity:Number(getComputedStyle(a).opacity)};});
      return {ok:Math.abs(result.x-result.expectedX)<2&&Math.abs(result.y-result.expectedY)<2&&result.same<.1&&result.opacity>0,detail:JSON.stringify(result)};
    }
    const after=await page.locator('#objetivo').boundingBox();
    const result=await page.evaluate(()=>{const m=new DOMMatrix(getComputedStyle(document.querySelector('.plano')).transform),front=new DOMMatrix(getComputedStyle(document.querySelector('.capa-frontal')).transform);return {angle:Math.acos(Math.max(-1,Math.min(1,(m.m11+m.m22+m.m33-1)/2)))*180/Math.PI,z:front.m43};});
    await page.mouse.move(1,1);await page.waitForTimeout(450);const neutral=await page.locator('.capa-frontal').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).m43);
    const stable=['x','y','width','height'].every(k=>Math.abs(before[k]-after[k])<.5);
    return {ok:stable&&result.angle>1&&result.angle<=Math.SQRT2*6+.5&&result.z>0&&result.z<=16.1&&Math.abs(neutral)<.1,detail:JSON.stringify({stable,...result,neutral})};
  }},
  {name:'El teclado activa el botón nativo sin navegación ni confirmación ficticia',async run(page,{base}){
    await page.goto(`${base}?loop=0`);const url=page.url();await page.locator('#objetivo').focus();
    await page.keyboard.press('Enter');const first=await page.locator('#anuncio').textContent();
    await page.keyboard.press('Space');const second=await page.locator('#anuncio').textContent();
    const type=await page.locator('#objetivo').getAttribute('type'),role=await page.locator('#objetivo').evaluate(el=>el.tagName);
    return {ok:role==='BUTTON'&&type==='button'&&first?.includes('Muestra activada')&&second===first&&page.url()===url&&first.includes('Sin acciones externas'),detail:JSON.stringify({role,type,first,second,url:page.url()})};
  }},
  {name:'Los textos configurados son literales y el nombre accesible no se duplica',async run(page,{base,send}){
    await page.goto(`${base}?loop=0`);await send(page,{type:'kp:params',params:{name:'<Tu idea & tú>',label:'Ver <opción> & seguir',cardTitle:'Proyecto propio',description:'Sin sector impuesto.'}});
    const result=await page.evaluate(()=>({title:document.querySelector('#titular').textContent,children:document.querySelector('#titular').childElementCount,labels:[...document.querySelectorAll('.etiqueta')].map(el=>el.textContent),accessible:document.querySelector('#objetivo').getAttribute('aria-label')}));
    return {ok:result.title==='<Tu idea & tú>'&&result.children===0&&result.labels.every(t=>t==='Ver <opción> & seguir')&&result.accessible===(kind==='spotlight'?'Proyecto propio. Ver <opción> & seguir':'Ver <opción> & seguir'),detail:JSON.stringify(result)};
  }},
  {name:'A 390 px y en miniatura mantiene ancho y objetivo de al menos 44 px con etiqueta larga',async run(page,{base,send}){
    const results=[];try{for(const height of [844,244]){await page.setViewportSize({width:390,height});await page.goto(`${base}?loop=0`);await send(page,{type:'kp:params',params:{label:'W'.repeat(40)}});results.push(await page.evaluate(()=>{const r=document.querySelector('#objetivo').getBoundingClientRect();return {width:document.documentElement.scrollWidth,targetWidth:r.width,targetHeight:r.height,elementWidth:document.querySelector('#objetivo').scrollWidth};}));}
      return {ok:results.every(r=>r.width===390&&r.targetHeight>=44&&r.targetWidth>=44&&r.elementWidth<=Math.ceil(r.targetWidth)),detail:JSON.stringify(results)};
    }finally{await page.setViewportSize({width:1280,height:800});}
  }},
  {name:'El movimiento reducido no gira ni desplaza el control y solo ofrece fundido',async run(page,{base,freeze}){
    await page.emulateMedia({reducedMotion:'reduce'});try{await page.goto(`${base}?loop=0`);const idle=await page.evaluate(()=>document.getAnimations().length);
      // Geometría (caja y transform de cada capa visible), no píxeles: el anillo de foco debe verse y no es movimiento.
      // Las capas invisibles (opacidad 0 o escala 0, como la luz o el relleno en reposo) pueden recolocarse sin verse.
      const geometry=()=>page.locator('#objetivo').evaluate(el=>{const visible=n=>{const c=getComputedStyle(n);if(Number(c.opacity)===0)return false;const m=new DOMMatrixReadOnly(c.transform==='none'?undefined:c.transform);return m.a*m.d-m.b*m.c!==0;};return JSON.stringify([el.getBoundingClientRect().toJSON(),...[el,...el.querySelectorAll('*')].filter(visible).map(n=>[n.className.baseVal??n.className,getComputedStyle(n).transform])]);});
      const initial=await geometry();await page.locator('#objetivo').focus();await page.waitForTimeout(400);const focused=await geometry();
      await page.getByRole('button',{name:'Reproducir',exact:true}).click();await freeze(page,160);const opacity=await page.locator('#objetivo').evaluate(el=>Number(getComputedStyle(el).opacity));
      const clock=await page.locator('#reloj').evaluate(el=>el.getAnimations().length);
      return {ok:idle===0&&initial===focused&&clock===0&&opacity<.3,detail:JSON.stringify({idle,sameGeometry:initial===focused,clock,opacity})};
    }finally{await page.emulateMedia({reducedMotion:'no-preference'});}
  }},
  {name:'Las tintas calculadas mantienen contraste en las superficies medidas',async run(page,{base,send}){
    await page.goto(`${base}?loop=0`);await send(page,{type:'kp:params',params:{surface:'#555555',color:'#ffffff',intensity:.5}});
    const result=await page.evaluate(()=>{const css=getComputedStyle(document.body),rgb=h=>[1,3,5].map(i=>parseInt(h.trim().slice(i,i+2),16)),l=rgb=>rgb.map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0),ratio=(a,b)=>(Math.max(l(a),l(b))+.05)/(Math.min(l(a),l(b))+.05);const surface=rgb(css.getPropertyValue('--surface')),color=rgb(css.getPropertyValue('--color')),a=Number(document.querySelector('#objetivo').dataset.lightIntensity),ink=rgb(css.getPropertyValue('--surface-ink')),active=rgb(css.getPropertyValue('--active-ink'));return {rest:ratio(surface,ink),active:ratio(color,active),light:Math.min(...Array.from({length:9},(_,i)=>ratio(surface.map((c,j)=>c+(color[j]-c)*a*i/8),ink)))};});
    return {ok:result.rest>=4.5&&result.active>=4.5&&result.light>=4.5,detail:JSON.stringify(result)};
  }},
];
