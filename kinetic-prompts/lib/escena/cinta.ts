/**
 * Cinta de latón (CASE-005 §5, con nuestro material): una cinta que se retuerce a lo largo de una curva
 * y se va dibujando a medida que la sección entra en pantalla. La cara es de latón y el revés de marfil (claro, para que el texto de encima se siga leyendo);
 * se mece despacio y se abomba con la velocidad del scroll. Vive detrás del texto (el canvas está debajo
 * del DOM), así que no tapa nada. Se calcula en la CPU (unos cientos de vértices) solo cuando se ve.
 */
import { compilarAsync, type Programa } from "./gl";
import { clamp, cross, damp, norm, smooth, sub, type V3 } from "./mates";
import type { Modulo } from "./motor";

const VS = /* glsl */ `#version 300 es
layout(location=0) in vec3 aPos;   // px del mundo: x a la derecha, y arriba, z hacia la cámara
layout(location=1) in vec3 aNor;
layout(location=2) in float aS;
uniform mat4 uProj;
uniform float uDist;
out vec3 vPos;
out vec3 vNor;
out float vS;
void main() {
  vPos = aPos;
  vNor = aNor;
  vS = aS;
  gl_Position = uProj * vec4(aPos.xy, aPos.z - uDist, 1.0);
}`;

const FS = /* glsl */ `#version 300 es
precision highp float;
in vec3 vPos;
in vec3 vNor;
in float vS;
out vec4 o;
uniform float uDist;
uniform float uHasta;
uniform vec3 uLaton;
uniform vec3 uMarfil;
void main() {
  if (vS > uHasta) discard;
  vec3 n = normalize(vNor);
  bool cara = gl_FrontFacing;
  if (!cara) n = -n;
  vec3 v = normalize(vec3(0.0, 0.0, uDist) - vPos);
  vec3 l = normalize(vec3(-0.45, 0.75, 0.55));
  vec3 l2 = normalize(vec3(0.8, -0.1, 0.4));
  float dif = max(dot(n, l), 0.0) * 0.75 + 0.25;
  float spec = pow(max(dot(n, normalize(l + v)), 0.0), 70.0);
  float spec2 = pow(max(dot(n, normalize(l2 + v)), 0.0), 24.0);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  // Vetas finas a lo largo de la cinta: el latón cepillado.
  float vetas = 0.92 + 0.08 * sin(vS * 2200.0);
  vec3 base = cara ? uLaton : uMarfil;
  vec3 col = cara
    ? base * dif * 0.9 * vetas + vec3(1.0, 0.95, 0.84) * spec * 1.2 + base * spec2 * 0.5 + base * fres * 0.35
    : base * (dif * 0.55 + 0.38) + vec3(1.0, 0.98, 0.94) * spec * 0.5 - vec3(0.06) * fres;
  // La punta que se está dibujando brilla un instante.
  float punta = 1.0 - smoothstep(0.0, 0.025, uHasta - vS);
  col += uLaton * punta * 0.6 * step(uHasta, 0.999);
  o = vec4(col, 1.0);
}`;

const N = 420;

/** Catmull-Rom uniforme por una lista de puntos. */
function curva(p: V3[], s: number): V3 {
  const n = p.length - 1;
  const f = clamp(s) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const t = f - i;
  const p0 = p[Math.max(0, i - 1)]!;
  const p1 = p[i]!;
  const p2 = p[i + 1]!;
  const p3 = p[Math.min(n, i + 2)]!;
  const t2 = t * t;
  const t3 = t2 * t;
  const k = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return [k(p0[0], p1[0], p2[0], p3[0]), k(p0[1], p1[1], p2[1], p3[1]), k(p0[2], p1[2], p2[2], p3[2])];
}

