/**
 * Lámina: un plano con imagen o vídeo que ocupa el sitio de un elemento del DOM y que puede curvarse,
 * girar, ondularse con la velocidad del scroll y cambiar de fuente con una transición líquida. Lo usan la
 * bobina (acto 2), las tarjetas destacadas y el marco (actos 3 y 4). Se dibuja con la cámara de píxeles
 * del motor, así que en reposo coincide al píxel con el elemento del DOM.
 *
 * Profundidad (CASE-005 §6, con mapas propios): si la lámina tiene mapa de profundidad, la imagen se
 * desplaza más en lo cercano que en lo lejano (parallax de oclusión en pocos pasos), lo que da volumen
 * a una foto plana sin 3D real.
 */
import { compilarAsync, liberarMalla, malla, type Malla, type Programa } from "./gl";
import type { Contexto, Rect } from "./motor";

const VS = /* glsl */ `#version 300 es
layout(location=0) in vec2 aUv;
uniform mat4 uProj;
uniform float uDist;
uniform vec2 uVista;
uniform vec4 uRect;      // x, y, w, h en px CSS (y hacia abajo)
uniform float uCurva;    // px que se adelantan los bordes (pantalla de cine cóncava)
uniform float uOnda;     // px de abombado vertical (velocidad del scroll)
uniform vec2 uGiro;      // giro alrededor de X e Y (radianes)
uniform float uAlza;     // desplazamiento en z (px) de toda la lámina
out vec2 vUv;
out float vZ;
void main() {
  vUv = aUv;
  vec2 l = (aUv - 0.5) * uRect.zw;
  float bx = aUv.x * 2.0 - 1.0;
  float z = uCurva * bx * bx + uOnda * sin(aUv.y * 3.14159265) + uAlza;
  vec3 p = vec3(l, z);
  float cx = cos(uGiro.x), sx = sin(uGiro.x);
  p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);
  float cy = cos(uGiro.y), sy = sin(uGiro.y);
  p = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
  vec2 c = uRect.xy + uRect.zw * 0.5;
  vec3 w = vec3(c.x - uVista.x * 0.5 + p.x, uVista.y * 0.5 - c.y + p.y, p.z);
  vZ = p.z;
  gl_Position = uProj * vec4(w.xy, w.z - uDist, 1.0);
}`;

const FS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
in float vZ;
out vec4 o;
uniform sampler2D uA;
uniform sampler2D uB;
uniform sampler2D uProfA;
uniform float uAspA;      // ancho / alto de la textura A
uniform float uAspB;
uniform vec4 uRect;
uniform float uMezcla;    // 0 = A, 1 = B
uniform float uRadio;     // px CSS
uniform float uZoom;
uniform float uConProf;
uniform vec2 uParallax;   // desplazamiento máximo (en uv) de lo más cercano
uniform vec2 uLuz;        // brillo que sigue al cursor (uv), fuera si < -1
uniform float uBrillo;
uniform float uOpacidad;
uniform float uTiempo;
uniform float uAberracion;
uniform float uVelo;      // oscurece la imagen para que el texto blanco de encima se lea

