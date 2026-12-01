// Salto entre fotos · motor propio en WebGL 1, sin dependencias.
// Una llamada por fotograma: un cuadro a pantalla de lienzo que muestrea dos fotos (la que se va y la que llega).
// La cámara es la escala (en logaritmo) alrededor del punto de interés de cada foto; todo sale de la fase del reloj.
(() => {
  const config = window.kpEscena;
  const p = Object.fromEntries(config.params.map((param) => [param.id, param.default]));
  const canvas = document.getElementById("canvas");
  const object = document.getElementById("objeto");
  const fallback = document.getElementById("respaldo");
  const notice = document.getElementById("aviso-estatico");
  const series = {};
  for (const img of document.querySelectorAll("img[data-serie]"))
    (series[img.dataset.serie] ??= []).push({ src: img.src, focus: img.dataset.foco.split(" ").map(Number) });
  const MAX_PIXELS = 1600000;
  const MARGIN = 1.08; // recorte base: el giro y el amago nunca enseñan el borde de la foto
  const CUT = 0.78; // instante del corte dentro de cada tercio (máxima velocidad)
  const FADE = 0.012; // dos o tres fotogramas de mezcla alrededor del corte (Marriott)

  const vertex = `
    attribute vec2 esquina;varying vec2 v_uv;
    void main(){v_uv=esquina;gl_Position=vec4(esquina*2.-1.,0.,1.);}`;
  const fragment = `
    precision mediump float;
    uniform sampler2D fotoA,fotoB;
    uniform vec2 focoA,focoB,recorte;uniform float zoomA,zoomB,mezcla,desenfoque,separacion,giro,aspecto;
    uniform vec3 marco;
    varying vec2 v_uv;
    vec2 camara(vec2 uv){                                       // lienzo → foto: giro alrededor del centro y recorte
      vec2 q=(uv-.5)*vec2(aspecto,1.);
      float c=cos(giro),s=sin(giro);
      q=vec2(c*q.x-s*q.y,s*q.x+c*q.y)/vec2(aspecto,1.);
      return .5+q*recorte*vec2(1.,-1.);                          // y de la foto hacia abajo (como la imagen)
    }
    vec3 muestra(sampler2D t,vec2 uv,vec2 f,float z){
      vec2 q=f+(uv-f)/z;
      if(desenfoque<.0005&&separacion<.00005)return texture2D(t,q).rgb;
      vec3 c=vec3(0.);
      // Desfase por píxel de las muestras (ruido de gradiente entrelazado): una estela continua, no cinco copias.
      float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      for(int i=0;i<5;i++){                                    // desenfoque radial hacia el foco, en la dirección del salto
        float k=(float(i)+j)*.2;
        vec2 r=f+(uv-f)/(z*(1.+desenfoque*k));
        c+=vec3(texture2D(t,f+(r-f)*(1.-separacion)).r,texture2D(t,r).g,texture2D(t,f+(r-f)*(1.+separacion)).b);
      }
      return c*.2;
    }
    void main(){
      vec2 uv=camara(v_uv);
      vec3 c=mezcla<.999?muestra(fotoA,uv,focoA,zoomA):vec3(0.);
      if(mezcla>.001)c=mix(c,muestra(fotoB,uv,focoB,zoomB),mezcla);
      vec2 b=min(v_uv,1.-v_uv)*vec2(aspecto,1.);
      c=mix(marco,c,smoothstep(.006,.011,min(b.x,b.y)));        // paspartú quieto: el marco es la cámara
      gl_FragColor=vec4(c,1.);
    }`;

  let gl = null, program = null, shaders = [], buffer = null, textures = [], images = null, imagesFor = "", uploadedFor = "";
  let glReady = false, phase = 0, loc = {}, focus = [];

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
    gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false });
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
    for (const u of ["fotoA", "fotoB", "focoA", "focoB", "recorte", "zoomA", "zoomB", "mezcla", "desenfoque", "separacion", "giro", "aspecto", "marco"])
      loc[u] = gl.getUniformLocation(program, u);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    textures = [0, 1, 2].map(() => gl.createTexture());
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
    focus = series[imagesFor].map((photo) => photo.focus);
    canvas.dataset.serie = imagesFor;
  }
  // La serie anterior sigue en pantalla hasta que llegan las tres fotos nuevas.
  let loading = "";
  function loadSeries() {
    const name = p.series;
    if (loading === name || imagesFor === name) return;
    loading = name;
    Promise.all(series[name].map(({ src }) => new Promise((resolve, reject) => {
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

  // Curvas del salto en logaritmo de la escala (ExpoScaleEase: así el zoom se percibe a velocidad constante).
  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const bump = (u, a, m, b) => (u <= m ? smooth((u - a) / (m - a)) : 1 - smooth((u - m) / (b - m)));
  const HOLD = Math.log(1.035), BREATH = Math.log(0.976);
  // Foto que se va: acercamiento lentísimo en el reposo, amago hacia atrás y zambullida que acelera hasta el corte.
  function outgoing(s) {
    if (s < 0.42) return HOLD * smooth(s / 0.42);
    if (s < 0.55) return HOLD + (BREATH - HOLD) * smooth((s - 0.42) / 0.13);
    const x = (s - 0.55) / (CUT - 0.55), depth = Math.log(p.depth);
    return BREATH + (depth - BREATH) * x * x * x;
  }
  // Foto que llega: sale de su punto de interés con la misma rapidez y frena largo (potencia ajustada para que la
  // velocidad en el corte sea igual a la de la zambullida).
  function incoming(s) {
    const depth = Math.log(p.depth), y = clamp01((s - CUT) / (1 - CUT));
    const k = (3 * (1 - CUT) * (depth - BREATH)) / ((CUT - 0.55) * depth);
    return depth * (1 - y) ** k;
  }
  function stateAt(u) {
    const third = Math.min(2, Math.floor(u * 3)), s = u * 3 - third;
    const a = third % 3, b = (third + 1) % 3;
    const mix = smooth((s - (CUT - FADE)) / (2 * FADE));
    const zoomA = Math.exp(Math.min(outgoing(s), Math.log(p.depth) * 1.05));
    const zoomB = Math.exp(s < CUT ? Math.log(p.depth) : incoming(s));
    // Velocidad del logaritmo de la escala: manda el desenfoque y la separación de color.
    const e = 1e-3, L = (x) => (x < CUT ? outgoing(x) : incoming(x));
    const speed = Math.abs(L(Math.min(0.9999, s + e)) - L(Math.max(0, s - e))) / (2 * e);
    const peak = (3 * (Math.log(p.depth) - BREATH)) / (CUT - 0.55);
    const v = clamp01(speed / peak);
    // Giro de cámara de 2,5° con el pico algo después del corte (desfasado del desenfoque); alterna el sentido.
    const roll = (third % 2 ? -1 : 1) * 2.5 * bump(s, 0.5, 0.84, 1) * (Math.PI / 180);
    return { a, b, mix, zoomA, zoomB, v, roll };
  }

  function render(value) {
    phase = value;
    if (!ready()) return;
    const st = stateAt(value);
    const aspect = canvas.width / canvas.height;
    // Cubre el lienzo con la foto 3:2 y deja el margen de seguridad.
    const crop = aspect > 1.5 ? [1 / MARGIN, 1.5 / aspect / MARGIN] : [aspect / 1.5 / MARGIN, 1 / MARGIN];
    gl.useProgram(program);
    gl.uniform1i(loc.fotoA, 0);
    gl.uniform1i(loc.fotoB, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures[st.a]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textures[st.b]);
    gl.uniform2fv(loc.focoA, focus[st.a]);
    gl.uniform2fv(loc.focoB, focus[st.b]);
    gl.uniform2fv(loc.recorte, crop);
    gl.uniform1f(loc.zoomA, st.zoomA);
    gl.uniform1f(loc.zoomB, st.zoomB);
    gl.uniform1f(loc.mezcla, st.mix);
    const blur = p.blur * 0.28 * st.v * st.v, split = p.blur * 0.02 * st.v * st.v;
    gl.uniform1f(loc.desenfoque, blur);
    gl.uniform1f(loc.separacion, split);
    gl.uniform1f(loc.giro, st.roll);
    gl.uniform1f(loc.aspecto, aspect);
    gl.uniform3fv(loc.marco, [1, 3, 5].map((i) => parseInt(p.color.slice(i, i + 2), 16) / 255));
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(loc.esquina);
    gl.vertexAttribPointer(loc.esquina, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.dataset.fase = value.toFixed(4);
    canvas.dataset.zoom = (st.mix < 0.5 ? st.zoomA : st.zoomB).toFixed(4);
    canvas.dataset.foto = String(st.mix < 0.5 ? st.a : st.b);
    canvas.dataset.velocidad = st.v.toFixed(4);
    canvas.dataset.desenfoque = blur.toFixed(5);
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
      ? "Salto de cámara entre fotos con WebGL · Personalizable"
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
