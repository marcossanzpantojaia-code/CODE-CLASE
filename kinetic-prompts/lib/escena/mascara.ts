/**
 * Acto 1 · Héroe «Máscara» (diseño propio): un busto anónimo de cerámica marfil, con los ojos cerrados, y una
 * máscara de siete láminas de latón que se monta sobre él. Las láminas llegan girando alrededor de la cabeza y
 * encajan una tras otra, de la barbilla a la frente, con una costura de luz. Al bajar la página se abren, de la
 * frente a la barbilla, y dejan ver el rostro; al pulsar el panel (o Intro y Espacio con el foco en él), se abren
 * o se cierran. La cabeza sigue al cursor (o a la inclinación del teléfono) con un muelle de segundo orden.
 * Es un diseño propio: no reproduce ningún personaje ni a ninguna persona real.
 *
 * Escultura en código, sin modelos ni texturas:
 *   - La cabeza es una superficie radial: dos elipsoides (cráneo y cara) unidos con suavidad y una veintena de
 *     relieves (cejas, párpados, nariz, labios, barbilla, pómulos, orejas). La GPU la calcula una sola vez al
 *     empezar (transform feedback) sobre una malla de latitud y longitud, con su normal y su oclusión.
 *   - Las láminas salen de la misma superficie, separadas de la piel y con grosor; sus bordes siguen el relieve.
 *   - Las líneas finas (párpados y boca) se dibujan en el shader de fragmentos.
 * Luz: el estudio analítico de la portada, una luz principal con sombras reales (mapa de profundidad, 8 muestras)
 * y un contraluz cálido que recorta el busto contra la noche del panel.
 */
import {
  compilarAsync,
  liberarMalla,
  liberarSombra,
  type Malla,
  mapaSombra,
  type MapaSombra,
  type Programa,
  tijera,
  usar,
} from "./gl";
import { crearPlanMascara } from "./mascara-plan";
import {
  clamp,
  compose,
  lookAt,
  m4,
  mix,
  multiply,
  norm,
  ortho,
  perspective,
  qAxis,
  qMul,
  rango,
  SegundoOrden,
  smooth,
  type V3,
} from "./mates";
import type { Contexto, Modulo } from "./motor";

const rad = (g: number) => (g * Math.PI) / 180;

/** Láminas de la máscara, de la barbilla (0) a la frente. */
const N = 7;
const PH_BAJO = rad(-62);
const PH_ALTO = rad(36);
const HUECO = rad(0.3);
const SEP_DENTRO = 0.022;
const SEP_FUERA = 0.054;
/** Giro de cada lámina abierta alrededor de la cabeza (radianes): en espiral hacia un lado, la frente más lejos. */
const GIRO_ABIERTA = Array.from({ length: N }, (_, i) => 1.9 + 0.17 * i);
const RETARDO = 0.11;

/** Mirada de reposo: tres cuartos, un punto hacia abajo. */
const GUINADA = -0.3;
const CABECEO = 0.05;
const FOV = rad(24);
const LUZ: V3 = norm([-0.55, 0.6, 0.58]);

/* ── Escultura (GLSL) ───────────────────────────────────────────────────────────── */

