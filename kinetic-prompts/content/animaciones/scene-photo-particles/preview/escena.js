// Foto en partículas · motor propio en WebGL 1, sin dependencias.
// Dos llamadas por fotograma: la foto (un cuadro con textura) y las partículas (POINTS).
// Todo es función pura de la fase del reloj: congelar, repetir y cerrar el bucle dan el mismo fotograma.
(() => {
  const config = window.kpEscena;
  const p = Object.fromEntries(config.params.map((param) => [param.id, param.default]));
  const canvas = document.getElementById("canvas");
  const object = document.getElementById("objeto");
  const fallback = document.getElementById("respaldo");
  const notice = document.getElementById("aviso-estatico");
  const sources = Object.fromEntries(
    [...document.querySelectorAll("img[data-foto]")].map((img) => [
      img.dataset.foto,
      { src: img.src, focus: img.dataset.foco.split(" ").map(Number) },
    ]),
  );
  const PHOTO_ASPECT = 1.5;
  const MAX_PIXELS = 1600000; // tope del lienzo: la foto se ve nítida sin disparar el coste
  const CAMERA = 4.2;

  // Función de la banda, compartida por la foto y las partículas (mismo texto en los dos shaders):
  // la foto se borra exactamente donde despegan las partículas y reaparece donde aterrizan.
  const band = `
    uniform float fase,modo,fuerza;uniform vec2 foco;
    float barrido(vec2 uv){
      float d;
      if(modo<.5){d=uv.x*.82+.09+.08*sin(uv.y*9.+sin(uv.x*5.)*1.7);}
      else{vec2 q=(uv-foco)*vec2(1.5,1.);d=length(q)/1.75*.86+.06*sin(atan(q.y,q.x)*5.+length(q)*7.);}
      return clamp(d,0.,1.);
    }
    float local(float P,float d){return clamp((P-.62*d)/.38,0.,1.);}
    float vuelo(vec2 uv){
      float d=barrido(uv);
      float lo=local(clamp((fase-.10)/.36,0.,1.),d);
      float li=local(clamp((fase-.56)/.36,0.,1.),d);
      float salida=lo*lo*lo*(4.-3.*lo);                       // despega despacio y acelera: pico al 2/3
      float vuelta=1.-(1.-li)*(1.-li)*(1.-li)*(1.+3.*li);     // vuelve rápido y aterriza con peso: pico al 1/3
      return salida*(1.-vuelta);
    }`;
  const camera = `
    uniform float yaw,pitch,dolly,escala,aspecto;uniform vec2 centro;
    vec4 proyectar(vec3 w){
      float cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
      w=vec3(cy*w.x+sy*w.z,w.y,-sy*w.x+cy*w.z);
      w=vec3(w.x,cp*w.y-sp*w.z,sp*w.y+cp*w.z);
      float z=${CAMERA.toFixed(2)}-dolly-w.z;
      return vec4(w.x*escala/aspecto+centro.x*z,w.y*escala+centro.y*z,0.,z);
    }
    vec3 lugar(vec2 uv){return vec3((uv.x-.5)*${(PHOTO_ASPECT * 2).toFixed(2)},(.5-uv.y)*2.,0.);}`;

  const photoVertex = `
    attribute vec2 esquina;varying vec2 v_uv;
    ${camera}
    void main(){v_uv=esquina;gl_Position=proyectar(lugar(esquina));}`;
  const photoFragment = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform sampler2D foto;varying vec2 v_uv;
    ${band}
    void main(){
      float a=1.-smoothstep(0.,.06,vuelo(v_uv));
      gl_FragColor=vec4(texture2D(foto,v_uv).rgb*a,a);
    }`;
  const pointsVertex = `
    attribute vec2 celda;attribute vec4 color;
    uniform vec2 rejilla;uniform float tamano,maximo;uniform vec3 luz;
    varying vec3 v_color;varying float v_alfa,v_suave;
    ${band}
    ${camera}
    float azar(vec2 c,float k){return fract(sin(dot(c,vec2(12.9898,78.233))+k)*43758.5453);}
    vec2 remolino(vec2 q,float t){                              // rotacional de un potencial: no crea ni destruye partículas
      float dx=1.3*cos(1.3*q.x+t)*cos(1.1*q.y-.6*t)-1.02*cos(2.3*q.y-1.7*q.x+.8*t);
      float dy=-1.1*sin(1.3*q.x+t)*sin(1.1*q.y-.6*t)+1.38*cos(2.3*q.y-1.7*q.x+.8*t);
      return vec2(dy,-dx);
    }
    void main(){
      vec2 uv=(celda+.5)/rejilla;
      float f=vuelo(uv);
      if(f<.001){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;}
      float r1=azar(celda,0.),r2=azar(celda,3.1),lum=dot(color.rgb,vec3(.2126,.7152,.0722));
      vec3 casa=lugar(uv);
      vec2 viento=normalize(vec2(1.,.16));                     // el viento siempre sopla hacia fuera del texto
      if(modo>.5)viento=viento*.8+normalize(casa.xy-lugar(foco).xy+vec2(.001))*.3;  // y se abre un poco desde el foco
      vec2 plano=viento*(.3+.5*r1)*(.55+.6*lum)+remolino(casa.xy*1.4,fase*12.566)*.2+vec2(0.,(lum-.45)*.45);
      vec3 w=casa+vec3(plano,(.1+.8*lum*r2))*fuerza*f;   // lo claro sube y se acerca; lo oscuro pesa y cae
      gl_Position=proyectar(w);
      gl_PointSize=clamp(tamano*${CAMERA.toFixed(2)}/gl_Position.w*(1.+.55*f),1.,maximo);
      v_color=mix(color.rgb,luz,f*(.04+.42*lum*lum));      // solo las luces se tiñen
      v_alfa=1.-.18*f;
      v_suave=clamp(w.z*.9,0.,.8);                            // lo que se acerca a cámara se desenfoca
    }`;
  const pointsFragment = `
    precision mediump float;
    varying vec3 v_color;varying float v_alfa,v_suave;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;
      float a=(1.-smoothstep(.62-.55*v_suave,1.,d))*v_alfa;
      gl_FragColor=vec4(v_color*a,a);
    }`;

  let gl = null, photoProgram = null, pointsProgram = null, shaders = [], quad = null, cells = null, colors = null, texture = null;
  let glReady = false, image = null, imageFor = "", imageKey = "", count = 0, grid = [1, 1], phase = 0, maxPoint = 32;
  let loc = { photo: {}, points: {} };

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    shaders.push(shader);
    return shader;
  }
  function link(vertex, fragment, attributes, uniforms) {
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "programa");
    const out = { program };
    for (const a of attributes) out[a] = gl.getAttribLocation(program, a);
    for (const u of uniforms) out[u] = gl.getUniformLocation(program, u);
    return out;
  }
  const SHARED = ["fase", "modo", "fuerza", "foco", "yaw", "pitch", "dolly", "escala", "aspecto", "centro"];
  function free() {
    if (!gl) return;
    for (const b of [quad, cells, colors]) if (b) gl.deleteBuffer(b);
    if (texture) gl.deleteTexture(texture);
    for (const pr of [photoProgram, pointsProgram]) if (pr) gl.deleteProgram(pr);
    for (const s of shaders) gl.deleteShader(s);
    quad = cells = colors = texture = photoProgram = pointsProgram = null;
    shaders = [];
    glReady = false;
    imageKey = "";
    count = 0;
  }
  function init() {
    gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true });
    if (!gl) return;
    try {
      loc.photo = link(photoVertex, photoFragment, ["esquina"], [...SHARED, "foto"]);
      loc.points = link(pointsVertex, pointsFragment, ["celda", "color"], [...SHARED, "rejilla", "tamano", "maximo", "luz"]);
    } catch (error) {
      canvas.dataset.error = String(error.message);
      free();
      return;
    }
    photoProgram = loc.photo.program;
    pointsProgram = loc.points.program;
    quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    cells = gl.createBuffer();
    colors = gl.createBuffer();
    texture = gl.createTexture();
    maxPoint = Math.min(64, gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    glReady = true;
  }
  // La foto anterior sigue en pantalla mientras llega la nueva: nunca hay un hueco sin imagen.
  const ready = () => glReady && imageKey !== "" && count > 0;

  // Colores por celda: la foto reducida a la rejilla (media del área, no un píxel suelto).
  function geometry() {
    if (!glReady || !image) return;
    const wanted = Math.round(p.count * (matchMedia("(max-width: 600px)").matches ? 0.6 : 1));
    const cols = Math.round(Math.sqrt(wanted * PHOTO_ASPECT));
    const rows = Math.round(cols / PHOTO_ASPECT);
    const key = `${imageFor}|${cols}`;
    if (canvas.dataset.geometria === key && imageKey === imageFor) return;
    const small = document.createElement("canvas");
    small.width = cols;
    small.height = rows;
    const ctx = small.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, cols, rows);
    const rgba = ctx.getImageData(0, 0, cols, rows).data;
    const index = new Float32Array(cols * rows * 2);
    for (let j = 0, k = 0; j < rows; j++) for (let i = 0; i < cols; i++, k += 2) { index[k] = i; index[k + 1] = j; }
    gl.bindBuffer(gl.ARRAY_BUFFER, cells);
    gl.bufferData(gl.ARRAY_BUFFER, index, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, colors);
    gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(rgba.buffer, rgba.byteOffset, rgba.byteLength), gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    count = cols * rows;
    grid = [cols, rows];
    imageKey = imageFor;
    canvas.dataset.geometria = key;
    canvas.dataset.foto = imageFor;
    canvas.dataset.particulas = String(count);
    canvas.dataset.bytes = String(index.byteLength + rgba.byteLength);
  }

  let loading = "";
  function loadPhoto() {
    const name = p.photo;
    if (loading === name || imageFor === name) return;
    loading = name;
    const next = new Image();
    next.crossOrigin = "anonymous";
    next.decoding = "async";
    next.onload = () => {
      if (loading !== name) return;
      loading = "";
      image = next;
      imageFor = name;
      fallback.src = next.src;
      geometry();
      render(phase);
      status();
    };
    next.onerror = () => { if (loading === name) { loading = ""; status(); } };
    next.src = sources[name].src;
  }

  function resize() {
    const rect = object.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const scale = Math.min(dpr, Math.sqrt(MAX_PIXELS / Math.max(1, rect.width * rect.height)));
    canvas.width = Math.max(1, Math.floor(rect.width * scale));
    canvas.height = Math.max(1, Math.floor(rect.height * scale));
    canvas.dataset.escalaPixel = scale.toFixed(3);
    if (glReady) gl.viewport(0, 0, canvas.width, canvas.height);
  }
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  // Joroba C1: 0 en a, 1 en m, 0 en b (subida y bajada con smoothstep).
  const s = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const bump = (u, a, m, b) => (u <= m ? s((u - a) / (m - a)) : 1 - s((u - m) / (b - m)));
  // Cámara: tres pistas que no arrancan ni paran a la vez (desfase de Artiukh) y un contragiro de anticipación.
  function cameraAt(u) {
    const deg = Math.PI / 180;
    return {
      yaw: (-2.5 + 7.5 * bump(u, 0.08, 0.5, 0.95) - 1.5 * bump(u, 0, 0.07, 0.14)) * deg,
      pitch: 1.5 * Math.sin(2 * Math.PI * u + 0.6) * deg,
      dolly: 0.35 * bump(u, 0.05, 0.4, 0.8),
    };
  }
  function shared(l, u) {
    const cam = cameraAt(u);
    const aspect = canvas.width / canvas.height;
    const card = document.documentElement.classList.contains("tarjeta") || document.documentElement.classList.contains("capa");
    const fit = Math.min(card ? 0.8 : 0.74, ((card ? 0.86 : 0.8) * aspect) / PHOTO_ASPECT);
    const lateral = p.direction === "De izquierda a derecha";
    const focus = sources[imageFor || p.photo].focus;
    gl.uniform1f(l.fase, u);
    gl.uniform1f(l.modo, lateral ? 0 : 1);
    gl.uniform1f(l.fuerza, p.strength);
    gl.uniform2f(l.foco, focus[0], focus[1]);
    gl.uniform1f(l.yaw, cam.yaw);
    gl.uniform1f(l.pitch, cam.pitch);
    gl.uniform1f(l.dolly, cam.dolly);
    gl.uniform1f(l.escala, fit * CAMERA);
    gl.uniform1f(l.aspecto, aspect);
    gl.uniform2f(l.centro, lateral && !card ? -0.08 : 0, 0);
    return fit;
  }
  function render(value) {
    phase = value;
    if (!ready()) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(photoProgram);
    shared(loc.photo, value);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(loc.photo.foto, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(loc.photo.esquina);
    gl.vertexAttribPointer(loc.photo.esquina, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(loc.photo.esquina);

    gl.useProgram(pointsProgram);
    const fit = shared(loc.points, value);
    gl.uniform2f(loc.points.rejilla, grid[0], grid[1]);
    // En reposo cada punto mide una celda (teselan la foto: sin huecos en el relevo foto → partículas).
    gl.uniform1f(loc.points.tamano, ((fit * canvas.height) / grid[1]) * 1.15);
    gl.uniform1f(loc.points.maximo, maxPoint);
    gl.uniform3fv(loc.points.luz, rgb(p.color));
    gl.bindBuffer(gl.ARRAY_BUFFER, cells);
    gl.enableVertexAttribArray(loc.points.celda);
    gl.vertexAttribPointer(loc.points.celda, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, colors);
    gl.enableVertexAttribArray(loc.points.color);
    gl.vertexAttribPointer(loc.points.color, 4, gl.UNSIGNED_BYTE, true, 0, 0);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.disableVertexAttribArray(loc.points.celda);
    gl.disableVertexAttribArray(loc.points.color);
    canvas.dataset.fase = value.toFixed(4);
  }

  let shown = null;
  function status() {
    const on = ready();
    const failed = !glReady || (!loading && !image);
    canvas.hidden = !on;
    fallback.hidden = on || !fallback.src;
    notice.hidden = !failed;
    document.getElementById("estado").textContent = on
      ? "Fotografía y partículas en WebGL · Personalizable"
      : failed ? "Vista estática · WebGL no disponible" : "Cargando la foto…";
    if (on || failed) window.parent.postMessage({ type: "kp:scene-ready", webgl: on }, "*");
    // Solo se reinicia el reloj cuando cambia la disponibilidad (llega la primera foto, se pierde el contexto).
    if (clock && shown !== on) clock.actualizar();
    shown = on;
  }

  init();
  resize();
  let clock = null;
  clock = window.crearReloj({ pintar: render, duracion: () => p.duration, visual: object, disponible: ready, liberar: free });
  const observer = new ResizeObserver(() => { resize(); geometry(); render(phase); });
  observer.observe(object);

  function apply(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
    for (const param of config.params) {
      const value = raw[param.id];
      if (param.type === "color" && typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) p[param.id] = value;
      else if (param.type === "range" && typeof value === "number" && Number.isFinite(value)) p[param.id] = Math.min(param.max, Math.max(param.min, value));
      else if (param.type === "select" && typeof value === "string" && param.options.includes(value)) p[param.id] = value;
      else if (param.type === "text" && typeof value === "string") p[param.id] = value.slice(0, 64);
    }
    p.count = Math.round(p.count);
    for (const key of ["base", "color"]) document.body.style.setProperty("--" + key, p[key]);
    document.getElementById("titular").textContent = p.name;
    document.documentElement.classList.toggle("largo", p.name.length > 32);
    loadPhoto();
    geometry();
    status();
    clock.actualizar();
  }
  canvas.addEventListener("webglcontextlost", (event) => { event.preventDefault(); glReady = false; clock.detener(); status(); }, { signal: clock.signal });
  canvas.addEventListener("webglcontextrestored", () => {
    shaders = [];
    init();
    resize();
    delete canvas.dataset.geometria;
    geometry();
    status();
  }, { signal: clock.signal });
  window.addEventListener("message", (event) => {
    if (event.data?.type === "kp:params") apply(event.data.params);
    else if (event.data?.type === "kp:replay") clock.replay();
  }, { signal: clock.signal });
  window.addEventListener("pagehide", () => observer.disconnect(), { once: true });
  apply(p);
})();
