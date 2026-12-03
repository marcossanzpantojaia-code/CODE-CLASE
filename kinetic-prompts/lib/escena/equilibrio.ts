/**
 * Acto «Equilibrio» (CASE-006, escrito desde cero): una escultura hecha en código —travertino, vidrio
 * esmerilado, latón, laca y cerámica— cuenta cómo nace una web en Kinetic Prompts mientras la cámara la
 * recorre con el scroll. Cinco capítulos, uno por fotograma clave de la cámara:
 *
 *   0 · La idea              la escultura es un plano técnico (papel y tinta) y un barrido la vuelve materia
 *   1 · Piezas con fuentes   despiece: cada pieza se separa de las demás
 *   2 · Verificación         las piezas se ordenan en el suelo y una línea de latón las revisa una a una
 *   3 · Tu tono              un frente con costura de luz cambia los materiales y la sala pasa a la noche
 *   4 · Tu web               la escultura se vuelve a montar y queda en equilibrio (el brazo oscila)
 *
 * Técnicas de la referencia, con nuestra historia:
 *   - cámara por fotogramas clave con FOV que encaja el encuadre (camara.ts) y suavizado exponencial;
 *   - el fotograma clave más cercano decide el capítulo del DOM (texto real, legible sin la escena);
 *   - geometría generada (cero descargas) y dibujo de líneas sacado de la propia geometría.
 * Además: sombras reales (mapa de profundidad desde una luz direccional, 8 muestras comparadas por
 * hardware), sombras de contacto analíticas y atmósfera continua papel → noche.
 */
import { capitulo, type Fotograma, fovQueEncaja, poseEn } from "./camara";
import { cajaRedondeada, cilindro, esfera, type Geometria } from "./geometria";
import {
  compilarAsync,
  liberarMalla,
  liberarSombra,
  malla,
  type Malla,
  mapaSombra,
  type MapaSombra,
  type Programa,
  tijera,
  usar,
  VS_PANTALLA,
} from "./gl";
import {
  add,
  clamp,
  compose,
  cross,
  damp,
  len,
  lookAt,
  m4,
  mix,
  multiply,
  norm,
  ortho,
  perspectiveOff,
  type Q,
  qAxis,
  qEuler,
  qMul,
  qRot,
  qSlerp,
  rango,
  scale,
  SegundoOrden,
  smooth,
  sub,
  type V3,
} from "./mates";
import type { Contexto, Modulo, Rect } from "./motor";

/* ── Shaders ──────────────────────────────────────────────────────────────────────── */

const VS_PIEZA = /* glsl */ `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
uniform mat4 uVP;
uniform mat4 uModelo;
uniform mat4 uLuzVP;
out vec3 vPos;
out vec3 vNor;
out vec3 vLocal;
out vec4 vLuz;
void main() {
  vec4 w = uModelo * vec4(aPos, 1.0);
  vPos = w.xyz;
  vNor = mat3(uModelo) * aNor;
  vLocal = aPos;
  vLuz = uLuzVP * w;
  gl_Position = uVP * w;
}`;

const VS_SOMBRA = /* glsl */ `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uLuzVP;
uniform mat4 uModelo;
void main() {
  gl_Position = uLuzVP * uModelo * vec4(aPos, 1.0);
}`;

const FS_SOMBRA = /* glsl */ `#version 300 es
precision mediump float;
void main() {}`;

/** Muestras en disco para suavizar la sombra (comunes a las piezas y al suelo). */
const DISCO = /* glsl */ `
const vec2 DISCO[8] = vec2[8](
  vec2(-0.613, 0.354), vec2(0.170, -0.902), vec2(0.786, 0.287), vec2(-0.243, -0.297),
  vec2(0.398, 0.788), vec2(-0.874, -0.389), vec2(0.020, 0.205), vec2(0.612, -0.512)
);`;

const FS_PIEZA = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vPos;
in vec3 vNor;
in vec3 vLocal;
in vec4 vLuz;
out vec4 o;
uniform vec3 uCam;
uniform vec3 uLuz;
uniform sampler2DShadow uSombra;
uniform float uTexel;
uniform int uTipo;      // 0 caja, 1 cilindro, 2 esfera
uniform vec3 uMedidas;  // semiejes
uniform float uBisel;
uniform int uMat;       // 0 travertino, 1 vidrio, 2 latón, 3 laca, 4 cerámica
uniform float uBarrido; // altura del frente que convierte el dibujo en materia
uniform float uTonoX;   // frente del cambio de tono (x del mundo)
uniform float uTonoActivo;
uniform float uBrillo;  // destello de la verificación
uniform vec3 uPapel;
uniform vec3 uNoche;
uniform vec3 uTinta;
uniform vec3 uTravertino;
uniform vec3 uVidrio;
uniform vec3 uLaton;
uniform vec3 uLaca;
uniform vec3 uMarfil;
${DISCO}

// La sala (papel o noche) que ve este fragmento: cambia con el frente del tono.
float gOscuro = 0.0;