const FORMA = /* glsl */ `
uniform float uFino; // relieve fino: 1 en la piel, menos en la máscara

float elipsoide(vec3 d, vec3 c, vec3 r) {
  // Del centro de la cabeza (dentro del elipsoide) a su superficie, en la dirección d.
  vec3 dd = d / r;
  vec3 cc = c / r;
  float a = dot(dd, dd);
  float b = -2.0 * dot(dd, cc);
  float k = dot(cc, cc) - 1.0;
  return (-b + sqrt(max(b * b - 4.0 * a * k, 0.0))) / (2.0 * a);
}

float smax(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return max(a, b) + h * h * k * 0.25;
}

// Relieve gaussiano con un radio por eje.
float g(vec3 p, vec3 c, vec3 r) {
  vec3 q = (p - c) / r;
  return exp(-dot(q, q));
}

// Distancia del centro de la cabeza a la piel en la dirección d. Unidad: 1 ≈ 11 cm; y arriba, z hacia la cara.
float radio(vec3 d) {
  float r = smax(
    elipsoide(d, vec3(0.0, 0.22, -0.04), vec3(0.72, 0.82, 0.92)),
    elipsoide(d, vec3(0.0, -0.42, 0.24), vec3(0.50, 0.62, 0.66)),
    0.18);
  vec3 p = d * r;
  vec3 q = vec3(abs(p.x), p.y, p.z);
  float delante = smoothstep(0.6, 0.8, p.z);
  float h = 0.0;
  // Frente y ojos cerrados.
  h += 0.026 * g(q, vec3(0.25, 0.215, 0.80), vec3(0.20, 0.07, 0.30));
  h -= 0.006 * g(q, vec3(0.0, 0.125, 0.87), vec3(0.07, 0.05, 0.30));
  h -= 0.042 * g(q, vec3(0.29, 0.05, 0.78), vec3(0.16, 0.11, 0.30));
  h += 0.052 * g(q, vec3(0.29, 0.035, 0.78), vec3(0.115, 0.07, 0.30));
  h -= 0.012 * g(q, vec3(0.62, 0.30, 0.36), vec3(0.10, 0.14, 0.20));
  // Nariz: el caballete crece hacia la punta; aletas a los lados.
  float s = clamp((0.10 - p.y) / 0.37, 0.0, 1.0);
  float fuera = max(p.y - 0.10, 0.0) / 0.05 + max(-0.27 - p.y, 0.0) / 0.045;
  float ancho = mix(0.052, 0.085, s);
  h += mix(0.012, 0.15, pow(s, 1.4)) * exp(-pow(q.x / ancho, 1.7)) * exp(-fuera * fuera) * smoothstep(0.55, 0.78, p.z);
  h += 0.042 * g(q, vec3(0.0, -0.27, 0.90), vec3(0.075, 0.062, 0.30));
  h += 0.050 * g(q, vec3(0.105, -0.30, 0.86), vec3(0.055, 0.045, 0.30));
  h -= 0.012 * uFino * g(q, vec3(0.165, -0.30, 0.84), vec3(0.02, 0.05, 0.30));
  // Boca: maxilar, filtro, labios, línea de la boca, comisuras y surco bajo el labio.
  h += 0.020 * g(q, vec3(0.0, -0.45, 0.90), vec3(0.20, 0.08, 0.30));
  h -= 0.008 * uFino * g(q, vec3(0.0, -0.45, 0.90), vec3(0.022, 0.05, 0.30));
  float arco = 0.008 * exp(-pow((q.x - 0.045) / 0.03, 2.0));
  h += 0.045 * exp(-pow(q.x / 0.16, 2.0) - pow((p.y + 0.525 - arco) / 0.035, 2.0)) * delante;
  h += 0.050 * g(q, vec3(0.0, -0.625, 0.88), vec3(0.14, 0.042, 0.30));
  float xm = q.x / 0.19;
  h -= (0.012 + 0.014 * uFino) * exp(-pow((p.y + 0.575 - 0.016 * xm * xm) / 0.016, 2.0) - pow(xm, 6.0)) * delante;
  h -= 0.016 * g(q, vec3(0.2, -0.562, 0.82), vec3(0.03, 0.03, 0.30));
  h -= 0.020 * g(q, vec3(0.0, -0.715, 0.86), vec3(0.12, 0.03, 0.30));
  h += 0.105 * g(q, vec3(0.0, -0.88, 0.72), vec3(0.16, 0.125, 0.30));
  // Pómulos y mejillas.
  h += 0.036 * g(q, vec3(0.45, -0.06, 0.60), vec3(0.15, 0.11, 0.25));
  h += 0.026 * g(q, vec3(0.40, -0.36, 0.64), vec3(0.16, 0.17, 0.25));
  // Orejas: un relieve con su hueco.
  h += 0.100 * g(q, vec3(0.70, -0.02, -0.07), vec3(0.20, 0.27, 0.13));
  h -= 0.050 * g(q, vec3(0.73, -0.04, -0.03), vec3(0.20, 0.10, 0.06));
  return r + h;
}

vec3 direccion(float th, float ph) {
  return vec3(cos(ph) * sin(th), sin(ph), cos(ph) * cos(th));
}
`;

/** Cálculo de la malla (una vez): de (θ, φ, separación, tipo) a posición, normal, oclusión y material. */
const VS_CALCULO = /* glsl */ `#version 300 es
layout(location=0) in vec4 aParam;
uniform float uMat;   // material de la cara exterior: 0 marfil, 1 latón
uniform float uConAo; // calcular la oclusión (solo la piel)
out vec3 tfPos;
out vec3 tfNor;
out vec2 tfDatos;
${FORMA}
vec3 punto(float th, float ph, float sep) {
  vec3 d = direccion(th, ph);
  return d * (radio(d) + sep);
}
// Cuánto queda la piel por debajo de sus vecinas (positivo en los huecos).
float hueco(float th, float ph, float e) {
  float c = max(cos(ph), 0.25);
  float m = radio(direccion(th + e / c, ph)) + radio(direccion(th - e / c, ph))
          + radio(direccion(th, ph + e)) + radio(direccion(th, ph - e));
  return m * 0.25 - radio(direccion(th, ph));
}
void main() {
  float th = aParam.x;
  float ph = aParam.y;
  float sep = aParam.z;
  int tipo = int(aParam.w + 0.5);
  const float E = 0.002;
  vec3 p = punto(th, ph, sep);
  vec3 dt = punto(th + E, ph, sep) - punto(th - E, ph, sep);
  vec3 dp = punto(th, ph + E, sep) - punto(th, ph - E, sep);
  vec3 n = cross(dt, dp);
  n = dot(n, n) > 1e-14 ? normalize(n) : normalize(p);
  vec3 tt = dt - dot(dt, n) * n;
  tt = dot(tt, tt) > 1e-14 ? normalize(tt) : vec3(1.0, 0.0, 0.0);
  vec3 tp = dp - dot(dp, n) * n;
  tp = dot(tp, tp) > 1e-14 ? normalize(tp) : vec3(0.0, 1.0, 0.0);
  // 0 cara exterior · 1 cara interior (laca) · 2 y 3 cantos arriba y abajo · 4 y 5 cantos a los lados.
  vec3 nor = n;
  float mat = uMat;
  if (tipo == 1) {
    nor = -n;
    mat = 2.0;
  } else if (tipo == 2) nor = tp;
  else if (tipo == 3) nor = -tp;
  else if (tipo == 4) nor = tt;
  else if (tipo == 5) nor = -tt;
  float ao = 1.0;
  if (uConAo > 0.5) ao = clamp(1.0 - hueco(th, ph, 0.045) * 7.0 - hueco(th, ph, 0.12) * 2.2, 0.35, 1.0);
  tfPos = p;
  tfNor = nor;
  tfDatos = vec2(ao, mat);
  gl_Position = vec4(0.0, 0.0, 0.0, 1.0);
}`;

