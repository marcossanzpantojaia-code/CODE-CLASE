// Anillo de fotos · motor propio en WebGL 1, sin dependencias.
// Seis caras (tres fotos repetidas) en un prisma hexagonal; tres llamadas por fotograma, una por textura.
// Todo es función pura de la fase del reloj: el ciclo da media vuelta y cierra en el mismo encuadre.
(() => {
  const config = window.kpEscena;
  const p = Object.fromEntries(config.params.map((param) => [param.id, param.default]));
  const canvas = document.getElementById("canvas");
  const object = document.getElementById("objeto");
  const fallback = document.getElementById("respaldo");
  const notice = document.getElementById("aviso-estatico");
  const series = {};
  for (const img of document.querySelectorAll("img[data-serie]")) (series[img.dataset.serie] ??= []).push(img.src);
  const CAMERA = 4.2, NEAR = 0.5, FAR = 30, APOTHEM = 1.5 / Math.tan(Math.PI / 6);
  const MAX_PIXELS = 1600000;
  const DEG = Math.PI / 180;

  const vertex = `
    attribute vec3 esquina;                      // u, v, número de cara
    uniform float giro,hueco,cabeceo,dolly,escala,aspecto;
    varying vec2 v_uv;varying float v_frente,v_s;
    void main(){
      float a=esquina.z*1.04719755-giro,s=1.-hueco;
      vec3 l=vec3((esquina.x-.5)*3.*s,(.5-esquina.y)*2.*s,${APOTHEM.toFixed(4)});
      float c=cos(a),n=sin(a);
      vec3 w=vec3(c*l.x+n*l.z,l.y,-n*l.x+c*l.z-${APOTHEM.toFixed(4)});
      float cp=cos(cabeceo),sp=sin(cabeceo);
      w=vec3(w.x,cp*w.y-sp*w.z,sp*w.y+cp*w.z);
      float z=${CAMERA.toFixed(2)}-dolly-w.z;
      gl_Position=vec4(w.x*escala/aspecto,w.y*escala,${((FAR + NEAR) / (FAR - NEAR)).toFixed(5)}*z-${((2 * FAR * NEAR) / (FAR - NEAR)).toFixed(5)},z);
      v_uv=esquina.xy;v_frente=c;v_s=s;
    }`;
  const fragment = `
    precision mediump float;
    uniform sampler2D foto;uniform float separacion;uniform vec3 niebla,marco;
    varying vec2 v_uv;varying float v_frente,v_s;
    void main(){
      vec2 o=vec2(separacion,0.);
      vec3 c=vec3(texture2D(foto,v_uv+o).r,texture2D(foto,v_uv).g,texture2D(foto,v_uv-o).b);
      float s=v_s;
      float borde=min(min(v_uv.x,1.-v_uv.x)*3.*s,min(v_uv.y,1.-v_uv.y)*2.*s);
      c=mix(marco,c,smoothstep(.014,.022,borde));                        // paspartú fino del color del marco
      c=mix(c,niebla,(1.-clamp(v_frente,0.,1.))*.78);                    // perspectiva atmosférica: lejos, niebla
      gl_FragColor=vec4(c,1.);
    }`;

  let gl = null, program = null, shaders = [], buffer = null, textures = [], images = null, imagesFor = "", uploadedFor = "";
  let glReady = false, phase = 0, loc = {};

  function free() {
    if (!gl) return;
    if (buffer) gl.deleteBuffer(buffer);
    for (const t of textures) gl.deleteTexture(t);
    if (program) gl.deleteProgram(program);
    for (const s of shaders) gl.deleteShader(s);
    buffer = program = null;
    textures = [];
    shaders = [];
    glReady = false;
    uploadedFor = "";
  }
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    shaders.push(shader);
    return shader;
  }
  function init() {
    gl = canvas.getContext("webgl", { alpha: true, antialias: true, depth: true, stencil: false });
    if (!gl) return;
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.dataset.error = gl.getProgramInfoLog(program) || "programa";
      free();
      return;
    }
    loc = { esquina: gl.getAttribLocation(program, "esquina") };
    for (const u of ["giro", "hueco", "cabeceo", "dolly", "escala", "aspecto", "foto", "separacion", "niebla", "marco"])
      loc[u] = gl.getUniformLocation(program, u);
    // Caras ordenadas por textura (0 y 3, 1 y 4, 2 y 5): una llamada de 12 vértices por foto.
    const data = [];
    for (const face of [0, 3, 1, 4, 2, 5])
      for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) data.push(u, v, face);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    textures = [0, 1, 2].map(() => gl.createTexture());
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    glReady = true;
  }
  const ready = () => glReady && uploadedFor !== "";

  function upload() {
    if (!glReady || !images || uploadedFor === imagesFor) return;
    images.forEach((img, i) => {
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
    });
    uploadedFor = imagesFor;
    canvas.dataset.serie = imagesFor;
  }
  // La serie anterior sigue en el anillo hasta que llegan las tres fotos nuevas.
  let loading = "";
  function loadSeries() {
    const name = p.series;
    if (loading === name || imagesFor === name) return;
    loading = name;
    Promise.all(series[name].map((src) => new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    }))).then((loaded) => {
      if (loading !== name) return;
      loading = "";
      images = loaded;
      imagesFor = name;
      fallback.src = loaded[0].src;
      upload();
      render(phase);
      status();
    }, () => { if (loading === name) { loading = ""; status(); } });
  }

  function resize() {
    const rect = object.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const scale = Math.min(dpr, Math.sqrt(MAX_PIXELS / Math.max(1, rect.width * rect.height)));
    canvas.width = Math.max(1, Math.floor(rect.width * scale));
    canvas.height = Math.max(1, Math.floor(rect.height * scale));
    if (glReady) gl.viewport(0, 0, canvas.width, canvas.height);
  }

  // Curvas: C1 en todas las uniones (velocidad cero donde un tramo se encuentra con otro).
  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  // Giro: velocidad 60·x²·(1 − x)³, integrada. Arranca sin tirón (aceleración cero tras el amago), pico al 40 %
  // y frenada larga con aceleración cero al llegar.
  const settle = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (20 - 45 * x + 36 * x * x - 10 * x * x * x));
  const bump = (u, a, m, b) => (u <= m ? smooth((u - a) / (m - a)) : 1 - smooth((u - m) / (b - m)));
  // Giro del anillo en grados: reposo, amago de 2° hacia atrás (anticipación) y giro de 62° con frenada larga.
  function turn(u) {
    const k = Math.floor(u * 3), s = u * 3 - k;
    const local = s < 0.6 ? -2 * smooth((s - 0.47) / 0.13) : -2 + 62 * settle((s - 0.6) / 0.4);
    return 60 * k + local;
  }
  // Cámara: tres pistas desfasadas. Durante el reposo se acerca muy despacio (nunca está quieta) y cae rápido;
  // se aleja desde el amago, llega a su punto más lejano antes del pico del giro y vuelve a acercarse mientras
  // el anillo aún frena: la llegada a la foto nueva es un acercamiento, no una parada.
  function cameraAt(u) {
    const s = u * 3 - Math.floor(u * 3);
    return {
      dolly: 0.1 * bump(s, 0, 0.45, 0.62) - 1.25 * bump(s, 0.5, 0.66, 0.9),
      pitch: 1.2 * Math.sin(2 * Math.PI * u * 3 + 0.9) * DEG,
    };
  }
  let peak = 0;
  for (let i = 0; i < 600; i++) peak = Math.max(peak, Math.abs(turn((i + 0.5) / 600 + 1e-4) - turn((i + 0.5) / 600 - 1e-4)));
  const speed = (u) => Math.abs(turn(Math.min(0.9999, u + 1e-4)) - turn(Math.max(0, u - 1e-4))) / peak;
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

  function render(value) {
    phase = value;
    if (!ready()) return;
    const cam = cameraAt(value);
    const aspect = canvas.width / canvas.height;
    const card = document.documentElement.classList.contains("tarjeta") || document.documentElement.classList.contains("capa");
    // En horizontal se ven enteras las caras vecinas; en vertical la foto manda y las vecinas salen por los bordes.
    const share = aspect < 1 ? 0.86 : card ? 0.66 : 0.6;
    const fit = Math.min(card ? 0.74 : 0.66, (share * aspect) / 1.5);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniform1f(loc.giro, turn(value) * DEG);
    gl.uniform1f(loc.hueco, p.gap);
    gl.uniform1f(loc.cabeceo, cam.pitch);
    gl.uniform1f(loc.dolly, cam.dolly);
    gl.uniform1f(loc.escala, fit * CAMERA);
    gl.uniform1f(loc.aspecto, aspect);
    const split = p.chroma * 0.014 * speed(value) ** 2;
    gl.uniform1f(loc.separacion, split);
    gl.uniform3fv(loc.niebla, rgb(p.base));
    gl.uniform3fv(loc.marco, rgb(p.color));
    gl.uniform1i(loc.foto, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(loc.esquina);
    gl.vertexAttribPointer(loc.esquina, 3, gl.FLOAT, false, 0, 0);
    for (let t = 0; t < 3; t++) {
      gl.bindTexture(gl.TEXTURE_2D, textures[t]);
      gl.drawArrays(gl.TRIANGLES, t * 12, 12);
    }
    canvas.dataset.fase = value.toFixed(4);
    canvas.dataset.giro = turn(value).toFixed(3);
    canvas.dataset.dolly = cam.dolly.toFixed(4);
    canvas.dataset.separacion = split.toFixed(5);
  }

  let shown = null;
  let clock = null;
  function status() {
    const on = ready();
    const failed = !glReady || (!loading && !images);
    canvas.hidden = !on;
    fallback.hidden = on || !fallback.src;
    notice.hidden = !failed;
    document.getElementById("estado").textContent = on
      ? "Fotos en un anillo 3D con WebGL · Personalizable"
      : failed ? "Vista estática · WebGL no disponible" : "Cargando las fotos…";
    if (on || failed) window.parent.postMessage({ type: "kp:scene-ready", webgl: on }, "*");
    if (clock && shown !== on) clock.actualizar();
    shown = on;
  }

  init();
  resize();
  clock = window.crearReloj({ pintar: render, duracion: () => p.duration, visual: object, disponible: ready, liberar: free });
  const observer = new ResizeObserver(() => { resize(); render(phase); });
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
    for (const key of ["base", "color"]) document.body.style.setProperty("--" + key, p[key]);
    document.getElementById("titular").textContent = p.name;
    document.documentElement.classList.toggle("largo", p.name.length > 32);
    loadSeries();
    status();
    clock.actualizar();
  }
  canvas.addEventListener("webglcontextlost", (event) => { event.preventDefault(); glReady = false; clock.detener(); status(); }, { signal: clock.signal });
  canvas.addEventListener("webglcontextrestored", () => {
    shaders = [];
    init();
    resize();
    uploadedFor = "";
    upload();
    status();
  }, { signal: clock.signal });
  window.addEventListener("message", (event) => {
    if (event.data?.type === "kp:params") apply(event.data.params);
    else if (event.data?.type === "kp:replay") clock.replay();
  }, { signal: clock.signal });
  window.addEventListener("pagehide", () => observer.disconnect(), { once: true });
  apply(p);
})();
