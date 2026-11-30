// Microinteracciones propias. Esta copia local no depende de la aplicación.
(() => {
  const config = window.kpMicro;
  const p = Object.fromEntries(config.params.map((param) => [param.id, param.default]));
  const kind = config.kind;
  const target = document.getElementById('objetivo');
  const cursor = document.getElementById('cursor');
  const zone = document.querySelector('.zona');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const motions = new Map();
  let pointerFrame = 0, pointer = null, inside = false, manual = false;
  let origin = { x: .18, y: .65 }, lastPoint = { x: .5, y: .5 }, lightIntensity = .3;
  let bounds = null, zoneBounds = null, touchInput = false;
  function measure() { bounds=target.getBoundingClientRect();zoneBounds=zone.getBoundingClientRect();return bounds; }

  const clamp = (x, lo=0, hi=1) => Math.min(hi, Math.max(lo,x));
  const channels = (hex) => [1,3,5].map((i) => parseInt(hex.slice(i,i+2),16));
  function luminance(rgb) { return rgb.map((c) => c/255).map((c) => c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4).reduce((sum,c,i) => sum+c*[.2126,.7152,.0722][i],0); }
  function ink(backgrounds) {
    const ys=backgrounds.map(luminance);
    const dark=Math.min(...ys.map(y=>(y+.05)/.05)),light=Math.min(...ys.map(y=>1.05/(y+.05)));
    return { color: dark>=light?'#000000':'#ffffff', contrast:Math.max(dark,light) };
  }
  function inks() {
    document.body.style.setProperty('--active-ink',ink([channels(p.color)]).color);
    const surface=channels(p.surface),accent=channels(p.color);
    let intensity=p.intensity??0,result;
    for(let attempt=0;attempt<60;attempt++) {
      const backgrounds=Array.from({length:9},(_,i)=>surface.map((c,j)=>c+(accent[j]-c)*intensity*i/8));
      result=ink(backgrounds); if(result.contrast>=4.5)break; intensity*=.85;
    }
    lightIntensity=intensity;
    document.body.style.setProperty('--surface-ink',result.color);
    target.dataset.lightIntensity=String(intensity);
  }
  function cancelMotions() { for(const animation of motions.values())animation.cancel();motions.clear(); }
  function style(node, values, animate=false, duration=p.duration) {
    if(!node)return;
    const current=animate?getComputedStyle(node):null;
    const before=current?Object.fromEntries(Object.keys(values).map(k=>[k,current[k]])):null;
    motions.get(node)?.cancel(); motions.delete(node); Object.assign(node.style,values);
    if(!animate||reduced.matches)return;
    const animation=node.animate([before,values],{duration:duration*1000,easing:'cubic-bezier(.22,1,.36,1)'});
    motions.set(node,animation);
    animation.finished.then(()=>{if(motions.get(node)===animation)motions.delete(node);}).catch(()=>{});
  }
  function draw(active,x=.5,y=.5,animate=false,movementOnly=false) {
    if(reduced.matches)active=0;
    const box=bounds??measure();
    if(kind==='radial') {
      const ox=x*box.width,oy=y*box.height;
      const radius=Math.max(Math.hypot(ox,oy),Math.hypot(box.width-ox,oy),Math.hypot(ox,box.height-oy),Math.hypot(box.width-ox,box.height-oy))+2;
      const fill=target.querySelector('.relleno'),diameter=`${radius*2}px`;
      if(fill.style.width!==diameter){fill.style.width=diameter;fill.style.height=diameter;}
      style(fill,{transform:`translate(${ox-radius}px,${oy-radius}px) scale(${active})`},animate);
      style(target.querySelector('.tinta-base'),{opacity:String(1-active)},animate);
      style(target.querySelector('.tinta-activa'),{opacity:String(active)},animate);
    } else if(kind==='spotlight') {
      const transform=`translate(${x*box.width-p.radius}px,${y*box.height-p.radius}px)`;
      for(const selector of ['.borde-luz','.luz-interna']) {
        const node=target.querySelector(selector),diameter=`${p.radius*2}px`;
        if(node.style.width!==diameter){node.style.width=diameter;node.style.height=diameter;}
        // La posición es estática por lote de puntero; el fundido solo anima opacity.
        node.style.transform=transform;
        if(!movementOnly)style(node,{opacity:String(active*(selector==='.borde-luz'?.9:lightIntensity))},animate);
      }
    } else {
      const rx=-(y*2-1)*p.tilt*active,ry=(x*2-1)*p.tilt*active;
      style(target.querySelector('.plano'),{transform:`rotateX(${rx}deg) rotateY(${ry}deg)`},animate,movementOnly?Math.min(p.duration,.12):p.duration);
      if(!movementOnly) {
        style(target.querySelector('.capa-frontal'),{transform:`translateZ(${p.depth*active}px) translateY(${-2*active}px)`},animate);
        style(target.querySelector('.capa-trasera'),{transform:`translateZ(${-p.depth*.4}px)`},animate);
        style(target.querySelector('.flecha'),{transform:`translate3d(${3*active}px,${-3*active}px,${p.depth*.5*active}px)`},animate);
      }
    }
  }
  function demo(phase) {
    if(manual)return;
    if(target.disabled){draw(0);cursor.style.opacity='0';return;}
    const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
    const active=smooth((phase-.10)/.12)*(1-smooth((phase-.66)/.15));
    const x=.18+.64*smooth((phase-.15)/.45),y=.65-.3*Math.sin(phase*Math.PI*2);
    draw(active,kind==='radial'?.18:x,kind==='radial'?.65:y);
    const a=bounds??measure(),b=zoneBounds;
    cursor.style.transform=`translate(${a.left-b.left+x*a.width}px,${a.top-b.top+y*a.height}px)`;
    cursor.style.opacity=reduced.matches?'0':String(active*.8);
  }
  function cleanup() { cancelMotions(); cancelAnimationFrame(pointerFrame); }
  const clock=window.crearReloj({pintar:demo,duracion:()=>6,visual:target,liberar:cleanup});
  function takeOver() { manual=true;clock.detener();cursor.style.opacity='0'; }
  function reset() { manual=false;inside=false;pointer=null;cancelAnimationFrame(pointerFrame);pointerFrame=0;cancelMotions();document.getElementById('anuncio').textContent=''; }
  function point(event) {
    const rect=measure();
    return {x:clamp((event.clientX-rect.left)/Math.max(1,rect.width)),y:clamp((event.clientY-rect.top)/Math.max(1,rect.height))};
  }
  target.addEventListener('pointerenter',event=>{
    if(target.disabled||!fine.matches||event.pointerType==='touch')return;
    takeOver();inside=true;origin=lastPoint=point(event);draw(1,origin.x,origin.y,true);
  },{signal:clock.signal});
  target.addEventListener('pointermove',event=>{
    if(!inside||!fine.matches||reduced.matches||kind==='radial')return;
    pointer={clientX:event.clientX,clientY:event.clientY};
    if(pointerFrame)return;
    pointerFrame=requestAnimationFrame(()=>{pointerFrame=0;if(!pointer||!inside)return;lastPoint=point(pointer);draw(1,lastPoint.x,lastPoint.y,kind==='depth',true);});
  },{signal:clock.signal});
  function leave() {
    if(!inside)return;inside=false;pointer=null;cancelAnimationFrame(pointerFrame);pointerFrame=0;
    const focused=target.matches(':focus-visible');
    draw(focused?1:0,kind==='radial'?origin.x:.5,kind==='radial'?origin.y:.5,true);
  }
  target.addEventListener('pointerleave',leave,{signal:clock.signal});
  target.addEventListener('pointercancel',leave,{signal:clock.signal});
  target.addEventListener('pointerdown',event=>{touchInput=event.pointerType==='touch';},{signal:clock.signal});
  target.addEventListener('keydown',()=>{touchInput=false;},{signal:clock.signal});
  target.addEventListener('focus',()=>{if(!inside){takeOver();measure();origin={x:.5,y:.5};draw(touchInput?0:1,.5,.5,true);}},{signal:clock.signal});
  target.addEventListener('blur',()=>{if(!inside)draw(0,.5,.5,true);},{signal:clock.signal});
  target.addEventListener('click',()=>{
    if(target.disabled)return;
    takeOver();
    document.getElementById('anuncio').textContent=`Muestra activada: «${p.label}». Sin acciones externas.`;
    // Un toque no mantiene un hover simulado ni obliga a tocar por segunda vez.
    if(!fine.matches||touchInput)draw(0);
  },{signal:clock.signal});
  function apply(raw) {
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return;
    reset();
    for(const param of config.params) {
      const value=raw[param.id];
      if(param.type==='color'&&typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value))p[param.id]=value;
      else if(param.type==='range'&&typeof value==='number'&&Number.isFinite(value))p[param.id]=clamp(value,param.min,param.max);
      else if(param.type==='select'&&typeof value==='string'&&param.options.includes(value))p[param.id]=value;
      else if(param.type==='text'&&typeof value==='string')p[param.id]=value.slice(0,param.id==='description'?140:param.id==='label'?40:64);
    }
    for(const key of ['base','surface','color','ink'])document.body.style.setProperty('--'+key,p[key]);
    inks();document.getElementById('titular').textContent=p.name;document.documentElement.classList.toggle('largo',p.name.length>32);
    target.querySelectorAll('.etiqueta').forEach(node=>{node.textContent=p.label;});
    target.setAttribute('aria-label',kind==='spotlight'?`${p.cardTitle}. ${p.label}`:p.label);
    target.classList.toggle('rectangular',p.shape==='Rectangular');
    if(kind==='spotlight') {
      target.querySelector('.card-title').textContent=p.cardTitle;
      const description=target.querySelector('.descripcion');description.textContent=p.description;description.id='descripcion-tarjeta';target.setAttribute('aria-describedby',description.id);
    }
    bounds=null;zoneBounds=null;clock.actualizar();
  }
  window.addEventListener('message',event=>{if(event.data?.type==='kp:params')apply(event.data.params);else if(event.data?.type==='kp:replay'){reset();clock.replay();}},{signal:clock.signal});
  document.getElementById('reproducir').addEventListener('click',reset,{signal:clock.signal});
  reduced.addEventListener('change',()=>{reset();draw(0);},{signal:clock.signal});
  fine.addEventListener('change',()=>{inside=false;pointer=null;cancelMotions();draw(0);},{signal:clock.signal});
  const resize=new ResizeObserver(()=>{measure();if(manual)draw(inside?1:0,kind==='radial'?origin.x:lastPoint.x,kind==='radial'?origin.y:lastPoint.y);});resize.observe(target);
  window.addEventListener('scroll',()=>{bounds=null;zoneBounds=null;},{capture:true,passive:true,signal:clock.signal});
  window.addEventListener('pagehide',()=>resize.disconnect(),{once:true});
  apply(p);
})();