const FS_VACIO = /* glsl */ `#version 300 es
precision mediump float;
out vec4 o;
void main() { o = vec4(0.0); }`;

/* ── Dibujo ─────────────────────────────────────────────────────────────────────── */

const VS_FIGURA = /* glsl */ `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
layout(location=2) in vec2 aDatos; // oclusión, material
uniform mat4 uVP;
uniform mat4 uModelo;
uniform mat4 uLuzVP;
out vec3 vPos;
out vec3 vNor;
out vec3 vLocal;
out vec4 vLuz;
out float vAo;
flat out float vMat;
void main() {
  vec4 w = uModelo * vec4(aPos, 1.0);
  vPos = w.xyz;
  vNor = mat3(uModelo) * aNor;
  vLocal = aPos;
  vLuz = uLuzVP * w;
  vAo = aDatos.x;
  vMat = aDatos.y;
  gl_Position = uVP * w;
}`;

const VS_SOMBRA = /* glsl */ `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uLuzVP;
uniform mat4 uModelo;
void main() {
  gl_Position = uLuzVP * uModelo * vec4(aPos, 1.0);
}`;

const FS_FIGURA = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vPos;
in vec3 vNor;
in vec3 vLocal;
in vec4 vLuz;
in float vAo;
flat in float vMat;
out vec4 o;
uniform vec3 uCam;
uniform vec3 uLuz;
uniform sampler2DShadow uSombra;
uniform float uTexel;
uniform vec3 uLaca;
uniform vec3 uMarfil;
uniform vec3 uLaton;
uniform vec3 uFondo;
uniform vec4 uPanel;     // x, y, w, h en px de canvas (origen abajo)
uniform float uRadio;    // radio de esquina en px de canvas
uniform vec2 uLamina;    // φ de los bordes de la lámina (costura de luz)
uniform float uDestello; // costura de luz al encajar
uniform float uRostro;   // 1 al dibujar la cabeza: líneas finas de párpados y boca

const vec2 DISCO[8] = vec2[8](
  vec2(-0.613, 0.354), vec2(0.170, -0.902), vec2(0.786, 0.287), vec2(-0.243, -0.297),
  vec2(0.398, 0.788), vec2(-0.874, -0.389), vec2(0.020, 0.205), vec2(0.612, -0.512)
);

