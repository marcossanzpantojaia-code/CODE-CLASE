// Motor propio para tres escenas procedurales. Cada demo lleva su copia local.
(() => {
  const config = window.kpEscena;
  const p = Object.fromEntries(config.params.map((param) => [param.id, param.default]));
  const kind = config.kind;
  const canvas = document.getElementById('canvas');
  const object = document.getElementById('objeto');
  const fallback = document.getElementById('respaldo');
  let gl, program, mesh, instances, vertexShader, fragmentShader, extension;
  let ready = false, vertexCount = 0, instanceCount = 1, currentPhase = 0, shapeKey = '';
  let locations = {};

  const vertexCommon = `attribute vec3 posicion;attribute vec3 normal;attribute float borde;attribute float instancia;
uniform float fase,aspecto,zoom,pose,cantidad,radio,tamano,inclinacion,altura,amplitud,individual,usarInstancias;
varying vec3 N;varying vec3 P;varying float B;varying float T;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void main(){float t=fase+pose;float j=usarInstancias>.5?instancia:individual;vec3 w;vec3 n;float tint=0.;`;
  const modelVertex = kind === 'mobius'
    ? `mat3 M=rz(.18*cos(t))*ry(t)*rx(.8+.2*sin(t));w=M*posicion;n=M*normal;`
    : kind === 'orbits'
      ? `float k=max(0.,j-1.);float band=mod(k,3.);float a=t+floor(k/3.)*6.2831853/ceil(cantidad/3.)+band*1.07;
      vec3 offset=j<.5?vec3(0.):rx((band-1.)*inclinacion)*vec3(cos(a)*radio,0.,sin(a)*radio);
      float s=j<.5?.47:tamano*(.85+.18*sin(j*2.4));mat3 M=rx(.25)*ry(.2*sin(t));w=M*(posicion*s+offset);n=M*normal;tint=j<.5?0.:.8+.15*sin(j);`
      : `float a=j*6.2831853/cantidad;float h=altura*(1.+amplitud*sin(t+a*2.));vec3 scale=vec3(.12,h*.5,.12);
      mat3 local=ry(a);mat3 M=rx(.4)*ry(t);w=M*(local*(posicion*scale)+vec3(cos(a)*radio,h*.5-.65,sin(a)*radio));n=M*local*normalize(normal/scale);tint=.35+.3*cos(a);`;
  const vertexEnd = `w*=min(aspecto,1.)*zoom;N=n;P=w;B=borde;T=tint;w.z-=4.2;float near=.1,far=24.;gl_Position=vec4(w.x*2.55/aspecto,w.y*2.55,((far+near)/(near-far))*w.z+(2.*far*near/(near-far)),-w.z);}`;
  const fragmentSource = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 N;varying vec3 P;varying float B;varying float T;
uniform vec3 color,secundario;uniform float rugosidad,metal;
void main(){vec3 n=normalize(N),v=normalize(vec3(0.,0.,4.2)-P);if(dot(n,v)<0.)n=-n;
vec3 l=normalize(vec3(-3.,4.,4.)),l2=normalize(vec3(3.,1.,2.));float d=max(dot(n,l),0.);
float spec=pow(max(dot(n,normalize(l+v)),0.),mix(180.,14.,rugosidad));float rim=pow(1.-max(dot(n,v),0.),3.);
vec3 r=reflect(-v,n);float strip=pow(max(0.,1.-abs(r.y-.28)),25.);float edge=smoothstep(.86,.99,abs(B));
vec3 pigment=mix(color,secundario,clamp(T,0.,1.));vec3 c=pigment*(.18+.75*d)+vec3(1.,.97,.92)*(spec*(.5+metal)+strip*metal*.6)+pigment*rim*.35;
c=mix(c,secundario*.8+spec,edge*.6);c=c/(c+vec3(.7));gl_FragColor=vec4(pow(c,vec3(.9)),1.);}`;

  function free() {
    if (!gl) return;
    if (mesh) gl.deleteBuffer(mesh);
    if (instances) gl.deleteBuffer(instances);
    if (program) gl.deleteProgram(program);
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    mesh = instances = program = vertexShader = fragmentShader = null;
    ready = false;
  }
  function normalized(v) { const size = Math.hypot(...v) || 1; return v.map((x) => x / size); }
  function cross(a, b) { return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]; }
  function mobius(u, v) {
    const k = p.twists === 'Giro y medio' ? 1.5 : .5;
    const radius = .86, q = radius + v*Math.cos(k*u), dq = -v*k*Math.sin(k*u);
    const position = [q*Math.cos(u),v*Math.sin(k*u),q*Math.sin(u)];
    const du = [dq*Math.cos(u)-q*Math.sin(u),v*k*Math.cos(k*u),dq*Math.sin(u)+q*Math.cos(u)];
    const dv = [Math.cos(k*u)*Math.cos(u),Math.sin(k*u),Math.cos(k*u)*Math.sin(u)];
    return [...position,...normalized(cross(du,dv)),v/p.width];
  }
  function sphere(a, b) {
    const point = [Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];
    return [...point,...point,0];
  }
  function roundedFace(face, u, v) {
    const axis = Math.floor(face/2), sign = face%2 ? -1 : 1;
    const point = [0,0,0]; point[axis] = sign; point[(axis+1)%3] = u; point[(axis+2)%3] = v;
    const inset = .7, center = point.map((x) => Math.min(inset,Math.max(-inset,x)));
    const normal = normalized(point.map((x,i) => x-center[i]));
    return [...center.map((x,i) => x+normal[i]*.3),...normal,0];
  }
  function geometry() {
    if (!ready) return;
    const key = kind === 'mobius' ? `${p.width}:${p.twists}` : kind;
    if (key === shapeKey) return;
    const data = [];
    const add = (a,b,c,d) => { for (const vertex of [a,b,c,a,c,d]) data.push(...vertex); };
    if (kind === 'mobius') {
      for (let i=0;i<128;i++) for (let j=0;j<12;j++) {
        const a=i*Math.PI/64,A=(i+1)*Math.PI/64,b=-p.width+2*p.width*j/12,B=-p.width+2*p.width*(j+1)/12;
        add(mobius(a,b),mobius(A,b),mobius(A,B),mobius(a,B));
      }
    } else if (kind === 'orbits') {
      for (let i=0;i<32;i++) for (let j=0;j<20;j++) {
        const a=i*Math.PI/16,A=(i+1)*Math.PI/16,b=j*Math.PI/20,B=(j+1)*Math.PI/20;
        add(sphere(a,b),sphere(A,b),sphere(A,B),sphere(a,B));
      }
    } else {
      for (let face=0;face<6;face++) for (let i=0;i<8;i++) for (let j=0;j<8;j++) {
        const u=-1+i/4,U=-1+(i+1)/4,v=-1+j/4,V=-1+(j+1)/4;
        const quad=[roundedFace(face,u,v),roundedFace(face,U,v),roundedFace(face,U,V),roundedFace(face,u,V)];
        if (face%2) quad.reverse(); // caras del lado negativo del eje: mismo sentido (antihorario visto desde fuera)
        add(...quad);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    vertexCount = data.length/7; shapeKey = key;
    canvas.dataset.vertices = String(vertexCount);
    canvas.dataset.geometryBytes = String(data.length*4);
  }
  function instanceData() {
    if (!ready) return;
    const count = kind === 'mobius' ? 1 : Math.round(p.count)+(kind==='orbits'?1:0);
    if (count === instanceCount && canvas.dataset.instancias) return;
    instanceCount = count;
    const data = Float32Array.from({length:count},(_,i)=>i);
    gl.bindBuffer(gl.ARRAY_BUFFER,instances); gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    canvas.dataset.instancias = String(count);
  }
  function init() {
    gl = canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:false});
    if (!gl) return;
    vertexShader = gl.createShader(gl.VERTEX_SHADER); gl.shaderSource(vertexShader,vertexCommon+modelVertex+vertexEnd); gl.compileShader(vertexShader);
    fragmentShader = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(fragmentShader,fragmentSource); gl.compileShader(fragmentShader);
    program = gl.createProgram(); gl.attachShader(program,vertexShader); gl.attachShader(program,fragmentShader); gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) { canvas.dataset.error=gl.getProgramInfoLog(program); free(); return; }
    gl.useProgram(program); extension=gl.getExtension('ANGLE_instanced_arrays');
    mesh=gl.createBuffer(); instances=gl.createBuffer();
    locations={}; for (const name of ['posicion','normal','borde','instancia']) locations[name]=gl.getAttribLocation(program,name);
    for (const name of ['fase','aspecto','zoom','pose','cantidad','radio','tamano','inclinacion','altura','amplitud','individual','usarInstancias','color','secundario','rugosidad','metal']) locations[name]=gl.getUniformLocation(program,name);
    gl.enable(gl.DEPTH_TEST);if(kind!=='mobius')gl.enable(gl.CULL_FACE); /* volúmenes cerrados: no se pintan las caras traseras */ gl.clearColor(0,0,0,0); ready=true; shapeKey=''; delete canvas.dataset.instancias;
    geometry(); instanceData();
  }
  function bindMesh() {
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
    for (const [name,size,offset] of [['posicion',3,0],['normal',3,12],['borde',1,24]]) {
      const loc=locations[name]; if(loc<0)continue;
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,size,gl.FLOAT,false,28,offset);
    }
  }
  function resize() {
    const rect=object.getBoundingClientRect(),factor=Math.min(.85,Math.sqrt(280000/Math.max(1,rect.width*rect.height)));
    canvas.width=Math.max(1,Math.floor(rect.width*factor));canvas.height=Math.max(1,Math.floor(rect.height*factor));
    if (ready) gl.viewport(0,0,canvas.width,canvas.height);
  }
  function rgb(hex) { return [1,3,5].map((i)=>parseInt(hex.slice(i,i+2),16)/255); }
  function render(phase) {
    currentPhase=phase; if(!ready)return;
    gl.useProgram(program);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);bindMesh();
    for (const [name,value] of Object.entries({fase:phase*Math.PI*2,aspecto:canvas.width/canvas.height,zoom:p.zoom*(document.documentElement.classList.contains('tarjeta')?(kind==='mobius'?1.5:1.15):1),pose:p.pose*Math.PI/180,cantidad:p.count??1,radio:p.radius??1.2,tamano:p.size??.12,inclinacion:(p.inclination??35)*Math.PI/180,altura:p.height??1,amplitud:p.amplitude??.4,rugosidad:p.roughness,metal:p.finish==='Cerámico'?.12:1})) gl.uniform1f(locations[name],value);
    gl.uniform3fv(locations.color,rgb(p.color));gl.uniform3fv(locations.secundario,rgb(p.secondary));
    const index=locations.instancia;let calls=0;
    if (extension && index>=0 && instanceCount>1) {
      gl.uniform1f(locations.usarInstancias,1);gl.bindBuffer(gl.ARRAY_BUFFER,instances);gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,1,gl.FLOAT,false,4,0);extension.vertexAttribDivisorANGLE(index,1);
      extension.drawArraysInstancedANGLE(gl.TRIANGLES,0,vertexCount,instanceCount);calls++;
      extension.vertexAttribDivisorANGLE(index,0);gl.disableVertexAttribArray(index);
    } else {
      gl.uniform1f(locations.usarInstancias,0);if(index>=0){gl.disableVertexAttribArray(index);gl.vertexAttrib1f(index,0);}
      for(let i=0;i<instanceCount;i++){gl.uniform1f(locations.individual,i);gl.drawArrays(gl.TRIANGLES,0,vertexCount);calls++;}
    }
    canvas.dataset.dibujos=String(calls);canvas.dataset.instancing=String(Boolean(extension&&instanceCount>1));
  }
  function status() {
    canvas.hidden=!ready;fallback.toggleAttribute('hidden',ready);
    document.getElementById('estado').textContent=ready?'Geometría propia · Personalizable en tiempo real':'Vista estática · WebGL no disponible';
    document.getElementById('aviso-estatico').hidden=ready;
    window.parent.postMessage({type:'kp:scene-ready',webgl:ready},'*');
  }
  init(); resize(); status();
  const clock=window.crearReloj({pintar:render,duracion:()=>p.duration,visual:object,disponible:()=>ready,liberar:free});
  const observer=new ResizeObserver(()=>{resize();render(currentPhase);});observer.observe(object);
  function apply(raw) {
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return;
    for(const param of config.params){const value=raw[param.id];if(param.type==='color'&&typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value))p[param.id]=value;else if(param.type==='range'&&typeof value==='number'&&Number.isFinite(value))p[param.id]=Math.min(param.max,Math.max(param.min,value));else if(param.type==='select'&&typeof value==='string'&&param.options.includes(value))p[param.id]=value;else if(param.type==='text'&&typeof value==='string')p[param.id]=value.slice(0,64);}
    if('count'in p)p.count=Math.round(p.count);
    for(const key of ['base','color','secondary'])document.body.style.setProperty('--'+key,p[key]);
    document.getElementById('titular').textContent=p.name;document.documentElement.classList.toggle('largo',p.name.length>32);
    geometry();instanceData();status();clock.actualizar();
  }
  canvas.addEventListener('webglcontextlost',(event)=>{event.preventDefault();ready=false;clock.detener();document.getElementById('reproducir').disabled=true;status();},{signal:clock.signal});
  canvas.addEventListener('webglcontextrestored',()=>{init();resize();status();clock.actualizar();},{signal:clock.signal});
  window.addEventListener('message',(event)=>{if(event.data?.type==='kp:params')apply(event.data.params);else if(event.data?.type==='kp:replay')clock.replay();},{signal:clock.signal});
  window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});apply(p);
})();

