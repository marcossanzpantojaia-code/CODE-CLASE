// La ciudad se levanta · motor propio en WebGL 1, sin dependencias.
// Tres llamadas por fotograma: suelo de papel, sombras (con plantilla: una sola vez por píxel) y edificios.
// La ciudad es procedural y determinista (semilla fija); la altura de cada edificio sale de la fase del reloj.
(() => {
  const config = window.kpEscena;
  const p = Object.fromEntries(config.params.map((param) => [param.id, param.default]));
  const canvas = document.getElementById("canvas");
  const object = document.getElementById("objeto");
  const fallback = document.getElementById("respaldo");
  const notice = document.getElementById("aviso-estatico");
  const DEG = Math.PI / 180;
  const MAX_PIXELS = 1600000;
  const PITCH = 1, STREET = 0.2;
  const SUN = normalize([-0.55, -1, -0.32]); // dirección de la luz (del sol hacia el suelo)

  function normalize(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  function viewProjection(eye, target, aspect, fov) {
    const f = normalize(sub(target, eye)), r = normalize(cross(f, [0, 1, 0])), u = cross(r, f);
    const t = 1 / Math.tan(fov / 2), n = 0.1, far = 80;
    const A = (far + n) / (n - far), B = (2 * far * n) / (n - far);
    const row0 = [r[0] * t / aspect, r[1] * t / aspect, r[2] * t / aspect, (-dot(r, eye) * t) / aspect];
    const row1 = [u[0] * t, u[1] * t, u[2] * t, -dot(u, eye) * t];
    const row2 = [-f[0] * A, -f[1] * A, -f[2] * A, A * dot(f, eye) + B];
    const row3 = [f[0], f[1], f[2], -dot(f, eye)];
    const m = new Float32Array(16);
    for (let c = 0; c < 4; c++) { m[c * 4] = row0[c]; m[c * 4 + 1] = row1[c]; m[c * 4 + 2] = row2[c]; m[c * 4 + 3] = row3[c]; }
    return m;
  }

  // ---------- ciudad procedural (semilla fija) ----------
  function random(seed) {
    return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function city() {
    const rnd = random(20261202), B = p.blocks, H = p.height, half = (B * PITCH) / 2, size = PITCH - STREET;
    const out = [], c = (B - 1) / 2, maxDist = Math.hypot(half, half);
    for (let i = 0; i < B; i++) for (let j = 0; j < B; j++) {
      const bx = -half + (i + 0.5) * PITCH, bz = -half + (j + 0.5) * PITCH;
      if (i === c && j === c) {
        out.push({ x: bx, z: bz, w: size * 0.62, d: size * 0.46, h: 1.35 * H, delay: 0, hero: 1 });
        continue;
      }
      const split = rnd();
      const plots = split < 0.25 ? [[0, 0, 1, 1]] : split < 0.6 ? [[-0.25, 0, 0.5, 1], [0.25, 0, 0.5, 1]] : [[-0.25, -0.25, 0.5, 0.5], [0.25, -0.25, 0.5, 0.5], [-0.25, 0.25, 0.5, 0.5], [0.25, 0.25, 0.5, 0.5]];
      for (const [ox, oz, fw, fd] of plots) {
        const x = bx + ox * size, z = bz + oz * size, dist = Math.hypot(x, z);
        const r = rnd();
        const falloff = 1.15 - 0.55 * (dist / maxDist);
        // Mezcla de escalas: bloques bajos, medios y algunas torres esbeltas (más cerca del centro).
        const h = (r > 0.88 ? 0.8 + 0.7 * rnd() : r > 0.6 ? 0.35 + 0.3 * rnd() : 0.1 + 0.22 * r) * falloff * H;
        out.push({ x, z, w: fw * size - 0.07, d: fd * size - 0.07, h, delay: Math.min(1, dist / maxDist + 0.08 * rnd()), hero: 0 });
      }
    }
    return out;
  }
  // Edificios: cinco caras (sin la de abajo); por vértice: esquina, normal, uv de cara, parcela y datos.
  const FACES = [
    { n: [0, 1, 0], c: [[-0.5, 1, -0.5], [0.5, 1, -0.5], [0.5, 1, 0.5], [-0.5, 1, 0.5]] },
    { n: [0, 0, 1], c: [[-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 1, 0.5], [-0.5, 1, 0.5]] },
    { n: [0, 0, -1], c: [[0.5, 0, -0.5], [-0.5, 0, -0.5], [-0.5, 1, -0.5], [0.5, 1, -0.5]] },
    { n: [1, 0, 0], c: [[0.5, 0, 0.5], [0.5, 0, -0.5], [0.5, 1, -0.5], [0.5, 1, 0.5]] },
    { n: [-1, 0, 0], c: [[-0.5, 0, -0.5], [-0.5, 0, 0.5], [-0.5, 1, 0.5], [-0.5, 1, -0.5]] },
  ];
  const UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
  function buildingMesh(list) {
    const out = [];
    for (const b of list) for (const face of FACES) for (const k of [0, 1, 2, 0, 2, 3]) {
      out.push(...face.c[k], ...face.n, ...UV[k], b.x, b.z, b.w, b.d, b.h, b.delay, b.hero);
    }
    return new Float32Array(out);
  }
  // Sombras: base, techo proyectado y las cuatro caras barridas; la plantilla evita oscurecer dos veces.
  function shadowMesh(list) {
    const out = [], C = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
    const quad = (a, b, c, d) => [a, b, c, a, c, d];
    for (const b of list) {
      const tris = [
        ...quad([...C[0], 0], [...C[1], 0], [...C[2], 0], [...C[3], 0]),
        ...quad([...C[0], 1], [...C[1], 1], [...C[2], 1], [...C[3], 1]),
      ];
      for (let e = 0; e < 4; e++) { const a = C[e], z = C[(e + 1) % 4]; tris.push(...quad([...a, 0], [...z, 0], [...z, 1], [...a, 1])); }
      for (const v of tris) out.push(...v, b.x, b.z, b.w, b.d, b.h, b.delay);
    }
    return new Float32Array(out);
  }

  // ---------- tiempo ----------
  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  // Subida global: planta (0–12 %), ola de subida (12–46 %), maqueta (46–74 %), retirada (74–95 %), planta.
  const rise = (u) => (u < 0.6 ? smooth((u - 0.12) / 0.34) : 1 - smooth((u - 0.74) / 0.21));
  // Cámara: de la planta (88°) a la vista aérea (36°) con su propio ritmo, empieza después que la ola y vuelve
  // antes de que la ciudad termine de retirarse (pistas desfasadas).
  const tilt = (u) => (u < 0.6 ? smooth((u - 0.17) / 0.33) : 1 - smooth((u - 0.71) / 0.22));
  // Altura relativa de un edificio según su retardo (la misma fórmula que el shader).
  const local = (R, delay) => smooth((R - 0.55 * delay) / 0.45);

  // ---------- WebGL ----------
  const COMMON = `uniform mat4 vista;uniform float subida;uniform vec3 sol;
    float altura(float h,float retardo){float x=clamp((subida-.55*retardo)/.45,0.,1.);return h*x*x*(3.-2.*x);}`;
  const GROUND_V = `attribute vec2 p;uniform mat4 vista;varying vec2 v_p;void main(){v_p=p;gl_Position=vista*vec4(p.x,0.,p.y,1.);}`;
  const GROUND_F = `precision mediump float;uniform vec3 papel,tinta,acento;uniform float mitad,paso,calle,solar;varying vec2 v_p;
    void main(){vec2 q=abs(v_p);float dentro=step(max(q.x,q.y),mitad);
      vec2 m=mod(v_p+mitad,paso);vec2 e=min(m,paso-m);float borde=min(e.x,e.y);
      float bordeCalle=1.-smoothstep(.006,.016,abs(borde-calle*.5));
      vec2 s=abs(v_p)-vec2(solar);float marca=(1.-smoothstep(.006,.018,abs(max(s.x,s.y))))*step(.5,fract((v_p.x+v_p.y)*7.));
      vec3 c=mix(papel,tinta,bordeCalle*.16*dentro);
      c=mix(c,acento,marca*.85);
      float r=length(v_p)/mitad;float a=1.-smoothstep(1.15,1.75,r);
      gl_FragColor=vec4(c*a,a);}`;
  const SHADOW_V = `attribute vec3 c;attribute vec4 lote;attribute vec2 dato;${COMMON}
    void main(){float h=altura(dato.x,dato.y);vec2 base=lote.xy+c.xy*lote.zw;
      vec2 desplazado=base+c.z*h*sol.xz/(-sol.y);gl_Position=vista*vec4(desplazado.x,.0008,desplazado.y,1.);
      if(h<.003)gl_Position=vec4(2.,2.,2.,1.);}`;
  const SHADOW_F = `precision mediump float;uniform vec3 tinta;void main(){float a=.17;gl_FragColor=vec4(tinta*a,a);}`;
  const BUILD_V = `attribute vec3 c,n;attribute vec2 fuv;attribute vec4 lote;attribute vec3 dato;uniform vec3 camara;${COMMON}
    varying vec3 v_n,v_w;varying vec2 v_uv,v_dim;varying float v_heroe,v_h;
    void main(){float h=max(altura(dato.x,dato.y),.0015);
      vec3 w=vec3(lote.x+c.x*lote.z,c.y*h,lote.y+c.z*lote.w);
      gl_Position=vista*vec4(w,1.);v_n=n;v_w=w;v_uv=fuv;v_heroe=dato.z;v_h=h;
      v_dim=abs(n.y)>.5?lote.zw:vec2(abs(n.x)>.5?lote.w:lote.z,h);}`;
  const BUILD_F = `precision mediump float;uniform vec3 papel,tinta,acento,sol,camara;uniform float niebla;
    varying vec3 v_n,v_w;varying vec2 v_uv,v_dim;varying float v_heroe,v_h;
    void main(){vec3 blanco=mix(papel,vec3(1.),.72);
      float luz=abs(v_n.y)>.5?1.:.6+.36*max(dot(v_n,-sol),0.);
      float ao=abs(v_n.y)>.5?1.:mix(.8,1.,smoothstep(0.,.3,v_w.y));
      vec3 c=blanco*luz*ao;
      c=mix(c,acento*(.75+.25*luz),v_heroe*(abs(v_n.y)>.5?.7:.42));
      if(abs(v_n.y)<.5&&v_h>.2){float piso=fract(v_w.y/.075);c=mix(c,tinta,(1.-smoothstep(.0,.06,min(piso,1.-piso)))*.09);}
      vec2 e=min(v_uv,1.-v_uv)*v_dim;float d=min(e.x,e.y);
      float arista=1.-smoothstep(.004,.011,d);
      c=mix(c,mix(tinta,acento,v_heroe),arista*.8);
      float lejos=smoothstep(niebla*.75,niebla*1.5,distance(v_w,camara));
      c=mix(c,papel,lejos*.55);
      gl_FragColor=vec4(c,1.);}`;

  let gl = null, programs = {}, buffers = {}, shaders = [], counts = {}, ready = false, phase = 0, layoutKey = "";

  function compile(type, source) { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); shaders.push(s); return s; }
  function program(vs, fs, attributes, uniforms) {
    const pr = gl.createProgram();
    gl.attachShader(pr, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || "programa");
    const out = { pr };
    for (const a of attributes) out[a] = gl.getAttribLocation(pr, a);
    for (const u of uniforms) out[u] = gl.getUniformLocation(pr, u);
    return out;
  }
  function free() {
    if (!gl) return;
    for (const b of Object.values(buffers)) gl.deleteBuffer(b);
    for (const pr of Object.values(programs)) gl.deleteProgram(pr.pr);
    for (const s of shaders) gl.deleteShader(s);
    buffers = {}; programs = {}; shaders = []; ready = false; layoutKey = "";
  }
  function buffer(name, data) {
    buffers[name] ??= gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  }
  function layout() {
    if (!ready) return;
    const key = `${p.blocks}|${p.height}`;
    if (key === layoutKey) return;
    const list = city();
    const b = buildingMesh(list), s = shadowMesh(list);
    buffer("build", b); counts.build = b.length / 15;
    buffer("shadow", s); counts.shadow = s.length / 9;
    const half = (p.blocks * PITCH) / 2 + 2.5;
    buffer("ground", new Float32Array([-half, -half, half, -half, -half, half, half, half]));
    layoutKey = key;
    canvas.dataset.edificios = String(list.length);
  }
  function init() {
    gl = canvas.getContext("webgl", { alpha: true, antialias: true, depth: true, stencil: true, premultipliedAlpha: true });
    if (!gl) return;
    try {
      programs.ground = program(GROUND_V, GROUND_F, ["p"], ["vista", "papel", "tinta", "acento", "mitad", "paso", "calle", "solar"]);
      programs.shadow = program(SHADOW_V, SHADOW_F, ["c", "lote", "dato"], ["vista", "subida", "sol", "tinta"]);
      programs.build = program(BUILD_V, BUILD_F, ["c", "n", "fuv", "lote", "dato"], ["vista", "subida", "sol", "camara", "papel", "tinta", "acento", "niebla"]);
    } catch (error) {
      canvas.dataset.error = String(error.message);
      free();
      return;
    }
    gl.clearColor(0, 0, 0, 0);
    ready = true;
    layoutKey = "";
    layout();
  }
  function resize() {
    const rect = object.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const s = Math.min(dpr, Math.sqrt(MAX_PIXELS / Math.max(1, rect.width * rect.height)));
    canvas.width = Math.max(1, Math.floor(rect.width * s));
    canvas.height = Math.max(1, Math.floor(rect.height * s));
    if (ready) gl.viewport(0, 0, canvas.width, canvas.height);
  }
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const used = [];
  function attrib(loc, name, size, stride, offset) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset);
    used.push(loc);
  }
  function off() { for (const l of used.splice(0)) gl.disableVertexAttribArray(l); }

  function cameraAt(u, aspect) {
    const fov = 32 * DEG, half = (p.blocks * PITCH) / 2 + 0.35;
    const fit = half / (Math.tan(fov / 2) * Math.min(1, aspect) * 0.8);
    const k = tilt(u);
    const el = (88 - 52 * k) * DEG;
    const az = (-30 + 34 * Math.sin(Math.PI * u) ** 2) * DEG;
    const push = 1 - 0.1 * smooth((u - 0.42) / 0.2) * (1 - smooth((u - 0.66) / 0.14));
    const R = fit * (1.02 - 0.12 * k) * push;
    const target = [0, 0.32 * k * p.height, 0.15 * k];
    const eye = [target[0] + R * Math.cos(el) * Math.sin(az), target[1] + R * Math.sin(el), target[2] + R * Math.cos(el) * Math.cos(az)];
    return { eye, target, fov, R };
  }

  function render(value) {
    phase = value;
    if (!ready) return;
    const aspect = canvas.width / canvas.height;
    const cam = cameraAt(value, aspect);
    const vp = viewProjection(cam.eye, cam.target, aspect, cam.fov);
    const paper = rgb(p.base), ink = rgb(p.ink), accent = rgb(p.color);
    const R = rise(value);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // Suelo: papel con las calles dibujadas y el solar del proyecto marcado en el color de marca.
    gl.disable(gl.DEPTH_TEST);
    let pr = programs.ground;
    gl.useProgram(pr.pr);
    gl.uniformMatrix4fv(pr.vista, false, vp);
    gl.uniform3fv(pr.papel, paper); gl.uniform3fv(pr.tinta, ink); gl.uniform3fv(pr.acento, accent);
    gl.uniform1f(pr.mitad, (p.blocks * PITCH) / 2); gl.uniform1f(pr.paso, PITCH); gl.uniform1f(pr.calle, STREET);
    gl.uniform1f(pr.solar, (PITCH - STREET) / 2 + 0.03);
    attrib(pr.p, "ground", 2, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); off();

    // Sombras: cada píxel se oscurece una sola vez (plantilla), aunque se crucen varias.
    gl.enable(gl.STENCIL_TEST);
    gl.stencilFunc(gl.EQUAL, 0, 0xff);
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
    pr = programs.shadow;
    gl.useProgram(pr.pr);
    gl.uniformMatrix4fv(pr.vista, false, vp);
    gl.uniform1f(pr.subida, R); gl.uniform3fv(pr.sol, SUN); gl.uniform3fv(pr.tinta, ink);
    attrib(pr.c, "shadow", 3, 36, 0); attrib(pr.lote, "shadow", 4, 36, 12); attrib(pr.dato, "shadow", 2, 36, 28);
    gl.drawArrays(gl.TRIANGLES, 0, counts.shadow); off();
    gl.disable(gl.STENCIL_TEST);

    // Edificios: maqueta blanca con aristas dibujadas; el proyecto, en el color de marca.
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.BLEND);
    pr = programs.build;
    gl.useProgram(pr.pr);
    gl.uniformMatrix4fv(pr.vista, false, vp);
    gl.uniform1f(pr.subida, R); gl.uniform3fv(pr.sol, SUN); gl.uniform3fv(pr.camara, cam.eye);
    gl.uniform3fv(pr.papel, paper); gl.uniform3fv(pr.tinta, ink); gl.uniform3fv(pr.acento, accent);
    gl.uniform1f(pr.niebla, cam.R);
    attrib(pr.c, "build", 3, 60, 0); attrib(pr.n, "build", 3, 60, 12); attrib(pr.fuv, "build", 2, 60, 24);
    attrib(pr.lote, "build", 4, 60, 32); attrib(pr.dato, "build", 3, 60, 48);
    gl.drawArrays(gl.TRIANGLES, 0, counts.build); off();

    canvas.dataset.fase = value.toFixed(4);
    canvas.dataset.subida = R.toFixed(4);
    canvas.dataset.inclinacion = tilt(value).toFixed(4);
    canvas.dataset.proyecto = local(R, 0).toFixed(4);
    canvas.dataset.periferia = local(R, 1).toFixed(4);
  }

  function status() {
    canvas.hidden = !ready;
    fallback.toggleAttribute("hidden", ready);
    notice.hidden = ready;
    document.getElementById("estado").textContent = ready ? "Maqueta de ciudad en WebGL · Personalizable" : "Vista estática · WebGL no disponible";
    window.parent.postMessage({ type: "kp:scene-ready", webgl: ready }, "*");
  }

  init();
  resize();
  status();
  const clock = window.crearReloj({ pintar: render, duracion: () => p.duration, visual: object, disponible: () => ready, liberar: free });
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
    p.blocks = 2 * Math.round((p.blocks - 1) / 2) + 1; // siempre impar: el solar queda en el centro
    for (const key of ["base", "color", "ink"]) document.body.style.setProperty("--" + key, p[key]);
    document.getElementById("titular").textContent = p.name;
    document.documentElement.classList.toggle("largo", p.name.length > 32);
    layout();
    clock.actualizar();
  }
  canvas.addEventListener("webglcontextlost", (event) => { event.preventDefault(); ready = false; clock.detener(); status(); }, { signal: clock.signal });
  canvas.addEventListener("webglcontextrestored", () => { buffers = {}; programs = {}; shaders = []; init(); resize(); status(); clock.actualizar(); }, { signal: clock.signal });
  window.addEventListener("message", (event) => {
    if (event.data?.type === "kp:params") apply(event.data.params);
    else if (event.data?.type === "kp:replay") clock.replay();
  }, { signal: clock.signal });
  window.addEventListener("pagehide", () => observer.disconnect(), { once: true });
  apply(p);
})();