float esquina(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float sombra(float ndl) {
  vec3 p = vLuz.xyz / vLuz.w * 0.5 + 0.5;
  if (p.x <= 0.0 || p.x >= 1.0 || p.y <= 0.0 || p.y >= 1.0 || p.z >= 1.0) return 1.0;
  float sesgo = mix(0.004, 0.0012, ndl);
  float s = 0.0;
  for (int i = 0; i < 8; i++) s += texture(uSombra, vec3(p.xy + DISCO[i] * uTexel * 2.6, p.z - sesgo));
  return s / 8.0;
}

// Estudio: ventana arriba a la izquierda, recorte a la derecha, la noche del panel y un rebote cálido abajo.
vec3 entorno(vec3 d, float rugosidad) {
  float k = mix(1.0, 0.25, rugosidad);
  float ventana = smoothstep(0.55 * k + 0.25, 0.98, dot(d, normalize(vec3(-0.55, 0.7, 0.45))));
  float recorte = smoothstep(0.82 * k + 0.12, 0.995, dot(d, normalize(vec3(0.9, 0.15, 0.2))));
  float cielo = smoothstep(-0.2, 0.9, d.y);
  vec3 base = mix(uFondo * 0.6 + 0.02, uFondo * 1.4 + 0.05, cielo);
  vec3 calido = vec3(1.0, 0.86, 0.7) * smoothstep(0.15, -0.9, d.y) * 0.42;
  return base + calido + vec3(1.0, 0.98, 0.95) * ventana * 2.4 + vec3(0.85, 0.9, 1.0) * recorte * 1.1;
}

float linea(float d, float w) {
  return exp(-(d * d) / (w * w));
}

void main() {
  vec2 c = uPanel.xy + uPanel.zw * 0.5;
  if (esquina(gl_FragCoord.xy - c, uPanel.zw * 0.5, uRadio) > 0.0) discard;

  vec3 n = normalize(vNor);
  vec3 v = normalize(uCam - vPos);
  if (dot(n, v) < 0.0) n = -n;
  float ao = vAo;
  vec3 col;
  if (vMat < 0.5) {
    // Cerámica marfil. Las líneas finas del rostro van aquí: la malla no llega a tanto detalle.
    if (uRostro > 0.5) {
      vec3 q = vec3(abs(vLocal.x), vLocal.y, vLocal.z);
      float delante = smoothstep(0.6, 0.78, q.z);
      float xe = (q.x - 0.29) / 0.105;
      float parpado = linea(q.y - (0.03 + 0.016 * xe * xe), 0.0055) * smoothstep(1.0, 0.7, abs(xe));
      float pliegue = linea(q.y - (0.092 + 0.01 * xe * xe), 0.011) * smoothstep(0.95, 0.5, abs(xe));
      float xm = q.x / 0.19;
      float boca = linea(q.y - (-0.575 + 0.016 * xm * xm), 0.005) * smoothstep(1.0, 0.75, xm);
      ao *= 1.0 - delante * (0.42 * parpado + 0.1 * pliegue + 0.45 * boca);
    }
    float ndl = dot(n, uLuz);
    float sh = sombra(max(ndl, 0.0));
    float envuelve = clamp((ndl + 0.42) / 1.42, 0.0, 1.0);
    float relleno = clamp(dot(n, normalize(vec3(0.55, -0.15, 0.82))) * 0.5 + 0.5, 0.0, 1.0);
    vec3 r = reflect(-v, n);
    float fres = pow(1.0 - max(dot(n, v), 0.0), 5.0);
    vec3 dif = uMarfil * (entorno(n, 1.0) * 0.24 * ao + vec3(1.0, 0.95, 0.88) * envuelve * sh * 0.74 * mix(0.7, 1.0, ao)
      + vec3(0.62, 0.66, 0.74) * relleno * relleno * 0.2 * ao);
    // Esmalte: un brillo nítido de la luz principal y el estudio reflejado en los cantos.
    float brillo = pow(max(dot(n, normalize(uLuz + v)), 0.0), 70.0) * sh * 0.45;
    vec3 refl = entorno(r, 0.2) * mix(0.025, 0.5, fres) * ao;
    col = dif + brillo + refl;
    col += uLaton * 0.05 * smoothstep(0.2, -0.8, n.y) * ao;
  } else if (vMat < 1.5) {
    // Latón pulido; la costura de luz recorre los bordes de la lámina al encajar.
    float ph = atan(vLocal.y, length(vLocal.xz));
    vec3 r = reflect(-v, n);
    float fres = pow(1.0 - max(dot(n, v), 0.0), 5.0);
    float ndl = dot(n, uLuz);
    float sh = sombra(max(ndl, 0.0));
    vec3 f = uLaton + (1.0 - uLaton) * fres;
    float spec = pow(max(dot(n, normalize(uLuz + v)), 0.0), 120.0) * sh;
    col = entorno(r, 0.2) * f * 0.95 + uLaton * (0.05 + 0.45 * max(ndl, 0.0) * sh) + f * spec * 1.6;
    float borde = linea(ph - uLamina.x, 0.012) + linea(ph - uLamina.y, 0.012);
    col += uLaton * (borde * 2.2 + 0.25) * uDestello;
  } else {
    // Laca por dentro de las láminas.
    vec3 r = reflect(-v, n);
    float fres = pow(1.0 - max(dot(n, v), 0.0), 5.0);
    col = uLaca * (0.4 + 0.6 * entorno(n, 1.0)) + entorno(r, 0.06) * mix(0.06, 0.9, fres);
  }
  // Contraluz cálido: recorta la figura contra la noche del panel.
  float ndv = max(dot(n, v), 0.0);
  col += uLaton * pow(1.0 - ndv, 3.0) * smoothstep(-0.1, 0.7, dot(n, normalize(vec3(0.75, 0.35, -0.55)))) * 0.55;
  // El cuello se funde con el fondo hacia abajo.
  col = mix(col, uFondo, smoothstep(-0.7, -1.5, vLocal.y));
  o = vec4(col, 1.0);
}`;

const FS_SOMBRA = /* glsl */ `#version 300 es
precision mediump float;
void main() {}`;

const VS_PANEL = /* glsl */ `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FS_PANEL = /* glsl */ `#version 300 es
precision highp float;
out vec4 o;
uniform vec4 uPanel;
uniform float uRadio;
uniform vec3 uFondo;
uniform vec3 uPapel;
uniform vec3 uLaton;
float esquina(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void main() {
  vec2 c = uPanel.xy + uPanel.zw * 0.5;
  float d = esquina(gl_FragCoord.xy - c, uPanel.zw * 0.5, uRadio);
  vec2 uv = (gl_FragCoord.xy - uPanel.xy) / uPanel.zw;
  // Foco de estudio arriba y un halo cálido muy leve detrás de la cabeza.
  float foco = 1.0 - smoothstep(0.0, 0.95, length((uv - vec2(0.42, 1.05)) * vec2(0.9, 1.4)));
  float halo = 1.0 - smoothstep(0.0, 0.7, length((uv - vec2(0.5, 0.55)) * vec2(1.0, 1.5)));
  vec3 col = uFondo * (0.78 + 0.5 * foco) + uLaton * halo * 0.045;
  float a = 1.0 - smoothstep(-1.0, 0.5, d);
  o = vec4(mix(uPapel, col, a), 1.0);
}`;

/* ── Mallas ─────────────────────────────────────────────────────────────────────── */

type Tramo = { inicio: number; n: number; ph0: number; ph1: number };

/** Media anchura (en azimut) de la máscara a la altura φ: un óvalo algo cuadrado, de la barbilla a la frente. */
function anchoLamina(ph: number) {
  const t = Math.min(1, Math.abs((ph - (PH_ALTO + PH_BAJO) / 2) / ((PH_ALTO - PH_BAJO) / 2)));
  return rad(68) * Math.max(0.04, (1 - t ** 2.4) ** (1 / 2.4));
}

/** Malla de latitud y longitud de la cabeza, más densa delante (θ = 0) que detrás. */
function rejillaCabeza(nT: number, nP: number) {
  const param = new Float32Array((nT + 1) * (nP + 1) * 4);
  let k = 0;
  for (let j = 0; j <= nP; j++) {
    const ph = (Math.PI / 2) * ((j / nP) * 2 - 1);
    for (let i = 0; i <= nT; i++) {
      const u = (i / nT) * 2 - 1;
      param[k++] = Math.PI * (0.5 * u + 0.5 * u * u * u);
      param[k++] = ph;
      param[k++] = 0;
      param[k++] = 0;
    }
  }
  const idx = new Uint32Array(nT * nP * 6);
  k = 0;
  for (let j = 0; j < nP; j++)
    for (let i = 0; i < nT; i++) {
      const a = j * (nT + 1) + i;
      idx.set([a, a + 1, a + nT + 2, a, a + nT + 2, a + nT + 1], k);
      k += 6;
    }
  return { param, idx };
}

/** Láminas de la máscara: cara exterior, cara interior y cuatro cantos cada una. */
function rejillaLaminas(nS: number, nT: number) {
  const param: number[] = [];
  const idx: number[] = [];
  const tramos: Tramo[] = [];
  const paso = (PH_ALTO - PH_BAJO) / N;
  for (let b = 0; b < N; b++) {
    const ph0 = PH_BAJO + b * paso + HUECO / 2;
    const ph1 = PH_BAJO + (b + 1) * paso - HUECO / 2;
    const inicio = idx.length;
    const cara = (sep: number, tipo: number) => {
      const base = param.length / 4;
      for (let j = 0; j <= nT; j++) {
        const ph = mix(ph0, ph1, j / nT);
        const w = anchoLamina(ph);
        for (let i = 0; i <= nS; i++) param.push(mix(-w, w, i / nS), ph, sep, tipo);
      }
      for (let j = 0; j < nT; j++)
        for (let i = 0; i < nS; i++) {
          const a = base + j * (nS + 1) + i;
          idx.push(a, a + 1, a + nS + 2, a, a + nS + 2, a + nS + 1);
        }
    };
    cara(SEP_FUERA, 0);
    cara(SEP_DENTRO, 1);
    const canto = (puntos: [number, number][], tipo: number) => {
      const base = param.length / 4;
      for (const [th, ph] of puntos) param.push(th, ph, SEP_DENTRO, tipo, th, ph, SEP_FUERA, tipo);
      for (let i = 0; i < puntos.length - 1; i++) {
        const a = base + i * 2;
        idx.push(a, a + 2, a + 3, a, a + 3, a + 1);
      }
    };
    const arriba: [number, number][] = [];
    const abajo: [number, number][] = [];
    const dcha: [number, number][] = [];
    const izda: [number, number][] = [];
    for (let i = 0; i <= nS; i++) {
      const s = i / nS;
      arriba.push([mix(-anchoLamina(ph1), anchoLamina(ph1), s), ph1]);
      abajo.push([mix(-anchoLamina(ph0), anchoLamina(ph0), s), ph0]);
    }
    for (let j = 0; j <= nT; j++) {
      const ph = mix(ph0, ph1, j / nT);
      dcha.push([anchoLamina(ph), ph]);
      izda.push([-anchoLamina(ph), ph]);
    }
    canto(arriba, 2);
    canto(abajo, 3);
    canto(dcha, 4);
    canto(izda, 5);
    tramos.push({ inicio, n: idx.length - inicio, ph0, ph1 });
  }
  return { param: new Float32Array(param), idx: new Uint32Array(idx), tramos };
}

/** Cuello: un tubo algo elíptico que nace dentro de la cabeza y baja hasta perderse en el fondo. */
function datosCuello(seg: number, anillos: number) {
  const datos = new Float32Array((seg + 1) * (anillos + 1) * 8);
  let k = 0;
  for (let j = 0; j <= anillos; j++) {
    const t = j / anillos;
    const y = mix(-0.32, -3.4, t);
    const zc = mix(-0.12, -0.38, t);
    const r = 0.395 + 0.05 * smooth(rango(t, 0.35, 1));
    const rz = r * 1.06;
    const ao = 0.62 + 0.38 * smooth(rango(y, -0.55, -1.15));
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const nx = Math.sin(a) / r;
      const nz = Math.cos(a) / rz;
      const l = Math.hypot(nx, nz);
      datos.set([Math.sin(a) * r, y, zc + Math.cos(a) * rz, nx / l, 0, nz / l, ao, 0], k);
      k += 8;
    }
  }
  const idx = new Uint32Array(seg * anillos * 6);
  k = 0;
  for (let j = 0; j < anillos; j++)
    for (let i = 0; i < seg; i++) {
      const a = j * (seg + 1) + i;
      idx.set([a, a + seg + 1, a + seg + 2, a, a + seg + 2, a + 1], k);
      k += 6;
    }
  return { datos, idx };
}