float esquina(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
vec2 cubrir(vec2 uv, float aspTex, float aspRect, float zoom) {
  vec2 s = aspRect > aspTex ? vec2(1.0, aspTex / aspRect) : vec2(aspRect / aspTex, 1.0);
  return (uv - 0.5) * s / zoom + 0.5;
}
vec3 muestra(sampler2D t, vec2 uv) {
  if (uAberracion <= 0.0) return texture(t, uv).rgb;
  vec2 d = (uv - 0.5) * uAberracion;
  return vec3(texture(t, uv + d).r, texture(t, uv).g, texture(t, uv - d).b);
}

void main() {
  vec2 tam = uRect.zw;
  float d = esquina((vUv - 0.5) * tam, tam * 0.5, uRadio);
  float a = 1.0 - smoothstep(-0.75, 0.75, d);
  if (a <= 0.0) discard;
  float aspR = tam.x / max(tam.y, 1.0);

  vec2 uvA = cubrir(vUv, uAspA, aspR, uZoom);
  if (uConProf > 0.5) {
    // Parallax de oclusión en 6 pasos: busca la capa del mapa que corta el rayo desplazado.
    vec2 paso = uParallax / 6.0;
    vec2 uv = uvA + uParallax * 0.5;
    float capa = 1.0;
    float prof = texture(uProfA, uv).r;
    for (int i = 0; i < 6; i++) {
      if (prof >= capa) break;
      uv -= paso;
      capa -= 1.0 / 6.0;
      prof = texture(uProfA, uv).r;
    }
    uvA = uv;
  }
  vec3 col = muestra(uA, uvA);

  if (uMezcla > 0.0) {
    // Transición líquida: un frente de ruido barre la lámina y arrastra las dos imágenes.
    float n = ruido(vUv * vec2(3.0, 2.2) + uTiempo * 0.15) * 0.6 + ruido(vUv * 9.0) * 0.25;
    float frente = uMezcla * 1.5 - 0.25;
    float m = smoothstep(frente - 0.18, frente + 0.02, n + vUv.x * 0.35);
    m = 1.0 - m;
    vec2 empuje = vec2(0.06, 0.02) * m * (1.0 - m) * 4.0;
    vec3 b = muestra(uB, cubrir(vUv - empuje, uAspB, aspR, uZoom * (1.0 + 0.08 * (1.0 - m))));
    vec3 aCol = muestra(uA, uvA + empuje);
    col = mix(aCol, b, m);
    col += vec3(1.0, 0.86, 0.6) * smoothstep(0.35, 0.5, m * (1.0 - m)) * 0.18;
  }

  // Brillo que sigue al cursor y viñeta interior suave.
  if (uLuz.x > -1.0) {
    float g = 1.0 - smoothstep(0.0, 0.55, length((vUv - uLuz) * vec2(aspR, 1.0) * 0.8));
    col += vec3(1.0, 0.95, 0.88) * g * g * uBrillo;
  }
  col *= 1.0 - 0.18 * pow(length(vUv - 0.5) * 1.25, 3.0);
  if (uVelo > 0.0) {
    float centro = 1.0 - smoothstep(0.0, 0.75, length((vUv - 0.5) * vec2(1.0, 1.4)));
    col = mix(col, col * 0.32, uVelo * (0.6 + 0.4 * centro));
  }
  // Lo que se adelanta hacia la cámara se aclara un poco (luz de sala).
  col *= 1.0 + clamp(vZ / 900.0, -0.15, 0.12);
  o = vec4(col, a * uOpacidad);
}`;

export type Fuente = { tex: WebGLTexture; w: number; h: number };

export type ParametrosLamina = {
  rect: Rect;
  a: Fuente;
  b?: Fuente | null;
  mezcla?: number;
  prof?: WebGLTexture | null;
  parallax?: [number, number];
  radio?: number;
  zoom?: number;
  curva?: number;
  onda?: number;
  giro?: [number, number];
  alza?: number;
  luz?: [number, number] | null;
  brillo?: number;
  opacidad?: number;
  aberracion?: number;
  velo?: number;
};

export async function crearLamina(gl: WebGL2RenderingContext) {
  const prog: Programa = await compilarAsync(gl, VS, FS);
  // Rejilla fina para que la curva y la onda sean suaves.
  const NX = 48;
  const NY = 24;
  const uv = new Float32Array((NX + 1) * (NY + 1) * 2);
  for (let j = 0; j <= NY; j++)
    for (let i = 0; i <= NX; i++) {
      const k = (j * (NX + 1) + i) * 2;
      uv[k] = i / NX;
      uv[k + 1] = j / NY;
    }
  const idx = new Uint16Array(NX * NY * 6);
  let n = 0;
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i;
      const b = a + 1;
      const c = a + NX + 1;
      const d = c + 1;
      idx.set([a, b, d, a, d, c], n);
      n += 6;
    }
  const m: Malla = malla(gl, [{ loc: 0, data: uv, size: 2 }], idx);

  return {
    dibujar(c: Contexto, p: ParametrosLamina) {
      const r = p.rect;
      if (r.w <= 1 || r.h <= 1 || (p.opacidad ?? 1) <= 0.001) return;
      gl.useProgram(prog.id);
      const u = prog.u;
      gl.uniformMatrix4fv(u.uProj!, false, c.camara.proj);
      gl.uniform1f(u.uDist!, c.camara.dist);
      gl.uniform2f(u.uVista!, c.ancho, c.alto);
      gl.uniform4f(u.uRect!, r.x, r.y, r.w, r.h);
      gl.uniform1f(u.uCurva!, p.curva ?? 0);
      gl.uniform1f(u.uOnda!, p.onda ?? 0);
      gl.uniform2f(u.uGiro!, p.giro?.[0] ?? 0, p.giro?.[1] ?? 0);
      gl.uniform1f(u.uAlza!, p.alza ?? 0);
      gl.uniform1f(u.uAspA!, p.a.w / Math.max(1, p.a.h));
      const b = p.b ?? p.a;
      gl.uniform1f(u.uAspB!, b.w / Math.max(1, b.h));
      gl.uniform1f(u.uMezcla!, p.b ? (p.mezcla ?? 0) : 0);
      gl.uniform1f(u.uRadio!, p.radio ?? 0);
      gl.uniform1f(u.uZoom!, p.zoom ?? 1);
      gl.uniform1f(u.uConProf!, p.prof ? 1 : 0);
      gl.uniform2f(u.uParallax!, p.parallax?.[0] ?? 0, p.parallax?.[1] ?? 0);
      gl.uniform2f(u.uLuz!, p.luz?.[0] ?? -2, p.luz?.[1] ?? -2);
      gl.uniform1f(u.uBrillo!, p.brillo ?? 0);
      gl.uniform1f(u.uOpacidad!, p.opacidad ?? 1);
      gl.uniform1f(u.uTiempo!, c.tiempo);
      gl.uniform1f(u.uAberracion!, p.aberracion ?? 0);
      gl.uniform1f(u.uVelo!, p.velo ?? 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, p.a.tex);
      gl.uniform1i(u.uA!, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, b.tex);
      gl.uniform1i(u.uB!, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, p.prof ?? p.a.tex);
      gl.uniform1i(u.uProfA!, 2);
      gl.activeTexture(gl.TEXTURE0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
    liberar() {
      liberarMalla(gl, m);
      gl.deleteProgram(prog.id);
    },
  };
}

export type Lamina = Awaited<ReturnType<typeof crearLamina>>;