export function crearCinta(
  ancla: Element | null,
  puntos: V3[],
  opciones: { giros?: number; fase?: number } = {},
): Modulo {
  let gl: WebGL2RenderingContext;
  let prog: Programa;
  let vao: WebGLVertexArrayObject | null = null;
  let bPos: WebGLBuffer | null = null;
  let bNor: WebGLBuffer | null = null;
  let bS: WebGLBuffer | null = null;
  let bIdx: WebGLBuffer | null = null;
  const pos = new Float32Array((N + 1) * 2 * 3);
  const nor = new Float32Array((N + 1) * 2 * 3);
  const ss = new Float32Array((N + 1) * 2);
  let hasta = 0;
  let onda = 0;
  const giros = opciones.giros ?? 2.5;
  const fase = opciones.fase ?? 0;

  function calcular(
    r: { x: number; y: number; w: number; h: number },
    ancho: number,
    alto: number,
    t: number,
  ) {
    const mundo = (q: V3): V3 => [
      r.x + q[0] * r.w - ancho / 2,
      alto / 2 - (r.y + q[1] * r.h),
      q[2] * r.h * 0.5,
    ];
    const semi = Math.max(10, r.h * 0.026);
    let prev: V3 | null = null;
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      const q = curva(puntos, s);
      q[1] += Math.sin(s * 9 + t * 0.6 + fase) * 0.014 + onda * Math.sin(s * Math.PI) * 0.0006;
      q[2] += Math.cos(s * 7 + t * 0.45 + fase) * 0.07;
      const P = mundo(q);
      const q2 = curva(puntos, Math.min(1, s + 1 / N));
      q2[1] +=
        Math.sin((s + 1 / N) * 9 + t * 0.6 + fase) * 0.014 + onda * Math.sin((s + 1 / N) * Math.PI) * 0.0006;
      q2[2] += Math.cos((s + 1 / N) * 7 + t * 0.45 + fase) * 0.07;
      let T: V3 = i < N ? sub(mundo(q2), P) : prev ? sub(P, prev) : [1, 0, 0];
      T = norm(T);
      prev = P;
      // Marco a lo largo de la cinta y giro progresivo alrededor de la tangente.
      const B0 = norm(cross(T, [0, 0, 1]));
      const N0 = cross(B0, T);
      const th = s * Math.PI * giros + t * 0.25 + fase;
      const D: V3 = [
        Math.cos(th) * B0[0] + Math.sin(th) * N0[0],
        Math.cos(th) * B0[1] + Math.sin(th) * N0[1],
        Math.cos(th) * B0[2] + Math.sin(th) * N0[2],
      ];
      const Nr = cross(T, D);
      const w = semi * smooth(s / 0.06) * smooth((1 - s) / 0.06);
      for (let lado = 0; lado < 2; lado++) {
        const sg = lado === 0 ? -1 : 1;
        const k = (i * 2 + lado) * 3;
        pos[k] = P[0] + D[0] * w * sg;
        pos[k + 1] = P[1] + D[1] * w * sg;
        pos[k + 2] = P[2] + D[2] * w * sg;
        nor[k] = Nr[0];
        nor[k + 1] = Nr[1];
        nor[k + 2] = Nr[2];
        ss[i * 2 + lado] = s;
      }
    }
  }

  return {
    ancla,
    orden: 5,
    margen: 120,
    async iniciar(c) {
      gl = c.gl;
      prog = await compilarAsync(gl, VS, FS);
      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const buf = (loc: number, data: Float32Array, size: number) => {
        const b = gl.createBuffer()!;
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
        return b;
      };
      bPos = buf(0, pos, 3);
      bNor = buf(1, nor, 3);
      bS = buf(2, ss, 1);
      const idx = new Uint16Array(N * 6);
      for (let i = 0; i < N; i++) {
        const a = i * 2;
        idx.set([a, a + 1, a + 3, a, a + 3, a + 2], i * 6);
      }
      bIdx = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
    },
    actualizar(c, visible) {
      if (!visible || !ancla) return;
      const r = c.rect(ancla);
      hasta = clamp((c.alto - r.y) / (c.alto * 1.05));
      onda = damp(onda, clamp(-c.velocidad * 0.05, -60, 60), 5, c.dt);
    },
    dibujar(c) {
      if (!ancla || !vao || hasta <= 0.001) return;
      const r = c.rect(ancla);
      calcular(r, c.ancho, c.alto, c.tiempo);
      gl.bindBuffer(gl.ARRAY_BUFFER, bPos);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
      gl.bindBuffer(gl.ARRAY_BUFFER, bNor);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, nor);
      gl.bindBuffer(gl.ARRAY_BUFFER, bS);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, ss);
      gl.useProgram(prog.id);
      gl.uniformMatrix4fv(prog.u.uProj!, false, c.camara.proj);
      gl.uniform1f(prog.u.uDist!, c.camara.dist);
      gl.uniform1f(prog.u.uHasta!, smooth(hasta));
      gl.uniform3fv(prog.u.uLaton!, c.colores.laton!);
      gl.uniform3fv(prog.u.uMarfil!, c.colores.marfil!);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, N * 6, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
    },
    liberar(gl) {
      for (const b of [bPos, bNor, bS, bIdx]) if (b) gl.deleteBuffer(b);
      if (vao) gl.deleteVertexArray(vao);
      gl.deleteProgram(prog.id);
    },
  };
}