/** Malla con el formato del cálculo: posición, normal y (oclusión, material) entrelazados, 32 bytes. */
function mallaFigura(gl: WebGL2RenderingContext, buf: WebGLBuffer, idx: Uint32Array): Malla {
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
  const bi = gl.createBuffer()!;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  return { vao, n: idx.length, buffers: [buf, bi] };
}

/** Pasa los parámetros por el programa de cálculo y devuelve el búfer con la malla esculpida. */
function esculpir(
  gl: WebGL2RenderingContext,
  prog: Programa,
  param: Float32Array,
  u: { fino: number; mat: number; ao: number },
) {
  const n = param.length / 4;
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  const entrada = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, entrada);
  gl.bufferData(gl.ARRAY_BUFFER, param, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const salida = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, salida);
  gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.STATIC_COPY);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);

  gl.useProgram(prog.id);
  gl.uniform1f(prog.u.uFino!, u.fino);
  gl.uniform1f(prog.u.uMat!, u.mat);
  gl.uniform1f(prog.u.uConAo!, u.ao);
  const tf = gl.createTransformFeedback()!;
  gl.bindVertexArray(vao);
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, salida);
  gl.enable(gl.RASTERIZER_DISCARD);
  gl.beginTransformFeedback(gl.POINTS);
  gl.drawArrays(gl.POINTS, 0, n);
  gl.endTransformFeedback();
  gl.disable(gl.RASTERIZER_DISCARD);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
  gl.bindVertexArray(null);
  gl.deleteTransformFeedback(tf);
  gl.deleteVertexArray(vao);
  gl.deleteBuffer(entrada);
  return salida;
}

