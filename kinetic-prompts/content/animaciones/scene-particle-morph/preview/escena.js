// Superficies de puntos propias. Un búfer de semillas, una llamada de dibujo.
(() => {
  const config = window.kpEscena;
  const p = Object.fromEntries(config.params.map((param) => [param.id, param.default]));
  const canvas = document.getElementById('canvas');
  const object = document.getElementById('objeto');
  const fallback = document.getElementById('respaldo');
  let gl, program, buffer, vertexShader, fragmentShader;
  let ready = false, count = 0, phase = 0, pixelScale = 1, maximumSize = 32;
  let locations = {};
  const vertexSource = `
    attribute vec2 semilla;
    uniform float fase,aspecto,zoom,pose,tamano,escalaPixel,maximo,dispersion,helice;
    varying mediump float tinte,profundidad;
    mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
    mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
    void main(){
      float i=semilla.x,f=semilla.y,a=i*2.39996323,b=i*1.41421356;
      float y=1.-2.*f,r=sqrt(max(0.,1.-y*y));
      vec3 origen=vec3(r*cos(a),y,r*sin(a))*1.08;
      vec3 anillo=vec3((.84+.32*cos(b))*cos(a),.32*sin(b),(.84+.32*cos(b))*sin(a));
      float h=f*12.5663706;
      vec3 espiral=vec3(.76*cos(h)+.13*cos(a), (f-.5)*2.15+.13*sin(a), .76*sin(h)+.13*sin(b));
      // Progreso local por punto (Artiukh): una ola que recorre la superficie de arriba abajo, con algo de azar,
      // en lugar de que todos los puntos salgan y lleguen a la vez. A la vuelta, lo último en salir vuelve primero.
      float P=.5-.5*cos(fase),d=f*.85+.15*fract(i*.618034);
      float m=smoothstep(.08,.92,clamp((P-.35*d)/.65,0.,1.));
      vec3 destino=mix(anillo,espiral,helice);
      vec3 desvio=vec3(sin(a+b),cos(a-b),sin(b*.7))*dispersion*sin(m*3.14159265);
      vec3 w=mix(origen,destino,m)+desvio;
      w=rx(.25+.12*sin(fase))*ry(pose+fase)*w;
      w*=min(aspecto,1.)*zoom/(1.+dispersion*.35);
      tinte=.5+.5*sin(a);profundidad=clamp((w.z+1.6)/3.2,0.,1.);
      w.z-=4.2;
      float near=.1,far=24.;
      gl_Position=vec4(w.x*2.55/aspecto,w.y*2.55,((far+near)/(near-far))*w.z+2.*far*near/(near-far),-w.z);
      gl_PointSize=clamp(tamano*escalaPixel*4.2/(-w.z),1.,maximo);
    }`;
  const fragmentSource = `
    precision mediump float;
    uniform vec3 color,secundario;
    varying mediump float tinte,profundidad;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;
      vec3 n=vec3(q,sqrt(max(0.,1.-d)));
      float luz=.35+.65*max(dot(n,normalize(vec3(-.4,.7,1.))),0.);
      vec3 c=mix(color,secundario,tinte*.7)*luz*(.5+.5*profundidad);
      gl_FragColor=vec4(c,1.-smoothstep(.60,1.,d));
    }`;

  function free() {
    if (!gl) return;
    if (buffer) gl.deleteBuffer(buffer);
    if (program) gl.deleteProgram(program);
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    buffer = program = vertexShader = fragmentShader = null;
    ready = false;
  }
  function geometry() {
    if (!ready) return;
    const next = Math.round(p.count * (matchMedia('(max-width: 600px)').matches ? .6 : 1));
    if (next === count && canvas.dataset.vertices) return;
    count = next;
    const data = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) { data[i * 2] = i; data[i * 2 + 1] = (i + .5) / count; }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    canvas.dataset.vertices = String(count);
    canvas.dataset.geometryBytes = String(data.byteLength);
  }
  function init() {
    gl = canvas.getContext('webgl', { alpha: true, antialias: true, depth: true, stencil: false });
    if (!gl) return;
    vertexShader = gl.createShader(gl.VERTEX_SHADER); gl.shaderSource(vertexShader, vertexSource); gl.compileShader(vertexShader);
    fragmentShader = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(fragmentShader, fragmentSource); gl.compileShader(fragmentShader);
    program = gl.createProgram(); gl.attachShader(program, vertexShader); gl.attachShader(program, fragmentShader); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.dataset.error = gl.getProgramInfoLog(program); free(); return; }
    gl.useProgram(program);
    locations = { semilla: gl.getAttribLocation(program, 'semilla') };
    for (const name of ['fase','aspecto','zoom','pose','tamano','escalaPixel','maximo','dispersion','helice','color','secundario']) locations[name] = gl.getUniformLocation(program, name);
    maximumSize = Math.min(48, gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]);
    buffer = gl.createBuffer(); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0,0,0,0);
    ready = true; delete canvas.dataset.vertices; geometry();
  }
  function resize() {
    const rect = object.getBoundingClientRect();
    const factor = Math.min(.85, Math.sqrt(280000 / Math.max(1, rect.width * rect.height)));
    canvas.width = Math.max(1, Math.floor(rect.width * factor)); canvas.height = Math.max(1, Math.floor(rect.height * factor));
    pixelScale = canvas.width / Math.max(1, rect.width);
    if (ready) { gl.viewport(0, 0, canvas.width, canvas.height); geometry(); }
  }
  function rgb(hex) { return [1,3,5].map((i) => parseInt(hex.slice(i, i+2), 16) / 255); }
  function render(value) {
    phase = value; if (!ready) return;
    gl.useProgram(program); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.enableVertexAttribArray(locations.semilla);
    gl.vertexAttribPointer(locations.semilla, 2, gl.FLOAT, false, 8, 0);
    const uniforms = { fase: value * Math.PI * 2, aspecto: canvas.width / canvas.height,
      zoom: p.zoom * (document.documentElement.classList.contains('tarjeta') ? 1.15 : 1),
      pose: p.pose * Math.PI / 180, tamano: p.size, escalaPixel: pixelScale, maximo: maximumSize,
      dispersion: p.dispersion, helice: p.shape === 'Esfera y hélice' ? 1 : 0 };
    for (const [name, uniform] of Object.entries(uniforms)) gl.uniform1f(locations[name], uniform);
    gl.uniform3fv(locations.color, rgb(p.color)); gl.uniform3fv(locations.secundario, rgb(p.secondary));
    gl.drawArrays(gl.POINTS, 0, count);
    canvas.dataset.dibujos = '1'; canvas.dataset.morph = String(.5 - .5 * Math.cos(value * Math.PI * 2));
  }
  function status() {
    canvas.hidden = !ready; fallback.toggleAttribute('hidden', ready);
    document.getElementById('estado').textContent = ready ? 'Puntos con profundidad · Formas que se transforman' : 'Vista estática · WebGL no disponible';
    document.getElementById('aviso-estatico').hidden = ready;
    window.parent.postMessage({ type: 'kp:scene-ready', webgl: ready }, '*');
  }
  init(); resize(); status();
  const clock = window.crearReloj({ pintar: render, duracion: () => p.duration, visual: object, disponible: () => ready, liberar: free });
  const observer = new ResizeObserver(() => { resize(); render(phase); }); observer.observe(object);
  function apply(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
    for (const param of config.params) {
      const value = raw[param.id];
      if (param.type === 'color' && typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)) p[param.id] = value;
      else if (param.type === 'range' && typeof value === 'number' && Number.isFinite(value)) p[param.id] = Math.min(param.max, Math.max(param.min, value));
      else if (param.type === 'select' && typeof value === 'string' && param.options.includes(value)) p[param.id] = value;
      else if (param.type === 'text' && typeof value === 'string') p[param.id] = value.slice(0, 64);
    }
    p.count = Math.round(p.count);
    for (const key of ['base','color','secondary']) document.body.style.setProperty('--'+key, p[key]);
    document.getElementById('titular').textContent = p.name; document.documentElement.classList.toggle('largo', p.name.length > 32);
    geometry(); status(); clock.actualizar();
  }
  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); ready = false; clock.detener(); document.getElementById('reproducir').disabled = true; status(); }, { signal: clock.signal });
  canvas.addEventListener('webglcontextrestored', () => { init(); resize(); status(); clock.actualizar(); }, { signal: clock.signal });
  window.addEventListener('message', (event) => { if (event.data?.type === 'kp:params') apply(event.data.params); else if (event.data?.type === 'kp:replay') clock.replay(); }, { signal: clock.signal });
  window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
  apply(p);
})();

