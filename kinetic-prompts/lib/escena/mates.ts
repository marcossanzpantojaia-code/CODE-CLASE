/**
 * Matemáticas mínimas de la escena: vectores, cuaterniones y matrices 4×4 en columnas (como WebGL),
 * más el seguimiento de segundo orden (f, ζ, r) que da «personalidad» al movimiento.
 * Escrito desde cero; sin dependencias.
 */

export type V3 = [number, number, number];
export type Q = [number, number, number, number]; // x, y, z, w

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
/** Suavizado exponencial independiente de los fotogramas. */
export const damp = (a: number, b: number, lambda: number, dt: number) =>
  mix(a, b, 1 - Math.exp(-lambda * dt));
export const rango = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

export const v3 = (x = 0, y = 0, z = 0): V3 => [x, y, z];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/* ── Cuaterniones ───────────────────────────────────────────────────────────────── */

export const qIdent = (): Q => [0, 0, 0, 1];
export function qAxis(axis: V3, angle: number): Q {
  const [x, y, z] = norm(axis);
  const s = Math.sin(angle / 2);
  return [x * s, y * s, z * s, Math.cos(angle / 2)];
}
export function qMul(a: Q, b: Q): Q {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}
export function qNorm(q: Q): Q {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
}
/** Gira un vector con un cuaternión unitario. */
export function qRot(q: Q, v: V3): V3 {
  const u: V3 = [q[0], q[1], q[2]];
  const t = scale(cross(u, v), 2);
  return add(add(v, scale(t, q[3])), cross(u, t));
}
/** Integra la velocidad angular ω (rad/s, en el mundo) durante dt. */
export function qIntegrate(q: Q, w: V3, dt: number): Q {
  const dq = qMul([w[0], w[1], w[2], 0], q);
  return qNorm([
    q[0] + 0.5 * dt * dq[0],
    q[1] + 0.5 * dt * dq[1],
    q[2] + 0.5 * dt * dq[2],
    q[3] + 0.5 * dt * dq[3],
  ]);
}
/** Interpolación esférica entre dos orientaciones (por el camino corto). */
export function qSlerp(a: Q, b: Q, t: number): Q {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  let bb: Q = b;
  if (d < 0) {
    d = -d;
    bb = [-b[0], -b[1], -b[2], -b[3]];
  }
  if (d > 0.9995) {
    return qNorm([
      a[0] + (bb[0] - a[0]) * t,
      a[1] + (bb[1] - a[1]) * t,
      a[2] + (bb[2] - a[2]) * t,
      a[3] + (bb[3] - a[3]) * t,
    ]);
  }
  const th = Math.acos(d);
  const s = Math.sin(th);
  const wa = Math.sin((1 - t) * th) / s;
  const wb = Math.sin(t * th) / s;
  return [a[0] * wa + bb[0] * wb, a[1] * wa + bb[1] * wb, a[2] * wa + bb[2] * wb, a[3] * wa + bb[3] * wb];
}
/** Orientación a partir de giros en X, Y y Z (en ese orden), en radianes. */
export function qEuler(x: number, y: number, z: number): Q {
  return qMul(qMul(qAxis([0, 0, 1], z), qAxis([0, 1, 0], y)), qAxis([1, 0, 0], x));
}
export function qRandom(rand: () => number): Q {
  const u1 = rand();
  const u2 = rand() * Math.PI * 2;
  const u3 = rand() * Math.PI * 2;
  const a = Math.sqrt(1 - u1);
  const b = Math.sqrt(u1);
  return [a * Math.sin(u2), a * Math.cos(u2), b * Math.sin(u3), b * Math.cos(u3)];
}

/* ── Matrices 4×4 (en columnas) ─────────────────────────────────────────────────── */

export type M4 = Float32Array;
export const m4 = () => {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
};

export function perspective(out: M4, fovY: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fovY / 2);
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}

/** Proyección ortográfica (para el mapa de sombras de una luz direccional). */
export function ortho(out: M4, l: number, r: number, b: number, t: number, near: number, far: number) {
  out.fill(0);
  out[0] = 2 / (r - l);
  out[5] = 2 / (t - b);
  out[10] = -2 / (far - near);
  out[12] = -(r + l) / (r - l);
  out[13] = -(t + b) / (t - b);
  out[14] = -(far + near) / (far - near);
  out[15] = 1;
  return out;
}