/* ── Módulo ─────────────────────────────────────────────────────────────────────── */

export function crearMascara(ancla: HTMLElement | null, opciones: { movil: boolean }): Modulo {
  let gl: WebGL2RenderingContext;
  let progFigura: Programa;
  let progSombra: Programa;
  let progPanel: Programa;
  let cabeza: Malla | null = null;
  let cuello: Malla | null = null;
  let laminas: Malla | null = null;
  let tramos: Tramo[] = [];
  let sombra: MapaSombra | null = null;
  let aspecto = 2;
  let ahora = 0;

  const plan = crearPlanMascara(N, RETARDO);
  const muelles = Array.from({ length: N }, () => new SegundoOrden([0], 0.7, 0.9, 0));
  const valores = new Float32Array(N);
  const destellos = new Float32Array(N);
  const mirada = new SegundoOrden([GUINADA, CABECEO], 0.6, 0.8, 0);
  let introEn = -1;
  let introHecha = false;

  const proj = m4();
  const view = m4();
  const vp = m4();
  const luzVP = m4();
  const luzProj = m4();
  const luzView = m4();
  const mCabeza = m4();
  const mLocal = m4();
  const mLaminas = Array.from({ length: N }, () => m4());
  let cam: V3 = [0, 0.3, 7];

  const pedir = (cerrar: boolean) => {
    plan.pedir(cerrar, ahora);
    ancla?.setAttribute("aria-pressed", String(cerrar));
  };
  const alPulsar = () => {
    introHecha = true;
    pedir(!plan.cerrada);
  };
  const alTeclear = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    alPulsar();
  };
  // Mientras la escena pinta el panel, el panel es un botón: abre y cierra la máscara.
  const ARIA: [string, string][] = [
    ["role", "button"],
    ["tabindex", "0"],
    ["aria-label", "Cerrar la máscara"],
    ["aria-pressed", "false"],
  ];

  /** La intro espera a que la precarga se vaya (si la hay). */
  const precargaFuera = () => {
    const pc = document.querySelector(".kp-pc");
    return !pc || pc.getAttribute("data-fase") === "salida";
  };

  function encuadre() {
    const t = Math.tan(FOV / 2);
    // En un panel estrecho (móvil) manda el ancho: caben la cabeza y las láminas abiertas a su lado.
    const medioAlto = 1.38;
    const medioAncho = 1.36;
    const d = Math.max(medioAlto / t, medioAncho / (t * aspecto));
    const y = aspecto < 1 ? -0.3 : -0.16;
    cam = [0, y + 0.46, d];
    perspective(proj, FOV, aspecto, d - 3, d + 4);
    lookAt(view, cam, [0, y, 0]);
    multiply(vp, proj, view);
  }

  function dibujarPiezas(p: Programa, figura: boolean) {
    const u = p.u;
    const pieza = (m: Malla, modelo: Float32Array, inicio = 0, n = m.n) => {
      gl.bindVertexArray(m.vao);
      gl.uniformMatrix4fv(u.uModelo!, false, modelo);
      gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, inicio * 4);
    };
    if (figura) {
      gl.uniform2f(u.uLamina!, -9, -9);
      gl.uniform1f(u.uDestello!, 0);
      gl.uniform1f(u.uRostro!, 1);
    }
    pieza(cabeza!, mCabeza);
    if (figura) gl.uniform1f(u.uRostro!, 0);
    pieza(cuello!, mCabeza);
    for (let i = 0; i < N; i++) {
      const t = tramos[i]!;
      if (figura) {
        gl.uniform2f(u.uLamina!, t.ph0, t.ph1);
        gl.uniform1f(u.uDestello!, destellos[i]!);
      }
      pieza(laminas!, mLaminas[i]!, t.inicio, t.n);
    }
    gl.bindVertexArray(null);
  }

  return {
    ancla,
    orden: 10,
    margen: 80,
    async iniciar(c) {
      gl = c.gl;
      let progCalculo: Programa;
      [progFigura, progSombra, progPanel, progCalculo] = await Promise.all([
        compilarAsync(gl, VS_FIGURA, FS_FIGURA),
        compilarAsync(gl, VS_SOMBRA, FS_SOMBRA),
        compilarAsync(gl, VS_PANEL, FS_PANEL),
        compilarAsync(gl, VS_CALCULO, FS_VACIO, ["tfPos", "tfNor", "tfDatos"]),
      ]);
      // La escultura se calcula una vez en la GPU; luego son mallas fijas.
      const rc = opciones.movil ? rejillaCabeza(170, 124) : rejillaCabeza(220, 160);
      cabeza = mallaFigura(gl, esculpir(gl, progCalculo, rc.param, { fino: 1, mat: 0, ao: 1 }), rc.idx);
      const rl = rejillaLaminas(opciones.movil ? 72 : 96, 10);
      laminas = mallaFigura(gl, esculpir(gl, progCalculo, rl.param, { fino: 0.35, mat: 1, ao: 0 }), rl.idx);
      tramos = rl.tramos;
      gl.deleteProgram(progCalculo.id);
      const dc = datosCuello(64, 30);
      const bc = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, bc);
      gl.bufferData(gl.ARRAY_BUFFER, dc.datos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      cuello = mallaFigura(gl, bc, dc.idx);
      sombra = mapaSombra(gl, opciones.movil ? 1024 : 2048);
      ortho(luzProj, -1.9, 1.9, -1.9, 1.9, 0.5, 9);
      const centro: V3 = [0, -0.2, 0];
      lookAt(luzView, [LUZ[0] * 5, LUZ[1] * 5 - 0.2, LUZ[2] * 5], centro);
      multiply(luzVP, luzProj, luzView);
      if (ancla) {
        const r = c.rect(ancla);
        aspecto = r.w / Math.max(1, r.h);
        ancla.addEventListener("click", alPulsar);
        ancla.addEventListener("keydown", alTeclear);
        for (const [k, v] of ARIA) ancla.setAttribute(k, v);
        ancla.setAttribute("data-gl", "");
      }
      encuadre();
    },
    redimensionar(c) {
      if (!ancla) return;
      const r = c.rect(ancla);
      aspecto = r.w / Math.max(1, r.h);
      encuadre();
    },
    actualizar(c: Contexto, visible) {
      ahora = c.tiempo;
      if (!visible || !ancla) return;
      const dt = Math.min(c.dt, 1 / 20);
      const r = c.rect(ancla);

      // Intro: la máscara se cierra en cuanto el héroe se ve sin la precarga delante.
      if (!introHecha && precargaFuera()) {
        if (introEn < 0) introEn = ahora + 0.35;
        else if (ahora >= introEn) {
          introHecha = true;
          pedir(true);
        }
      }

      // Al bajar, se abre de la frente a la barbilla.
      const apertura = clamp((c.alto * 0.15 - r.y) / (r.h * 0.9));
      for (let i = 0; i < N; i++) {
        const antes = valores[i]!;
        const u = muelles[i]!.update(dt, [plan.objetivo(i, ahora, apertura)])[0]!;
        valores[i] = u;
        if (antes < 0.97 && u >= 0.97) destellos[i] = 1;
        destellos[i] = destellos[i]! * Math.exp(-dt * 2.6);
      }

      // La cabeza mira hacia el cursor (o según la inclinación del teléfono) y respira un poco.
      const p = c.puntero;
      let nx = 0;
      let ny = 0;
      if (c.inclinacion.activa) {
        nx = c.inclinacion.x;
        ny = -c.inclinacion.y;
      } else if (p.activo) {
        nx = clamp(((p.x - r.x) / r.w) * 2 - 1, -1.4, 1.4);
        ny = clamp(1 - ((p.y - r.y) / r.h) * 2, -1.4, 1.4);
      }
      const t = c.tiempo;
      const [yaw, pitch] = mirada.update(dt, [
        GUINADA + nx * 0.36 + Math.sin(t * 0.31) * 0.03,
        CABECEO - ny * 0.13 + Math.sin(t * 0.9) * 0.012,
      ]);
      const qCabeza = qMul(qAxis([0, 1, 0], yaw!), qMul(qAxis([1, 0, 0], pitch!), qAxis([0, 0, 1], -0.035)));
      compose(mCabeza, 0, qCabeza, [0, 0, 0], [1, 1, 1]);
      for (let i = 0; i < N; i++) {
        // Gira alrededor de la cabeza y solo se posa al quedar alineada: mientras gira, guarda distancia para no
        // atravesar la nariz ni la barbilla.
        const abierta = 1 - clamp(valores[i]!);
        const angulo = GIRO_ABIERTA[i]! * abierta;
        const q = qMul(qAxis([0, 1, 0], angulo), qAxis([1, 0, 0], 0.12 * abierta));
        const esc = 1 + 0.26 * smooth(rango(Math.abs(angulo), 0.015, 0.4));
        compose(mLocal, 0, q, [0, 0, 0], [esc, esc, esc]);
        multiply(mLaminas[i]!, mCabeza, mLocal);
      }
    },
    dibujar(c) {
      if (!ancla || !cabeza || !cuello || !laminas || !sombra) return;
      const r = c.rect(ancla);
      const [x, y, w, h] = c.viewport(r);
      if (w <= 0 || h <= 0) return;
      const col = c.colores;
      const radio = 20 * c.escala;

      // 1 · Sombras: profundidad desde la luz principal.
      gl.disable(gl.SCISSOR_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, sombra.fb);
      gl.viewport(0, 0, sombra.tam, sombra.tam);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(2, 4);
      gl.useProgram(progSombra.id);
      gl.uniformMatrix4fv(progSombra.u.uLuzVP!, false, luzVP);
      dibujarPiezas(progSombra, false);
      gl.disable(gl.POLYGON_OFFSET_FILL);

      // 2 · Panel de fondo (cubre también las esquinas con el papel).
      usar(gl, c.escena);
      tijera(gl, x, y, w, h);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(progPanel.id);
      gl.uniform4f(progPanel.u.uPanel!, x, y, w, h);
      gl.uniform1f(progPanel.u.uRadio!, radio);
      gl.uniform3fv(progPanel.u.uFondo!, col.noche!);
      gl.uniform3fv(progPanel.u.uPapel!, col.papel!);
      gl.uniform3fv(progPanel.u.uLaton!, col.laton!);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 3 · El busto y la máscara.
      gl.viewport(x, y, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(progFigura.id);
      const u = progFigura.u;
      gl.uniformMatrix4fv(u.uVP!, false, vp);
      gl.uniformMatrix4fv(u.uLuzVP!, false, luzVP);
      gl.uniform3fv(u.uCam!, cam);
      gl.uniform3fv(u.uLuz!, LUZ);
      gl.uniform3fv(u.uLaca!, col.laca!);
      gl.uniform3fv(u.uMarfil!, col.marfil!);
      gl.uniform3fv(u.uLaton!, col.laton!);
      gl.uniform3fv(u.uFondo!, col.noche!);
      gl.uniform4f(u.uPanel!, x, y, w, h);
      gl.uniform1f(u.uRadio!, radio);
      gl.uniform1f(u.uTexel!, 1 / sombra.tam);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sombra.tex);
      gl.uniform1i(u.uSombra!, 0);
      dibujarPiezas(progFigura, true);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0, 0, c.escena.w, c.escena.h);
    },
    liberar(g) {
      ancla?.removeEventListener("click", alPulsar);
      ancla?.removeEventListener("keydown", alTeclear);
      for (const [k] of ARIA) ancla?.removeAttribute(k);
      ancla?.removeAttribute("data-gl");
      liberarMalla(g, cabeza);
      liberarMalla(g, cuello);
      liberarMalla(g, laminas);
      liberarSombra(g, sombra);
      for (const p of [progFigura, progSombra, progPanel]) if (p) g.deleteProgram(p.id);
    },
  };
}