float sombra(float ndl) {
  vec3 p = vLuz.xyz / vLuz.w * 0.5 + 0.5;
  if (p.x <= 0.0 || p.x >= 1.0 || p.y <= 0.0 || p.y >= 1.0 || p.z >= 1.0) return 1.0;
  float sesgo = mix(0.003, 0.0008, ndl);
  float s = 0.0;
  for (int i = 0; i < 8; i++) s += texture(uSombra, vec3(p.xy + DISCO[i] * uTexel * 1.8, p.z - sesgo));
  return s / 8.0;
}

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float ruido(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

// Estudio analítico: ventana arriba a la izquierda, recorte a la derecha y la sala del acto.
vec3 entorno(vec3 d, float rug) {
  float k = mix(1.0, 0.25, rug);
  float ventana = smoothstep(0.55 * k + 0.25, 0.98, dot(d, normalize(vec3(-0.55, 0.7, 0.45))));
  float recorte = smoothstep(0.82 * k + 0.12, 0.995, dot(d, normalize(vec3(0.9, 0.15, 0.2))));
  float cielo = smoothstep(-0.2, 0.9, d.y);
  vec3 sala = mix(uPapel, uNoche, gOscuro);
  vec3 base = mix(sala * 0.5 + 0.02, sala * 1.05 + 0.05, cielo);
  return base + vec3(1.0, 0.98, 0.95) * ventana * 2.2 + vec3(0.85, 0.9, 1.0) * recorte * 1.0;
}

// Distancia a la arista más cercana (en unidades del mundo) para el dibujo de líneas.
float arista() {
  if (uTipo == 0) {
    vec3 m = uMedidas - abs(vLocal);
    // La segunda menor de las tres distancias a las caras: cero solo sobre una arista.
    float s = clamp(m.z, min(m.x, m.y), max(m.x, m.y));
    return max(s - uBisel * 0.3, 0.0);
  }
  if (uTipo == 1) {
    float tapa = uMedidas.y - abs(vLocal.y);
    float lado = uMedidas.x - length(vLocal.xz);
    return max(max(tapa, lado) - uBisel * 0.3, 0.0);
  }
  return min(abs(vLocal.y), abs(vLocal.x));
}

float linea(float d, float ancho) {
  return 1.0 - smoothstep(0.5 * ancho, 1.5 * ancho, d / max(fwidth(d), 1e-5));
}

void main() {
  vec3 n = normalize(vNor);
  vec3 v = normalize(uCam - vPos);
  float ndv = dot(n, v);
  if (ndv < 0.0) {
    n = -n;
    ndv = -ndv;
  }
  vec3 r = reflect(-v, n);
  float fres = pow(1.0 - ndv, 5.0);
  float ndl = max(dot(n, uLuz), 0.0);
  float sh = sombra(ndl);
  float luz = ndl * sh;

  // Dibujo de líneas (se calcula siempre: las derivadas no admiten ramas).
  float trazo = linea(arista(), 1.0);
  float silueta = linea(ndv, 1.2);
  float tinta = max(trazo, silueta);

  // «Tu tono»: a la izquierda del frente, la otra paleta y la sala de noche.
  float tono = 1.0 - smoothstep(uTonoX - 0.04, uTonoX + 0.04, vPos.x);
  gOscuro = tono;

  vec3 col;
  float alfa = 1.0;
  if (uMat == 0 || uMat == 4) {
    vec3 base = uMat == 0 ? uTravertino : uMarfil;
    if (uMat == 0) {
      // Travertino: vetas horizontales y poros.
      float vetas = ruido(vLocal * vec3(2.5, 26.0, 2.5) + 7.0);
      float poros = smoothstep(0.8, 0.93, ruido(vLocal * 42.0 + 3.0));
      base *= (0.92 + 0.12 * vetas) * (1.0 - 0.16 * poros);
    }
    base = mix(base, uLaca * 1.2 + 0.015, tono);
    vec3 dif = base * (entorno(n, 1.0) * 0.27 + vec3(1.0, 0.97, 0.92) * luz * 0.62 + 0.04);
    vec3 spec = entorno(r, mix(0.55, 0.12, tono)) * mix(0.03, 0.7, fres) * mix(0.55, 1.1, tono);
    col = dif + spec;
  } else if (uMat == 1) {
    // Vidrio esmerilado: translúcido, más opaco de canto, brillo blando.
    vec3 base = mix(uVidrio, uLaca * 1.8 + 0.06, tono * 0.8);
    vec3 dif = base * (0.5 + 0.5 * entorno(n, 1.0)) * (0.72 + 0.28 * sh);
    vec3 spec = entorno(r, 0.35) * mix(0.05, 0.9, fres);
    col = dif * 0.85 + spec;
    alfa = mix(0.46, 0.94, fres);
  } else if (uMat == 2) {
    // Latón: metal, el reflejo toma su color.
    vec3 f = uLaton + (1.0 - uLaton) * fres;
    col = entorno(r, 0.22) * f + uLaton * (0.06 + 0.55 * luz);
    col *= mix(1.0, 1.2, tono);
  } else {
    // Laca: casi sin difuso y con capa transparente; en «tu tono», cerámica marfil.
    vec3 base = mix(uLaca, uMarfil, tono);
    vec3 dif = base * (mix(0.45, 0.3, tono) * entorno(n, 1.0) + luz * mix(0.22, 0.8, tono) + 0.04);
    vec3 spec = entorno(r, mix(0.05, 0.3, tono)) * mix(0.07, 1.0, fres) * mix(1.0, 0.6, tono);
    col = dif + spec;
  }

  // De noche, un contraluz cálido dibuja los cantos contra el fondo.
  float contra = pow(1.0 - ndv, 3.0) * smoothstep(-0.2, 0.6, dot(n, normalize(vec3(0.7, 0.45, -0.6))));
  col += uLaton * contra * tono * 0.7;
  // Costura de luz en el frente del cambio de tono y destello de la verificación.
  col += uLaton * exp(-pow((vPos.x - uTonoX) / 0.035, 2.0)) * uTonoActivo * 1.5;
  col += uLaton * uBrillo * (0.2 + 0.8 * fres);

  // Plano técnico: por encima del barrido, la pieza es dibujo (papel y tinta).
  float materia = 1.0 - smoothstep(uBarrido - 0.012, uBarrido + 0.012, vPos.y);
  vec3 dibujo = mix(uPapel * (0.95 + 0.05 * ndl), uTinta, tinta * 0.82);
  col = mix(dibujo, col, materia);
  alfa = mix(1.0, alfa, materia);
  // El frente del barrido brilla en latón.
  col += uLaton * exp(-pow((vPos.y - uBarrido) / 0.018, 2.0)) * step(-0.05, uBarrido) * step(uBarrido, 2.95) * 1.2;
  o = vec4(col, alfa);
}`;

const VS_SUELO = /* glsl */ `#version 300 es
uniform mat4 uVP;
uniform mat4 uLuzVP;
uniform float uTam;
out vec3 vPos;
out vec4 vLuz;
void main() {
  vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  vec3 p = vec3(q.x * uTam, 0.0, q.y * uTam);
  vPos = p;
  vLuz = uLuzVP * vec4(p, 1.0);
  gl_Position = uVP * vec4(p, 1.0);
}`;

const FS_SUELO = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vPos;
in vec4 vLuz;
out vec4 o;
uniform sampler2DShadow uSombra;
uniform float uTexel;
uniform vec4 uHuellas[12]; // centro xz, radio, altura sobre el suelo
uniform int uNHuellas;
uniform float uPlano;
uniform float uTonoX;
uniform float uTonoActivo;
uniform float uEscaneo;   // x de la línea de verificación
uniform float uEscaneoA;
uniform vec3 uCentro;
uniform vec3 uTinta;
uniform vec3 uLaton;
uniform vec3 uNoche;
${DISCO}

float rejilla(vec2 g) {
  vec2 d = abs(fract(g - 0.5) - 0.5) / max(fwidth(g), vec2(1e-4));
  vec2 l = 1.0 - smoothstep(vec2(0.5), vec2(1.5), d);
  return max(l.x, l.y);
}

void main() {
  vec3 p = vLuz.xyz / vLuz.w * 0.5 + 0.5;
  float s = 1.0;
  if (p.x > 0.0 && p.x < 1.0 && p.y > 0.0 && p.y < 1.0 && p.z < 1.0) {
    s = 0.0;
    for (int i = 0; i < 8; i++) s += texture(uSombra, vec3(p.xy + DISCO[i] * uTexel * 2.4, p.z - 0.002));
    s /= 8.0;
  }
  // Contacto: cada pieza oscurece el suelo bajo ella, menos cuanto más alta está.
  float ao = 0.0;
  for (int i = 0; i < 12; i++) {
    if (i >= uNHuellas) break;
    vec4 h = uHuellas[i];
    float d = length(vPos.xz - h.xy) / max(h.z, 1e-3);
    ao = max(ao, (1.0 - smoothstep(0.25, 1.25 + h.w * 2.5, d)) * exp(-h.w * 2.4) * 0.5);
  }
  float lejos = length(vPos.xz - uCentro.xz);
  float cerca = 1.0 - smoothstep(2.8, 7.0, lejos);
  float oscuro = 1.0 - smoothstep(uTonoX - 0.04, uTonoX + 0.04, vPos.x);
  float aSombra = max((1.0 - s) * 0.42, ao) * cerca * mix(1.0, 1.35, oscuro);
  // Rejilla del plano técnico: cada 25 cm y líneas maestras cada metro.
  float r = max(rejilla(vPos.xz / 0.25) * 0.35, rejilla(vPos.xz));
  float aRejilla = r * uPlano * 0.2 * (1.0 - smoothstep(1.5, 4.5, lejos));
  // Luz cálida bajo la escultura cuando la sala es de noche.
  float aFoco = exp(-lejos * lejos * 0.3) * oscuro * 0.24;
  // Línea de latón que recorre las piezas durante la verificación, y la costura del tono.
  float fw = max(fwidth(vPos.x) * 1.5, 0.006);
  float dx = (vPos.x - uEscaneo) / fw;
  float aLinea = exp(-dx * dx) * uEscaneoA * (1.0 - smoothstep(1.6, 2.6, abs(vPos.z)));
  float dt = (vPos.x - uTonoX) / fw;
  aLinea += exp(-dt * dt) * uTonoActivo * cerca * 0.8;
  float a = clamp(aSombra + aRejilla + aFoco + aLinea, 0.0, 1.0);
  vec3 sombraCol = mix(uTinta, uNoche * 0.25, oscuro);
  vec3 col = (sombraCol * aSombra + uTinta * aRejilla + uLaton * (aFoco + aLinea)) / max(a, 1e-4);
  o = vec4(col, a);
}`;

const FS_FONDO = /* glsl */ `#version 300 es
precision highp float;
out vec4 o;
uniform vec4 uRect;     // px de canvas, origen abajo
uniform vec2 uFoco;     // centro del halo (0..1 del rectángulo)
uniform float uOscuro;  // si no hay frente en pantalla
uniform vec2 uFrenteA;  // el frente del tono proyectado (dos puntos, 0..1 del rectángulo)
uniform vec2 uFrenteB;
uniform float uLado;    // signo del lado oscuro (0: sin frente)
uniform float uTonoActivo;
uniform vec3 uPapel;
uniform vec3 uNoche;
uniform vec3 uLaton;
void main() {
  vec2 uv = (gl_FragCoord.xy - uRect.xy) / uRect.zw;
  vec2 asp = vec2(uRect.z / uRect.w, 1.0);
  float oscuro = uOscuro;
  float costura = 0.0;
  if (uLado != 0.0) {
    vec2 ab = (uFrenteB - uFrenteA) * asp;
    vec2 ap = (uv - uFrenteA) * asp;
    float d = (ab.x * ap.y - ab.y * ap.x) / max(length(ab), 1e-5) * uLado;
    oscuro = smoothstep(-0.0015, 0.0015, d);
    costura = exp(-pow(d / 0.0025, 2.0)) * uTonoActivo;
  }
  vec3 sala = mix(uPapel, uNoche, oscuro);
  float h = length((uv - uFoco) * asp);
  float halo = exp(-h * h * 2.4);
  o = vec4(sala + halo * mix(vec3(0.02), uLaton * 0.08, oscuro) + uLaton * costura * 0.9, 1.0);
}`;

/* ── La escultura ─────────────────────────────────────────────────────────────────── */

type Disposicion = { p: V3; q: Q };
type Pieza = {
  tipo: 0 | 1 | 2;
  mat: 0 | 1 | 2 | 3 | 4;
  medidas: V3;
  bisel: number;
  montada: Disposicion;
  despiece: Disposicion;
  rejilla: Disposicion;
  /** Gira con el brazo de la balanza. */
  balanza?: boolean;
  /** Cuánto se levanta al cambiar de sitio (1 = lo normal). */
  levante?: number;
  /** Escalón (0..1) para que no se muevan todas a la vez. */
  retraso: number;
};

const R = qEuler;
const Q0: Q = [0, 0, 0, 1];
const tumbadoZ = qAxis([1, 0, 0], Math.PI / 2);

/** Punto de apoyo del brazo (arriba del pivote) en la escultura montada. */
const APOYO: V3 = [-0.35, 1.98, 0];

const PIEZAS: Pieza[] = [
  // Plinto de travertino.
  {
    tipo: 0,
    mat: 0,
    medidas: [1.25, 0.14, 0.7],
    bisel: 0.03,
    montada: { p: [0, 0.14, 0], q: Q0 },
    despiece: { p: [0, 0.14, 0], q: R(0, 0.12, 0) },
    rejilla: { p: [0.3, 0.14, -1.55], q: Q0 },
    levante: 3,
    retraso: 0,
  },
  // Columna.
  {
    tipo: 0,
    mat: 0,
    medidas: [0.2, 0.75, 0.2],
    bisel: 0.025,
    montada: { p: [-0.35, 1.03, 0], q: Q0 },
    despiece: { p: [-0.75, 1.25, 0.45], q: R(0.08, 0.35, 0.14) },
    rejilla: { p: [-1.35, 0.2, 0], q: R(0, 0, Math.PI / 2) },
    retraso: 0.15,
  },
  // Pivote de latón (cilindro tumbado).
  {
    tipo: 1,
    mat: 2,
    medidas: [0.1, 0.25, 0.1],
    bisel: 0.02,
    montada: { p: [-0.35, 1.88, 0], q: tumbadoZ },
    despiece: { p: [-0.25, 2.35, 0.75], q: qMul(R(0.3, 0.6, 0), tumbadoZ) },
    rejilla: { p: [0.15, 0.1, 0], q: tumbadoZ },
    retraso: 0.3,
  },
  // Brazo de laca.
  {
    tipo: 0,
    mat: 3,
    medidas: [1.35, 0.04, 0.17],
    bisel: 0.02,
    montada: { p: [-0.35, 2.02, 0], q: Q0 },
    despiece: { p: [-0.2, 2.85, 0.1], q: R(0.06, -0.28, 0.1) },
    rejilla: { p: [0.3, 0.04, 1.42], q: Q0 },
    balanza: true,
    retraso: 0.45,
  },
  // Esfera de latón.
  {
    tipo: 2,
    mat: 2,
    medidas: [0.24, 0.24, 0.24],
    bisel: 0,
    montada: { p: [0.65, 2.3, 0], q: Q0 },
    despiece: { p: [1.65, 3.3, 0.45], q: Q0 },
    rejilla: { p: [0.8, 0.24, 0], q: Q0 },
    balanza: true,
    retraso: 0.6,
  },
  // Contrapeso: tres losas (las «secciones» de una web).
  {
    tipo: 0,
    mat: 4,
    medidas: [0.26, 0.05, 0.16],
    bisel: 0.018,
    montada: { p: [-1.35, 2.11, 0], q: Q0 },
    despiece: { p: [-1.6, 2.85, 0.15], q: R(0.1, 0.3, -0.12) },
    rejilla: { p: [-1.25, 0.05, 0.75], q: R(0, 0.1, 0) },
    balanza: true,
    retraso: 0.55,
  },
  {
    tipo: 0,
    mat: 3,
    medidas: [0.26, 0.05, 0.16],
    bisel: 0.018,
    montada: { p: [-1.35, 2.21, 0], q: Q0 },
    despiece: { p: [-1.85, 3.25, -0.2], q: R(-0.12, -0.25, 0.1) },
    rejilla: { p: [-0.6, 0.05, 0.75], q: R(0, -0.06, 0) },
    balanza: true,
    retraso: 0.65,
  },
  {
    tipo: 0,
    mat: 4,
    medidas: [0.26, 0.05, 0.16],
    bisel: 0.018,
    montada: { p: [-1.35, 2.31, 0], q: Q0 },
    despiece: { p: [-1.5, 3.65, 0.25], q: R(0.14, 0.5, 0.06) },
    rejilla: { p: [0.05, 0.05, 0.75], q: R(0, 0.04, 0) },
    balanza: true,
    retraso: 0.75,
  },
  // Lámina de vidrio esmerilado (la «pantalla»).
  {
    tipo: 0,
    mat: 1,
    medidas: [0.55, 0.8, 0.02],
    bisel: 0.012,
    montada: { p: [0.55, 1.08, -0.42], q: R(0, -0.18, 0) },
    despiece: { p: [1.15, 1.55, -1.05], q: R(0, -0.5, 0.04) },
    rejilla: { p: [2.15, 0.02, 0.1], q: R(-Math.PI / 2, 0, 0) },
    retraso: 0.35,
  },
  // Cubo de laca.
  {
    tipo: 0,
    mat: 3,
    medidas: [0.16, 0.16, 0.16],
    bisel: 0.02,
    montada: { p: [0.78, 0.44, 0.32], q: R(0, 0.5, 0) },
    despiece: { p: [1.55, 0.95, 0.85], q: R(0.45, 0.9, 0.3) },
    rejilla: { p: [0.8, 0.16, 0.8], q: R(0, 0.2, 0) },
    retraso: 0.2,
  },
  // Disco de latón.
  {
    tipo: 1,
    mat: 2,
    medidas: [0.22, 0.02, 0.22],
    bisel: 0.012,
    montada: { p: [-0.95, 0.3, 0.32], q: Q0 },
    despiece: { p: [-1.65, 0.85, 0.95], q: R(0.6, 0, 0.2) },
    rejilla: { p: [1.45, 0.02, 0.8], q: Q0 },
    retraso: 0.1,
  },
];

/** Cámara: un fotograma clave por capítulo (posición, a dónde mira, FOV mínimo y encuadre). */
export const FOTOGRAMAS: Fotograma[] = [
  { t: 0, pos: [-1.9, 2.05, 7.2], mira: [-0.2, 1.3, 0], fov: 28, encuadre: [4.0, 3.4] },
  { t: 0.27, pos: [4.2, 3.0, 6.4], mira: [-0.05, 1.85, 0.1], fov: 30, encuadre: [5.0, 4.9] },
  { t: 0.5, pos: [0.35, 7.4, 5.0], mira: [0.35, 0, 0.05], fov: 32, encuadre: [5.8, 4.0] },
  { t: 0.73, pos: [-4.2, 1.55, 5.1], mira: [-0.15, 1.25, 0], fov: 30, encuadre: [4.2, 3.6] },
  { t: 1, pos: [1.05, 0.9, 7.8], mira: [-0.2, 1.3, 0], fov: 26, encuadre: [3.9, 3.4] },
];

/** Estado de la historia en el progreso p (0..1). Se exporta para las pruebas. */
export function guion(p: number) {
  return {
    // Al terminar el barrido todo es materia (también lo que después sube más alto).
    barrido: p >= 0.14 ? 99 : mix(-0.2, 2.9, smooth(rango(p, 0.04, 0.14))),
    plano: Math.max(
      1 - smooth(rango(p, 0.08, 0.2)),
      0.55 * smooth(rango(p, 0.38, 0.48)) * (1 - smooth(rango(p, 0.58, 0.66))),
    ),
    despiece: rango(p, 0.15, 0.32),
    rejilla: rango(p, 0.36, 0.52),
    montaje: rango(p, 0.6, 0.86),
    escaneo: rango(p, 0.45, 0.58),
    tono: rango(p, 0.6, 0.8),
  };
}

/**
 * Posición (x del mundo) del frente del tono: viene de muy a la izquierda, cruza despacio la escultura
 * (|x| < 2,5 ocupa más de la mitad del tramo) y se va por la derecha.
 */
export function frenteTono(t: number) {
  const u = clamp(t) * 2 - 1;
  return 14 * Math.sign(u) * Math.abs(u) ** 2.2;
}

/** Proyecta un punto del mundo a coordenadas 0..1 del escenario (origen abajo) y devuelve también w. */
function proyectar(m: Float32Array, x: number, y: number, z: number): [number, number, number] {
  const cx = m[0]! * x + m[4]! * y + m[8]! * z + m[12]!;
  const cy = m[1]! * x + m[5]! * y + m[9]! * z + m[13]!;
  const cw = m[3]! * x + m[7]! * y + m[11]! * z + m[15]!;
  return [(cx / cw) * 0.5 + 0.5, (cy / cw) * 0.5 + 0.5, cw];
}

const escalon = (t: number, retraso: number) => smooth(clamp((t - retraso * 0.35) / 0.65));
const mezclar3 = (a: V3, b: V3, t: number): V3 => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

/** Caja que envuelve una pieza girada (semiejes en el mundo). */
function semiejes(pz: Pieza, q: Q): V3 {
  const m = pz.medidas;
  const ex = qRot(q, [m[0], 0, 0]);
  const ey = qRot(q, [0, m[1], 0]);
  const ez = qRot(q, [0, 0, m[2]]);
  return [
    Math.abs(ex[0]) + Math.abs(ey[0]) + Math.abs(ez[0]),
    Math.abs(ex[1]) + Math.abs(ey[1]) + Math.abs(ez[1]),
    Math.abs(ex[2]) + Math.abs(ey[2]) + Math.abs(ez[2]),
  ];
}

function geometriaDe(pz: Pieza): Geometria {
  if (pz.tipo === 2) return esfera(pz.medidas[0], 36, 56);
  if (pz.tipo === 1) return cilindro(pz.medidas[0], pz.medidas[1] * 2, pz.bisel, 64);
  return cajaRedondeada(pz.medidas[0], pz.medidas[1], pz.medidas[2], pz.bisel, 5);
}

export type OpcionesEquilibrio = {
  pista: HTMLElement | null;
  fijo: HTMLElement | null;
  /** La tarjeta de los capítulos: cambia de tono cuando el frente la cruza. */
  tarjeta: HTMLElement | null;
  capitulos: HTMLElement[];
  puntos: HTMLElement[];
};

export function crearEquilibrio(op: OpcionesEquilibrio): Modulo {
  let gl: WebGL2RenderingContext;
  let progPieza: Programa;
  let progSombra: Programa;
  let progSuelo: Programa;
  let progFondo: Programa;
  let mallas: Malla[] = [];
  let sombra: MapaSombra | null = null;
  let progreso = 0;
  let actual = -1;
  let tonoActual = "";
  let tarjetaOscura = false;
  let pAnterior = -1;
  let iniciada = false;

  const proj = m4();
  const view = m4();
  const vp = m4();
  const luzView = m4();
  const luzProj = m4();
  const luzVP = m4();
  const modelos = PIEZAS.map(() => m4());
  const brillo = new Float32Array(PIEZAS.length);
  const huellas = new Float32Array(12 * 4);
  const LUZ = norm([-0.45, 1, 0.55]);
  const CENTRO: V3 = [0.2, 0.9, 0];

  // Cámara suavizada.
  let cPos: V3 = [...FOTOGRAMAS[0]!.pos];
  let cMira: V3 = [...FOTOGRAMAS[0]!.mira];
  let cFov = FOTOGRAMAS[0]!.fov;
  let cEnc: [number, number] = [...FOTOGRAMAS[0]!.encuadre];
  let px = 0;
  let py = 0;
  const balanza = new SegundoOrden([0], 0.55, 0.32, 1);
  let angulo = 0;

  function rect(c: Contexto): Rect | null {
    if (!op.pista || !op.fijo) return null;
    return c.fijo(op.pista, op.fijo);
  }

  /** Coloca cada pieza según la historia; devuelve cuánto está montada (para la balanza). */
  function colocar(c: Contexto) {
    const g = guion(progreso);
    const montada = progreso < 0.34 ? 1 - g.despiece : progreso < 0.58 ? 0 : g.montaje;
    const xEscaneo = mix(-2.4, 3.1, g.escaneo);
    const escaneando = g.escaneo > 0 && g.escaneo < 1;
    let n = 0;
    PIEZAS.forEach((pz, i) => {
      let p: V3;
      let q: Q;
      if (progreso < 0.34) {
        const t = escalon(g.despiece, pz.retraso);
        p = mezclar3(pz.montada.p, pz.despiece.p, t);
        q = qSlerp(pz.montada.q, pz.despiece.q, t);
        // Flota un poco mientras está separada.
        p[1] += Math.sin(c.tiempo * 0.9 + i * 1.7) * 0.025 * t;
      } else if (progreso < 0.58) {
        const t = escalon(g.rejilla, pz.retraso);
        p = mezclar3(pz.despiece.p, pz.rejilla.p, t);
        p[1] +=
          Math.sin(Math.PI * t) * 0.25 * (pz.levante ?? 1) +
          Math.sin(c.tiempo * 0.9 + i * 1.7) * 0.025 * (1 - t);
        q = qSlerp(pz.despiece.q, pz.rejilla.q, t);
      } else {
        const t = escalon(g.montaje, pz.retraso);
        p = mezclar3(pz.rejilla.p, pz.montada.p, t);
        p[1] += Math.sin(Math.PI * t) * 0.55 * (pz.levante ?? 1);
        q = qSlerp(pz.rejilla.q, pz.montada.q, t);
      }
      // El brazo y lo que lleva encima oscilan alrededor del apoyo cuando la escultura está montada.
      if (pz.balanza && montada > 0) {
        const giro = qAxis([0, 0, 1], angulo * montada);
        p = add(APOYO, qRot(giro, sub(p, APOYO)));
        q = qMul(giro, q);
      }
      compose(modelos[i]!, 0, q, p, [1, 1, 1]);
      // Verificación: destello al pasar la línea de latón por encima.
      const dx = (p[0] - xEscaneo) / 0.3;
      brillo[i] = escaneando ? Math.exp(-dx * dx) * 0.9 : 0;
      // Huella para la sombra de contacto.
      if (n < 12) {
        const s = semiejes(pz, q);
        huellas[n * 4] = p[0];
        huellas[n * 4 + 1] = p[2];
        huellas[n * 4 + 2] = Math.max(s[0], s[2]) * 0.95;
        huellas[n * 4 + 3] = Math.max(0, p[1] - s[1]);
        n++;
      }
    });
    return { g, xEscaneo, escaneando, n };
  }

  function actualizarDom(p: number) {
    const cap = capitulo(FOTOGRAMAS, p);
    if (cap !== actual) {
      actual = cap;
      op.capitulos.forEach((el, i) => el.toggleAttribute("data-activo", i === cap));
      op.puntos.forEach((el, i) => el.toggleAttribute("data-activo", i === cap));
    }
    if (op.fijo && Math.abs(p - pAnterior) > 0.002) {
      pAnterior = p;
      op.fijo.style.setProperty("--equilibrio-p", p.toFixed(3));
    }
    const tono = tarjetaOscura ? "oscuro" : "claro";
    if (tono !== tonoActual && op.pista) {
      tonoActual = tono;
      op.pista.dataset.tono = tono;
    }
  }

  return {
    ancla: op.pista,
    orden: 22,
    margen: 40,
    async iniciar(c) {
      gl = c.gl;
      [progPieza, progSombra, progSuelo, progFondo] = await Promise.all([
        compilarAsync(gl, VS_PIEZA, FS_PIEZA),
        compilarAsync(gl, VS_SOMBRA, FS_SOMBRA),
        compilarAsync(gl, VS_SUELO, FS_SUELO),
        compilarAsync(gl, VS_PANTALLA, FS_FONDO),
      ]);
      mallas = PIEZAS.map((pz) => {
        const geo = geometriaDe(pz);
        return malla(
          gl,
          [
            { loc: 0, data: geo.pos, size: 3 },
            { loc: 1, data: geo.nor, size: 3 },
          ],
          geo.idx,
        );
      });
      const movil = Math.min(c.ancho, c.alto) < 600;
      sombra = mapaSombra(gl, movil ? 1024 : 2048);
      // Luz direccional: cámara ortográfica que abarca todas las disposiciones.
      lookAt(luzView, add(CENTRO, scale(LUZ, 9)), CENTRO, [0, 1, 0]);
      ortho(luzProj, -4.4, 4.4, -4.4, 4.4, 1, 20);
      multiply(luzVP, luzProj, luzView);
      op.fijo?.setAttribute("data-gl", "");
    },
    actualizar(c, visible) {
      if (!op.pista) return;
      const pista = c.rect(op.pista);
      progreso = clamp(-pista.y / Math.max(1, pista.h - c.alto));
      actualizarDom(progreso);
      if (!visible) {
        iniciada = false;
        tarjetaOscura = guion(progreso).tono >= 0.5;
        return;
      }
      const r = rect(c);
      if (!r) return;
      // Puntero relativo al escenario (o la inclinación del teléfono).
      const pt = c.puntero;
      const nx = c.inclinacion.activa ? c.inclinacion.x : pt.activo ? ((pt.x - r.x) / r.w) * 2 - 1 : 0;
      const ny = c.inclinacion.activa ? c.inclinacion.y : pt.activo ? ((pt.y - r.y) / r.h) * 2 - 1 : 0;
      px = damp(px, clamp(nx, -1, 1), 3, c.dt);
      py = damp(py, clamp(ny, -1, 1), 3, c.dt);
      // Balanza: respira sola y se inclina hacia donde está el puntero; la velocidad del scroll la empuja.
      const objetivo = Math.sin(c.tiempo * 0.6) * 0.035 + px * 0.09 + clamp(c.velocidad / 9000, -0.05, 0.05);
      angulo = balanza.update(Math.min(c.dt, 1 / 30), [objetivo])[0]!;

      const pose = poseEn(FOTOGRAMAS, progreso);
      if (!iniciada) {
        cPos = [...pose.pos];
        cMira = [...pose.mira];
        cFov = pose.fov;
        cEnc = [...pose.encuadre];
        iniciada = true;
      } else {
        const k = 5.5;
        cPos = [
          damp(cPos[0], pose.pos[0], k, c.dt),
          damp(cPos[1], pose.pos[1], k, c.dt),
          damp(cPos[2], pose.pos[2], k, c.dt),
        ];
        cMira = [
          damp(cMira[0], pose.mira[0], k, c.dt),
          damp(cMira[1], pose.mira[1], k, c.dt),
          damp(cMira[2], pose.mira[2], k, c.dt),
        ];
        cFov = damp(cFov, pose.fov, k, c.dt);
        cEnc = [damp(cEnc[0], pose.encuadre[0], k, c.dt), damp(cEnc[1], pose.encuadre[1], k, c.dt)];
      }
    },
    dibujar(c) {
      const r = rect(c);
      if (!r || !sombra || !mallas.length) return;
      const [x, y, w, h] = c.viewport(r);
      if (w <= 0 || h <= 0) return;
      const col = c.colores;
      const { g, n, xEscaneo, escaneando } = colocar(c);

      // Cámara con paralaje del puntero y el encuadre en la parte libre de la pantalla.
      const aspecto = r.w / Math.max(1, r.h);
      const vertical = aspecto < 0.9;
      const utilX = vertical ? 1 : 0.62;
      const utilY = vertical ? 0.7 : 1;
      const dir = norm(sub(cMira, cPos));
      const derecha = norm(cross(dir, [0, 1, 0]));
      const arriba = cross(derecha, dir);
      const ojo = add(cPos, add(scale(derecha, px * 0.25), scale(arriba, -py * 0.14)));
      const fov = fovQueEncaja((cFov * Math.PI) / 180, cEnc, len(sub(cMira, ojo)), aspecto, utilX, utilY);
      perspectiveOff(proj, fov, aspecto, 0.1, 60, vertical ? 0 : -(1 - utilX), vertical ? -(1 - utilY) : 0);
      lookAt(view, ojo, cMira, [0, 1, 0]);
      multiply(vp, proj, view);

      // 1 · Sombras: profundidad desde la luz.
      gl.bindFramebuffer(gl.FRAMEBUFFER, sombra.fb);
      gl.viewport(0, 0, sombra.tam, sombra.tam);
      gl.disable(gl.SCISSOR_TEST);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.FRONT);
      gl.useProgram(progSombra.id);
      gl.uniformMatrix4fv(progSombra.u.uLuzVP!, false, luzVP);
      PIEZAS.forEach((_, i) => {
        gl.uniformMatrix4fv(progSombra.u.uModelo!, false, modelos[i]!);
        gl.bindVertexArray(mallas[i]!.vao);
        gl.drawElements(gl.TRIANGLES, mallas[i]!.n, gl.UNSIGNED_INT, 0);
      });
      gl.cullFace(gl.BACK);
      gl.bindVertexArray(null);

      // 2 · Sala: fondo con halo, en el rectángulo del escenario.
      usar(gl, c.escena);
      tijera(gl, x, y, w, h);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.useProgram(progFondo.id);
      gl.uniform4f(progFondo.u.uRect!, x, y, w, h);
      gl.uniform2f(progFondo.u.uFoco!, vertical ? 0.5 : 0.69, vertical ? 0.7 : 0.48);
      // El frente del tono en pantalla: dos puntos del plano x = frente, a la altura de la escultura.
      const fx = frenteTono(g.tono);
      const A = proyectar(vp, fx, 0, 0);
      const B = proyectar(vp, fx, 2.6, 0);
      const P = proyectar(vp, fx - 1, 1.2, 0);
      // Fuera del tramo no hay frente: todo papel antes, todo noche después.
      const valido =
        g.tono > 0 &&
        g.tono < 1 &&
        A[2] > 0.05 &&
        B[2] > 0.05 &&
        P[2] > 0.05 &&
        Math.hypot(B[0] - A[0], B[1] - A[1]) > 1e-4;
      const lado = (q: [number, number, number]) =>
        (B[0] - A[0]) * aspecto * (q[1] - A[1]) - (B[1] - A[1]) * (q[0] - A[0]) * aspecto || 0;
      const signo = valido ? Math.sign(lado(P)) : 0;
      if (signo !== 0 && op.tarjeta && op.pista && op.fijo) {
        const t = c.fijo(op.pista, op.fijo, op.tarjeta);
        const centro: [number, number, number] = [
          (t.x + t.w / 2 - r.x) / r.w,
          1 - (t.y + t.h / 2 - r.y) / r.h,
          1,
        ];
        tarjetaOscura = lado(centro) * signo > 0;
      } else tarjetaOscura = g.tono >= 0.5;
      gl.uniform1f(progFondo.u.uOscuro!, g.tono >= 0.5 ? 1 : 0);
      gl.uniform2f(progFondo.u.uFrenteA!, A[0], A[1]);
      gl.uniform2f(progFondo.u.uFrenteB!, B[0], B[1]);
      gl.uniform1f(progFondo.u.uLado!, signo);
      gl.uniform1f(progFondo.u.uTonoActivo!, g.tono > 0 && g.tono < 1 ? 1 : 0);
      gl.uniform3fv(progFondo.u.uPapel!, col.papel!);
      gl.uniform3fv(progFondo.u.uNoche!, col.noche!);
      gl.uniform3fv(progFondo.u.uLaton!, col.laton!);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.viewport(x, y, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sombra.tex);

      // 3 · Suelo: sombras, contacto, rejilla del plano y luz cálida de noche.
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.useProgram(progSuelo.id);
      gl.uniformMatrix4fv(progSuelo.u.uVP!, false, vp);
      gl.uniformMatrix4fv(progSuelo.u.uLuzVP!, false, luzVP);
      gl.uniform1f(progSuelo.u.uTam!, 9);
      gl.uniform1i(progSuelo.u.uSombra!, 0);
      gl.uniform1f(progSuelo.u.uTexel!, 1 / sombra.tam);
      gl.uniform4fv(progSuelo.u.uHuellas!, huellas);
      gl.uniform1i(progSuelo.u.uNHuellas!, n);
      gl.uniform1f(progSuelo.u.uPlano!, g.plano);
      gl.uniform1f(progSuelo.u.uTonoX!, fx);
      gl.uniform1f(progSuelo.u.uTonoActivo!, g.tono > 0 && g.tono < 1 ? 1 : 0);
      gl.uniform1f(progSuelo.u.uEscaneo!, xEscaneo);
      gl.uniform1f(progSuelo.u.uEscaneoA!, escaneando ? Math.sin(Math.PI * g.escaneo) : 0);
      gl.uniform3fv(progSuelo.u.uCentro!, CENTRO);
      gl.uniform3fv(progSuelo.u.uTinta!, col.tinta!);
      gl.uniform3fv(progSuelo.u.uLaton!, col.laton!);
      gl.uniform3fv(progSuelo.u.uNoche!, col.noche!);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.depthMask(true);
      gl.disable(gl.BLEND);

      // 4 · Piezas: primero las opacas, luego el vidrio (mezclado y sin escribir profundidad).
      gl.enable(gl.CULL_FACE);
      gl.useProgram(progPieza.id);
      const u = progPieza.u;
      gl.uniformMatrix4fv(u.uVP!, false, vp);
      gl.uniformMatrix4fv(u.uLuzVP!, false, luzVP);
      gl.uniform3fv(u.uCam!, ojo);
      gl.uniform3fv(u.uLuz!, LUZ);
      gl.uniform1i(u.uSombra!, 0);
      gl.uniform1f(u.uTexel!, 1 / sombra.tam);
      gl.uniform1f(u.uBarrido!, g.barrido);
      gl.uniform1f(u.uTonoX!, fx);
      gl.uniform1f(u.uTonoActivo!, g.tono > 0 && g.tono < 1 ? 1 : 0);
      gl.uniform3fv(u.uPapel!, col.papel!);
      gl.uniform3fv(u.uNoche!, col.noche!);
      gl.uniform3fv(u.uTinta!, col.tinta!);
      gl.uniform3fv(u.uTravertino!, col.travertino!);
      gl.uniform3fv(u.uVidrio!, col.vidrio!);
      gl.uniform3fv(u.uLaton!, col.laton!);
      gl.uniform3fv(u.uLaca!, col.laca!);
      gl.uniform3fv(u.uMarfil!, col.marfil!);
      const pintar = (i: number) => {
        const pz = PIEZAS[i]!;
        gl.uniformMatrix4fv(u.uModelo!, false, modelos[i]!);
        gl.uniform1i(u.uTipo!, pz.tipo);
        gl.uniform3fv(u.uMedidas!, pz.medidas);
        gl.uniform1f(u.uBisel!, pz.bisel);
        gl.uniform1i(u.uMat!, pz.mat);
        gl.uniform1f(u.uBrillo!, brillo[i]!);
        gl.bindVertexArray(mallas[i]!.vao);
        gl.drawElements(gl.TRIANGLES, mallas[i]!.n, gl.UNSIGNED_INT, 0);
      };
      PIEZAS.forEach((pz, i) => {
        if (pz.mat !== 1) pintar(i);
      });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      PIEZAS.forEach((pz, i) => {
        if (pz.mat === 1) pintar(i);
      });
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0, 0, c.escena.w, c.escena.h);
    },
    liberar(g) {
      op.fijo?.removeAttribute("data-gl");
      if (op.pista) op.pista.dataset.tono = "claro";
      mallas.forEach((m) => liberarMalla(g, m));
      liberarSombra(g, sombra);
      for (const p of [progPieza, progSombra, progSuelo, progFondo]) if (p) g.deleteProgram(p.id);
    },
  };
}