/**
 * Perspectiva con el centro óptico desplazado (ox, oy en unidades de pantalla −1..1): sirve para
 * encuadrar sin girar la cámara, como un objetivo descentrable.
 */
export function perspectiveOff(
  out: M4,
  fovY: number,
  aspect: number,
  near: number,
  far: number,
  ox: number,
  oy: number,
) {
  perspective(out, fovY, aspect, near, far);
  out[8] = ox;
  out[9] = oy;
  return out;
}

export function lookAt(out: M4, eye: V3, target: V3, up: V3 = [0, 1, 0]) {
  const z = norm(sub(eye, target));
  const x = norm(cross(up, z));
  const y = cross(z, x);
  out[0] = x[0];
  out[1] = y[0];
  out[2] = z[0];
  out[3] = 0;
  out[4] = x[1];
  out[5] = y[1];
  out[6] = z[1];
  out[7] = 0;
  out[8] = x[2];
  out[9] = y[2];
  out[10] = z[2];
  out[11] = 0;
  out[12] = -dot(x, eye);
  out[13] = -dot(y, eye);
  out[14] = -dot(z, eye);
  out[15] = 1;
  return out;
}

export function multiply(out: M4, a: M4, b: M4) {
  const r = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let rI = 0; rI < 4; rI++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + rI]! * b[c * 4 + k]!;
      r[c * 4 + rI] = s;
    }
  out.set(r);
  return out;
}

/** Matriz de modelo a partir de rotación (cuaternión), traslación y escala por eje. */
export function compose(out: M4 | Float32Array, offset: number, q: Q, t: V3, s: V3) {
  const [x, y, z, w] = q;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;
  const o = offset;
  out[o + 0] = (1 - (yy + zz)) * s[0];
  out[o + 1] = (xy + wz) * s[0];
  out[o + 2] = (xz - wy) * s[0];
  out[o + 3] = 0;
  out[o + 4] = (xy - wz) * s[1];
  out[o + 5] = (1 - (xx + zz)) * s[1];
  out[o + 6] = (yz + wx) * s[1];
  out[o + 7] = 0;
  out[o + 8] = (xz + wy) * s[2];
  out[o + 9] = (yz - wx) * s[2];
  out[o + 10] = (1 - (xx + yy)) * s[2];
  out[o + 11] = 0;
  out[o + 12] = t[0];
  out[o + 13] = t[1];
  out[o + 14] = t[2];
  out[o + 15] = 1;
  return out;
}

/* ── Segundo orden ──────────────────────────────────────────────────────────────── */

/**
 * Sistema de segundo orden  y + k1·y' + k2·y'' = x + k3·x'  (CASE-005: f = frecuencia, ζ = amortiguación,
 * r = respuesta inicial; r > 1 se adelanta, r < 0 anticipa). Integración semiimplícita de Euler con k2
 * acotado para que sea estable con cualquier dt. Funciona sobre vectores de cualquier longitud.
 */
export class SegundoOrden {
  private k1: number;
  private k2: number;
  private k3: number;
  private xp: number[];
  y: number[];
  private yd: number[];

  constructor(x0: number[], f = 1, z = 0.6, r = 2) {
    this.k1 = z / (Math.PI * f);
    this.k2 = 1 / (2 * Math.PI * f * (2 * Math.PI * f));
    this.k3 = (r * z) / (2 * Math.PI * f);
    this.xp = [...x0];
    this.y = [...x0];
    this.yd = x0.map(() => 0);
  }

  update(dt: number, x: number[]) {
    if (dt <= 0) return this.y;
    const k2 = Math.max(this.k2, (dt * dt) / 2 + (dt * this.k1) / 2, dt * this.k1);
    for (let i = 0; i < x.length; i++) {
      const xd = (x[i]! - this.xp[i]!) / dt;
      this.xp[i] = x[i]!;
      this.y[i] = this.y[i]! + dt * this.yd[i]!;
      this.yd[i] = this.yd[i]! + (dt * (x[i]! + this.k3 * xd - this.y[i]! - this.k1 * this.yd[i]!)) / k2;
    }
    return this.y;
  }

  reset(x: number[]) {
    this.xp = [...x];
    this.y = [...x];
    this.yd = x.map(() => 0);
  }
}

/** Generador pseudoaleatorio con semilla (mulberry32): la escena es la misma en cada visita. */
export function semilla(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
