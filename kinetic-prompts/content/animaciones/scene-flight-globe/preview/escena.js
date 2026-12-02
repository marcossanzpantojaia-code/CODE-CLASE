// Vuelta al mundo en avión · motor propio en WebGL 1, sin dependencias.
// Seis llamadas por fotograma: océano, puntos de tierra, rutas, luces de ciudad, sombra del avión y avión.
// Todo es función pura de la fase del reloj: el mismo instante da siempre el mismo fotograma y el bucle cierra.
(() => {
  const config = window.kpEscena;
  const p = Object.fromEntries(config.params.map((param) => [param.id, param.default]));
  const canvas = document.getElementById("canvas");
  const object = document.getElementById("objeto");
  const fallback = document.getElementById("respaldo");
  const notice = document.getElementById("aviso-estatico");
  const label = document.getElementById("ciudad");
  const DEG = Math.PI / 180;
  const MAX_PIXELS = 1600000;

  // Ciudades (lat, lon) y rutas. Cada ruta vuelve a Madrid: el bucle empieza y acaba en el mismo sitio.
  const CITIES = {
    Madrid: [40.4168, -3.7038],
    "Nueva York": [40.7128, -74.006],
    "Ciudad de México": [19.4326, -99.1332],
    Tokio: [35.6762, 139.6503],
    "Ciudad del Cabo": [-33.9249, 18.4241],
  };
  const ROUTES = {
    "Vuelta al mundo": ["Madrid", "Nueva York", "Ciudad de México", "Tokio", "Ciudad del Cabo"],
    Atlántico: ["Madrid", "Nueva York", "Ciudad de México"],
  };
  const NAMES = Object.keys(CITIES);
  const toXYZ = (lat, lon) => [Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG), Math.cos(lat * DEG) * Math.cos(lon * DEG)];
  const CITY_XYZ = NAMES.map((n) => toXYZ(...CITIES[n]));
  const SUN = normalize([-0.55, 0.35, 0.76]);

  // ---------- álgebra mínima ----------
  function normalize(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const scale = (v, s) => [v[0] * s, v[1] * s, v[2] * s];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  function slerp(a, b, t) {
    const o = Math.acos(Math.min(1, Math.max(-1, dot(a, b))));
    if (o < 1e-5) return a;
    const s = Math.sin(o);
    return add(scale(a, Math.sin((1 - t) * o) / s), scale(b, Math.sin(t * o) / s));
  }
  // Proyección × vista en orden de columnas (WebGL). La cámara mira al centro del globo con el norte arriba.
  function viewProjection(eye, aspect, fov) {
    const f = normalize(scale(eye, -1)), r = normalize(cross(f, [0, 1, 0])), u = cross(r, f);
    const t = 1 / Math.tan(fov / 2), n = 0.1, far = 20;
    const A = (far + n) / (n - far), B = (2 * far * n) / (n - far);
    const row0 = [...scale(r, t / aspect), (-dot(r, eye) * t) / aspect];
    const row1 = [...scale(u, t), -dot(u, eye) * t];
    const row2 = [...scale(f, -A), A * dot(f, eye) + B];
    const row3 = [...f, -dot(f, eye)];
    const m = new Float32Array(16);
    for (let c = 0; c < 4; c++) { m[c * 4] = row0[c]; m[c * 4 + 1] = row1[c]; m[c * 4 + 2] = row2[c]; m[c * 4 + 3] = row3[c]; }
    return m;
  }
  function project(m, v) {
    const x = m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12];
    const y = m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13];
    const w = m[3] * v[0] + m[7] * v[1] + m[11] * v[2] + m[15];
    return [x / w, y / w, w];
  }

  // ---------- tiempo: tramos de vuelo ----------
  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const bump = (u, a, m, b) => (u <= m ? smooth((u - a) / (m - a)) : 1 - smooth((u - m) / (b - m)));
  const HOLD = 0.22; // fracción de cada tramo en tierra
  // Despegue y aterrizaje: acelera en el 18 % inicial, crucero a velocidad constante y frena en el 18 % final (C1).
  function cruise(x) {
    const a = 0.18, v = 1 / (1 - a);
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    if (x < a) return (v * x * x) / (2 * a);
    if (x > 1 - a) return 1 - (v * (1 - x) * (1 - x)) / (2 * a);
    return v * (x - a / 2);
  }
  function legs() {
    const r = ROUTES[p.route];
    return r.map((name, i) => [NAMES.indexOf(name), NAMES.indexOf(r[(i + 1) % r.length])]);
  }
  // Estado del avión en la fase u: posición, rumbo, altura, tramo y fase dentro del tramo.
  function flight(u) {
    const L = legs(), n = L.length;
    const k = Math.min(n - 1, Math.floor(u * n)), s = u * n - k;
    const [a, b] = L[k];
    const A = CITY_XYZ[a], B = CITY_XYZ[b];
    const x = s < HOLD ? 0 : (s - HOLD) / (1 - HOLD);
    const t = cruise(x);
    const angle = Math.acos(Math.min(1, dot(A, B)));
    const height = 0.035 + 0.08 * (angle / Math.PI);
    const alt = height * Math.sin(Math.PI * t) ** 0.8;
    const ground = slerp(A, B, t);
    const ahead = slerp(A, B, Math.min(1, t + 0.002));
    let heading = normalize(add(ahead, scale(ground, -dot(ahead, ground))));
    if (s < HOLD) {
      // En tierra gira despacio del rumbo de llegada al de salida (sin saltos al empezar el tramo).
      const [pa, pb] = L[(k - 1 + n) % n];
      const P = CITY_XYZ[pa], Q = CITY_XYZ[pb];
      const prev = slerp(P, Q, 0.998);
      let arrive = normalize(add(Q, scale(prev, -1)));
      arrive = normalize(add(arrive, scale(A, -dot(arrive, A))));
      const out = normalize(add(slerp(A, B, 0.002), scale(A, -1)));
      const leave = normalize(add(out, scale(A, -dot(out, A))));
      heading = normalize(add(scale(arrive, 1 - smooth(s / HOLD)), scale(leave, smooth(s / HOLD))));
    }
    return { k, s, t, alt, ground, heading, n, from: a, to: b, angle };
  }

  // ---------- WebGL ----------
  const SPHERE_V = `attribute vec3 p;uniform mat4 vista;varying vec3 v_n;
    void main(){v_n=p;gl_Position=vista*vec4(p*.996,1.);}`;
  const SPHERE_F = `precision mediump float;uniform vec3 base,acento,sol,camara;varying vec3 v_n;
    void main(){vec3 n=normalize(v_n);vec3 v=normalize(camara-n);
      float dia=smoothstep(-.2,.3,dot(n,sol)),fres=pow(1.-max(dot(n,v),0.),2.6);
      vec3 c=mix(base*.82,base*1.32+vec3(.012,.02,.03),dia)+acento*fres*.5;
      gl_FragColor=vec4(c,1.);}`;
  const DOTS_V = `attribute vec2 ll;uniform mat4 vista;uniform vec3 camara,sol;uniform float tam;
    varying float v_luz,v_borde;
    void main(){vec2 r=ll*.01*.0174533;vec3 p=vec3(cos(r.y)*sin(r.x),sin(r.y),cos(r.y)*cos(r.x));
      float cara=dot(p,normalize(camara-p));
      gl_Position=vista*vec4(p*1.002,1.);
      gl_PointSize=cara<0.?0.:tam/gl_Position.w;
      v_luz=.26+.74*smoothstep(-.15,.25,dot(p,sol));v_borde=smoothstep(0.,.35,cara);}`;
  const DOTS_F = `precision mediump float;uniform vec3 tierra;varying float v_luz,v_borde;
    void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;
      float a=(1.-smoothstep(.45,1.,d))*v_borde;gl_FragColor=vec4(tierra*v_luz*a,a);}`;
  const ROUTE_V = `attribute vec3 a,b;attribute vec3 extra;uniform mat4 vista;uniform vec3 camara;uniform float ancho,aspecto;
    varying float v_t,v_lado,v_tramo,v_cara;
    void main(){vec4 ca=vista*vec4(a,1.),cb=vista*vec4(b,1.);
      vec2 d=normalize((cb.xy/cb.w-ca.xy/ca.w)*vec2(aspecto,1.)+1e-6);vec2 nrm=vec2(-d.y,d.x)/vec2(aspecto,1.);
      ca.xy+=nrm*extra.x*ancho*ca.w;gl_Position=ca;v_t=extra.y;v_lado=extra.x;v_tramo=extra.z;
      v_cara=smoothstep(-.12,.18,dot(normalize(a),normalize(camara)));}`;   // por detrás del globo, la ruta se apaga
  const ROUTE_F = `precision mediump float;uniform vec3 acento;uniform float avance[6];uniform float apagado;
    varying float v_t,v_lado,v_tramo,v_cara;
    void main(){float av=0.;for(int i=0;i<6;i++){if(abs(float(i)-v_tramo)<.5)av=avance[i];}
      if(v_t>av)discard;
      float estela=smoothstep(av-.35,av,v_t);
      float a=(1.-v_lado*v_lado)*(.32+.68*estela)*apagado*v_cara;
      gl_FragColor=vec4(acento*a*1.15,a);}`;
  const CITY_V = `attribute vec3 p;attribute float i;uniform mat4 vista;uniform vec3 camara;uniform float brillo[5],tam;
    varying float v_b;
    void main(){float cara=dot(p,normalize(camara-p));gl_Position=vista*vec4(p*1.004,1.);
      float b=0.;for(int k=0;k<5;k++){if(abs(float(k)-i)<.5)b=brillo[k];}
      v_b=b*smoothstep(0.,.3,cara);gl_PointSize=cara<0.?0.:tam*(.55+.9*b)/gl_Position.w;}`;
  const CITY_F = `precision mediump float;uniform vec3 acento;varying float v_b;
    void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);if(d>1.)discard;
      float a=(exp(-d*d*6.)*.85+(1.-smoothstep(.12,.2,d))*.9)*v_b;gl_FragColor=vec4(mix(acento,vec3(1.),.35)*a,a);}`;
  // Avión: silueta vectorial propia (función de distancia), vista cenital, sobre un cuadro orientado al rumbo.
  const PLANE_V = `attribute vec2 c;uniform mat4 vista;uniform vec3 centro,frente,lado;uniform float envergadura;varying vec2 v_c;
    void main(){v_c=c;vec3 w=centro+lado*c.x*envergadura+frente*c.y*envergadura;gl_Position=vista*vec4(w,1.);}`;
  const PLANE_F = `precision mediump float;uniform vec3 color,acento;uniform float sombra,suave;varying vec2 v_c;
    float caja(vec2 q,vec2 h,float ang){float c=cos(ang),s=sin(ang);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);vec2 d=abs(q)-h;
      return length(max(d,0.))+min(max(d.x,d.y),0.);}
    float capsula(vec2 q,float y0,float y1,float r){q.y-=clamp(q.y,y0,y1);return length(q)-r;}
    void main(){vec2 q=v_c;vec2 m=vec2(abs(q.x),q.y);
      float f=capsula(q,-.78,.82,.075);
      float ala=caja(m-vec2(.42,.02),vec2(.4,.055),.5);
      float cola=caja(m-vec2(.16,-.72),vec2(.15,.035),.55);
      float motor=length((m-vec2(.27,.2))*vec2(1.,.55))-.05;
      float d=min(min(f,ala),min(cola,motor));
      float a=1.-smoothstep(-suave,suave,d);
      if(a<.004)discard;
      if(sombra>0.){gl_FragColor=vec4(0.,0.,0.,a*sombra);return;}
      float luz=.82+.18*q.y;vec3 c=color*luz;
      c=mix(c,acento,(1.-smoothstep(0.,.01,abs(q.x)-.012))*step(q.y,-.55));   // línea de la deriva
      gl_FragColor=vec4(c*a,a);}`;

  let gl = null, programs = {}, buffers = {}, shaders = [], counts = {}, ready = false, phase = 0;

  function compile(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    shaders.push(s);
    return s;
  }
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
    buffers = {};
    programs = {};
    shaders = [];
    ready = false;
  }
  function buffer(name, data) {
    buffers[name] ??= gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  }
  function sphereMesh() {
    const out = [];
    const v = (i, j) => { const th = (i / 48) * Math.PI, ph = (j / 96) * Math.PI * 2; return [Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)]; };
    for (let i = 0; i < 48; i++) for (let j = 0; j < 96; j++) {
      const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1);
      out.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
    return new Float32Array(out);
  }
  // Rutas: cinta de dos lados por tramo, con la altura del arco (más alta cuanto más largo el vuelo).
  function routeMesh() {
    const out = [], L = legs(), SEG = 120;
    L.forEach(([a, b], leg) => {
      const A = CITY_XYZ[a], B = CITY_XYZ[b], angle = Math.acos(Math.min(1, dot(A, B)));
      const height = 0.035 + 0.08 * (angle / Math.PI);
      const at = (t) => scale(slerp(A, B, t), 1.004 + height * Math.sin(Math.PI * t) ** 0.8);
      for (let i = 0; i < SEG; i++) {
        const t0 = i / SEG, t1 = (i + 1) / SEG;
        const p0 = at(t0), p1 = at(t1), p2 = at(Math.min(1, t1 + 1 / SEG));
        // Dos triángulos: lados −1 y +1 en t0 (dirección p0→p1) y en t1 (dirección p1→p2).
        const quad = [[p0, p1, -1, t0], [p0, p1, 1, t0], [p1, p2, 1, t1], [p0, p1, -1, t0], [p1, p2, 1, t1], [p1, p2, -1, t1]];
        for (const [x, y, side, t] of quad) out.push(...x, ...y, side, t, leg);
      }
    });
    counts.route = out.length / 9;
    return new Float32Array(out);
  }
  function init() {
    gl = canvas.getContext("webgl", { alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true });
    if (!gl) return;
    try {
      programs.sphere = program(SPHERE_V, SPHERE_F, ["p"], ["vista", "base", "acento", "sol", "camara"]);
      programs.dots = program(DOTS_V, DOTS_F, ["ll"], ["vista", "camara", "sol", "tam", "tierra"]);
      programs.route = program(ROUTE_V, ROUTE_F, ["a", "b", "extra"], ["vista", "camara", "ancho", "aspecto", "acento", "avance", "apagado"]);
      programs.city = program(CITY_V, CITY_F, ["p", "i"], ["vista", "camara", "brillo", "tam", "acento"]);
      programs.plane = program(PLANE_V, PLANE_F, ["c"], ["vista", "centro", "frente", "lado", "envergadura", "color", "acento", "sombra", "suave"]);
    } catch (error) {
      canvas.dataset.error = String(error.message);
      free();
      return;
    }
    buffer("sphere", sphereMesh());
    counts.sphere = 48 * 96 * 6;
    // Tierra: los int16 (lon, lat en centésimas de grado) van directos a la GPU, sin decodificar en JavaScript.
    const raw = Uint8Array.from(atob(window.kpTierra), (ch) => ch.charCodeAt(0));
    buffer("dots", raw);
    counts.dots = raw.byteLength / 4;
    buffer("city", new Float32Array(CITY_XYZ.flatMap((v, i) => [...v, i])));
    buffer("plane", new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    buffer("route", routeMesh());
    gl.clearColor(0, 0, 0, 0);
    ready = true;
    canvas.dataset.puntos = String(counts.dots);
  }

  // Caja del bloque dentro de la escena: se mide al cambiar de tamaño, nunca por fotograma (leer el diseño en cada
  // fotograma alteraba la composición de la página y kp:replay no daba el mismo fotograma).
  let box = { x: 0, y: 0, w: 1, h: 1 };
  function resize() {
    const rect = object.getBoundingClientRect();
    box = { x: object.offsetLeft, y: object.offsetTop, w: rect.width, h: rect.height };
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const s = Math.min(dpr, Math.sqrt(MAX_PIXELS / Math.max(1, rect.width * rect.height)));
    canvas.width = Math.max(1, Math.floor(rect.width * s));
    canvas.height = Math.max(1, Math.floor(rect.height * s));
    canvas.dataset.escalaPixel = s.toFixed(3);
    if (ready) gl.viewport(0, 0, canvas.width, canvas.height);
  }
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  function attrib(loc, name, size, type = gl.FLOAT, stride = 0, offset = 0, norm = false) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, type, norm, stride, offset);
  }
  const used = [];
  function off() { for (const l of used.splice(0)) gl.disableVertexAttribArray(l); }

  // Cámara: sigue al avión con retraso (la fase de hace un 2,5 % del tramo), por encima de su latitud, y se aleja
  // a mitad de cada vuelo con su propio ritmo (pico antes del centro del vuelo: pistas desfasadas).
  function cameraAt(u, aspect) {
    const L = legs().length;
    const lag = 0.025 / L;
    const late = flight((u - lag + 1) % 1);
    const fov = 30 * DEG;
    const half = Math.atan(Math.tan(fov / 2) * Math.min(1, aspect));
    const near = 1 / Math.sin(Math.atan(Math.tan(half) * 0.86));
    const s = u * L - Math.floor(u * L);
    const dolly = 0.32 * near * bump(s, HOLD - 0.04, 0.5, 0.98);
    const north = [0, 1, 0];
    const up = normalize(add(north, scale(late.ground, -dot(north, late.ground))));
    const dir = normalize(add(late.ground, scale(up, Math.tan(p.tilt * DEG))));
    return { eye: scale(dir, near + dolly), fov };
  }

  function render(value) {
    phase = value;
    if (!ready) return;
    const aspect = canvas.width / canvas.height;
    const cam = cameraAt(value, aspect);
    const vp = viewProjection(cam.eye, aspect, cam.fov);
    const f = flight(value);
    const base = rgb(p.base), accent = rgb(p.color), land = rgb(p.land);
    const px = canvas.height / 900; // tamaños en píxeles de lienzo, proporcionales a la altura
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    let pr = programs.sphere;
    gl.useProgram(pr.pr);
    gl.uniformMatrix4fv(pr.vista, false, vp);
    gl.uniform3fv(pr.base, base); gl.uniform3fv(pr.acento, accent); gl.uniform3fv(pr.sol, SUN); gl.uniform3fv(pr.camara, cam.eye);
    attrib(pr.p, "sphere", 3); used.push(pr.p);
    gl.drawArrays(gl.TRIANGLES, 0, counts.sphere); off();

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    pr = programs.dots;
    gl.useProgram(pr.pr);
    gl.uniformMatrix4fv(pr.vista, false, vp);
    gl.uniform3fv(pr.camara, cam.eye); gl.uniform3fv(pr.sol, SUN); gl.uniform3fv(pr.tierra, land);
    gl.uniform1f(pr.tam, 13 * px);
    attrib(pr.ll, "dots", 2, gl.SHORT); used.push(pr.ll);
    gl.drawArrays(gl.POINTS, 0, counts.dots); off();

    // Rutas: los tramos ya volados, completos; el actual, hasta el avión. El viaje anterior se apaga en el primer
    // reposo del ciclo, así la fase 0 y la 1 enseñan lo mismo.
    pr = programs.route;
    gl.useProgram(pr.pr);
    gl.uniformMatrix4fv(pr.vista, false, vp);
    gl.uniform3fv(pr.camara, cam.eye);
    gl.uniform1f(pr.ancho, 2.2 / canvas.height * Math.max(1, px));
    gl.uniform1f(pr.aspecto, aspect);
    gl.uniform3fv(pr.acento, accent);
    const progress = new Float32Array(6);
    for (let i = 0; i < f.n; i++) progress[i] = i < f.k ? 1 : i === f.k ? f.t : 0;
    const clearing = f.k === 0 && f.s < HOLD;
    if (clearing) for (let i = 0; i < f.n; i++) progress[i] = 1;
    gl.uniform1fv(pr.avance, progress);
    gl.uniform1f(pr.apagado, clearing ? 1 - smooth(f.s / HOLD) : 1);
    gl.blendFunc(gl.ONE, gl.ONE);
    attrib(pr.a, "route", 3, gl.FLOAT, 36, 0); attrib(pr.b, "route", 3, gl.FLOAT, 36, 12); attrib(pr.extra, "route", 3, gl.FLOAT, 36, 24);
    used.push(pr.a, pr.b, pr.extra);
    gl.drawArrays(gl.TRIANGLES, 0, counts.route); off();

    // Luces de ciudad: las de la ruta brillan suave; la de llegada se enciende al aterrizar y la de salida al despegar.
    pr = programs.city;
    gl.useProgram(pr.pr);
    gl.uniformMatrix4fv(pr.vista, false, vp);
    gl.uniform3fv(pr.camara, cam.eye); gl.uniform3fv(pr.acento, accent);
    gl.uniform1f(pr.tam, 70 * px);
    const glow = new Float32Array(5);
    for (const name of ROUTES[p.route]) glow[NAMES.indexOf(name)] = 0.35;
    glow[f.to] = Math.max(glow[f.to], 0.35 + 0.65 * smooth((f.t - 0.82) / 0.18));
    glow[f.from] = Math.max(glow[f.from], 0.35 + 0.65 * (f.s < HOLD ? 1 : 1 - smooth((f.t - 0.02) / 0.2)));
    gl.uniform1fv(pr.brillo, glow);
    attrib(pr.p, "city", 3, gl.FLOAT, 16, 0); attrib(pr.i, "city", 1, gl.FLOAT, 16, 12); used.push(pr.p, pr.i);
    gl.drawArrays(gl.POINTS, 0, 5); off();

    // Avión y su sombra: la sombra va sobre la superficie, desplazada en contra del sol según la altura.
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    pr = programs.plane;
    gl.useProgram(pr.pr);
    gl.uniformMatrix4fv(pr.vista, false, vp);
    gl.uniform3fv(pr.color, [0.97, 0.95, 0.91]); gl.uniform3fv(pr.acento, accent);
    const right = normalize(cross(f.heading, f.ground));
    const span = 0.06 + 0.022 * (f.alt / 0.11);
    const away = normalize(add(scale(SUN, -1), scale(f.ground, dot(SUN, f.ground))));
    const shadowAt = normalize(add(f.ground, scale(away, f.alt * 0.9)));
    attrib(pr.c, "plane", 2); used.push(pr.c);
    gl.uniform3fv(pr.centro, scale(shadowAt, 1.0035)); gl.uniform3fv(pr.frente, f.heading); gl.uniform3fv(pr.lado, right);
    gl.uniform1f(pr.envergadura, span * 1.06);
    gl.uniform1f(pr.sombra, 0.55 * (1 - Math.min(1, f.alt / 0.12) * 0.45)); gl.uniform1f(pr.suave, 0.03 + f.alt * 0.6);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.uniform3fv(pr.centro, scale(f.ground, 1.006 + f.alt));
    gl.uniform1f(pr.envergadura, span); gl.uniform1f(pr.sombra, 0); gl.uniform1f(pr.suave, 0.018);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); off();

    placeLabel(vp, f);
    canvas.dataset.fase = value.toFixed(4);
    canvas.dataset.distancia = Math.hypot(...cam.eye).toFixed(3);
    canvas.dataset.tramo = String(f.k);
    canvas.dataset.altura = f.alt.toFixed(4);
    canvas.dataset.avance = f.t.toFixed(4);
  }

  // Rótulo HTML de la ciudad en tierra: aparece durante el reposo, pegado a su punto en pantalla.
  function placeLabel(vp, f) {
    // La posición se calcula siempre (también en vuelo, sobre la ciudad de salida): así el rótulo depende solo de
    // la fase y no de por dónde pasó el reloj antes (kp:replay da el mismo fotograma).
    const city = f.from;
    const [x, y, w] = project(vp, scale(CITY_XYZ[city], 1.004));
    const facing = dot(CITY_XYZ[city], normalize(cameraEye));
    const o = box;
    const sx = o.x + ((x + 1) / 2) * o.w, sy = o.y + ((1 - y) / 2) * o.h;
    const visible = f.s < HOLD && w > 0 && facing > 0.1;
    // Fuera de su momento se quita del todo (hidden): un rótulo a opacidad 0 seguía alterando la composición de
    // la página y kp:replay no daba el mismo fotograma.
    label.hidden = !visible;
    if (!visible) return;
    if (label.textContent !== NAMES[city]) label.textContent = NAMES[city];
    label.style.transform = `translate3d(${(sx + 14).toFixed(1)}px, ${(sy - 34).toFixed(1)}px, 0)`;
    label.style.opacity = String(bump(f.s, 0, HOLD * 0.35, HOLD));
  }
  let cameraEye = [0, 0, 1];
  const renderBase = render;
  function paint(value) {
    if (ready) cameraEye = cameraAt(value, canvas.width / canvas.height).eye;
    renderBase(value);
  }

  function status() {
    canvas.hidden = !ready;
    fallback.toggleAttribute("hidden", ready);
    notice.hidden = ready;
    document.getElementById("estado").textContent = ready ? "Globo de puntos y ruta en WebGL · Personalizable" : "Vista estática · WebGL no disponible";
    window.parent.postMessage({ type: "kp:scene-ready", webgl: ready }, "*");
  }

  init();
  resize();
  status();
  const clock = window.crearReloj({ pintar: paint, duracion: () => p.duration, visual: object, disponible: () => ready, liberar: free });
  const observer = new ResizeObserver(() => { resize(); paint(phase); });
  observer.observe(object);

  function apply(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
    const before = p.route;
    for (const param of config.params) {
      const value = raw[param.id];
      if (param.type === "color" && typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) p[param.id] = value;
      else if (param.type === "range" && typeof value === "number" && Number.isFinite(value)) p[param.id] = Math.min(param.max, Math.max(param.min, value));
      else if (param.type === "select" && typeof value === "string" && param.options.includes(value)) p[param.id] = value;
      else if (param.type === "text" && typeof value === "string") p[param.id] = value.slice(0, 64);
    }
    for (const key of ["base", "color", "land"]) document.body.style.setProperty("--" + key, p[key]);
    document.getElementById("titular").textContent = p.name;
    document.getElementById("ruta").textContent = ROUTES[p.route].join(" · ");
    document.documentElement.classList.toggle("largo", p.name.length > 32);
    if (ready && before !== p.route) buffer("route", routeMesh());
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
