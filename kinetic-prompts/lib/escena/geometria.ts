/**
 * Geometría procedural de la escena: la marca K en 3D (barras de caja redondeada con normales exactas),
 * su nube de esferas para los choques y un plano subdividido.
 */

export type Geometria = { pos: Float32Array; nor: Float32Array; idx: Uint32Array };
export type Esfera = { c: [number, number, number]; r: number };

/** Muestras a lo largo de un eje: más densas en las curvas de los extremos. */
function muestras(h: number, r: number, curva: number) {
  const inner = Math.max(0, h - r);
  const out: number[] = [];
  for (let i = 0; i <= curva; i++) out.push(-h + (r * i) / curva);
  if (inner > 0) {
    const tramos = Math.max(1, Math.round(inner / (r * 1.5)));
    for (let i = 1; i < tramos * 2; i++) out.push(-inner + (2 * inner * i) / (tramos * 2));
  }
  for (let i = 0; i <= curva; i++) out.push(inner + (r * i) / curva);
  return out.filter((v, i, a) => i === 0 || Math.abs(v - a[i - 1]!) > 1e-6);
}

/**
 * Caja redondeada de semiejes (hx, hy, hz) y radio r, centrada en el origen. Cada punto de una cara del
 * cubo se lleva a la superficie: núcleo recortado + normal × r. Las normales son analíticas.
 */
export function cajaRedondeada(hx: number, hy: number, hz: number, r: number, curva = 6): Geometria {
  const h = [hx, hy, hz];
  const inner = h.map((v) => Math.max(0, v - r));
  const ejes = h.map((v) => muestras(v, Math.min(r, v), curva));
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  // Caras: eje normal n, ejes de la cara u y v, signo.
  const caras: [number, number, number, number][] = [
    [0, 1, 2, 1],
    [0, 2, 1, -1],
    [1, 2, 0, 1],
    [1, 0, 2, -1],
    [2, 0, 1, 1],
    [2, 1, 0, -1],
  ];
  for (const [n, u, v, s] of caras) {
    const us = ejes[u]!;
    const vs = ejes[v]!;
    const base = pos.length / 3;
    for (let j = 0; j < vs.length; j++)
      for (let i = 0; i < us.length; i++) {
        const q = [0, 0, 0];
        q[n] = s * h[n]!;
        q[u] = us[i]!;
        q[v] = vs[j]!;
        const k = q.map((x, a) => Math.max(-inner[a]!, Math.min(inner[a]!, x)));
        let d = q.map((x, a) => x - k[a]!);
        let l = Math.hypot(d[0]!, d[1]!, d[2]!);
        if (l < 1e-6) {
          d = [0, 0, 0];
          d[n] = s;
          l = 1;
        }
        const nn = d.map((x) => x / l);
        const rr = Math.min(r, h[n]!);
        pos.push(k[0]! + nn[0]! * rr, k[1]! + nn[1]! * rr, k[2]! + nn[2]! * rr);
        nor.push(nn[0]!, nn[1]!, nn[2]!);
      }
    const w = us.length;
    for (let j = 0; j < vs.length - 1; j++)
      for (let i = 0; i < w - 1; i++) {
        const a = base + j * w + i;
        const b = a + 1;
        const c = a + w;
        const d = c + 1;
        // Los ejes (u, v) de cada cara cumplen u × v = normal hacia fuera: mismo orden en todas.
        idx.push(a, b, d, a, d, c);
      }
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint32Array(idx) };
}

/** Coloca una geometría: giro en el plano XY (ángulo) y traslación. */
function colocar(g: Geometria, ang: number, tx: number, ty: number): Geometria {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const pos = new Float32Array(g.pos.length);
  const nor = new Float32Array(g.nor.length);
  for (let i = 0; i < g.pos.length; i += 3) {
    const x = g.pos[i]!;
    const y = g.pos[i + 1]!;
    pos[i] = x * c - y * s + tx;
    pos[i + 1] = x * s + y * c + ty;
    pos[i + 2] = g.pos[i + 2]!;
    const nx = g.nor[i]!;
    const ny = g.nor[i + 1]!;
    nor[i] = nx * c - ny * s;
    nor[i + 1] = nx * s + ny * c;
    nor[i + 2] = g.nor[i + 2]!;
  }
  return { pos, nor, idx: g.idx };
}

function unir(partes: Geometria[]): Geometria {
  const nv = partes.reduce((n, p) => n + p.pos.length, 0);
  const ni = partes.reduce((n, p) => n + p.idx.length, 0);
  const pos = new Float32Array(nv);
  const nor = new Float32Array(nv);
  const idx = new Uint32Array(ni);
  let ov = 0;
  let oi = 0;
  for (const p of partes) {
    pos.set(p.pos, ov);
    nor.set(p.nor, ov);
    const base = ov / 3;
    for (let i = 0; i < p.idx.length; i++) idx[oi + i] = p.idx[i]! + base;
    ov += p.pos.length;
    oi += p.idx.length;
  }
  return { pos, nor, idx };
}

/**
 * La K de la marca (components/site/kinetic-mark.tsx, caja de 40 × 40) en 3D:
 * asta vertical, brazo superior, brazo inferior desplazado y el trazo suelto.
 * Devuelve la malla unida y la nube de esferas para los choques. Unidades: la K mide ≈ 1,9 de alto.
 */
export function marcaK() {
  const S = 1 / 14;
  const cx = 21;
  const cy = 20;
  const trazos: [number, number, number, number, number][] = [
    [9, 7, 9, 33, 5],
    [30, 7, 16, 20, 5],
    [16, 20, 30, 33, 5],
    [31, 19, 37, 25, 3],
  ];
  const partes: Geometria[] = [];
  const esferas: Esfera[] = [];
  for (const [x1, y1, x2, y2, ancho] of trazos) {
    const ax = (x1 - cx) * S;
    const ay = -(y1 - cy) * S;
    const bx = (x2 - cx) * S;
    const by = -(y2 - cy) * S;
    const largo = Math.hypot(bx - ax, by - ay);
    // Trazos más gruesos que en el SVG: a esta escala la K se lee como letra maciza y no como palos.
    const grueso = ancho * S * 1.45;
    const ang = Math.atan2(by - ay, bx - ax);
    const caja = cajaRedondeada(largo / 2 + grueso * 0.08, grueso / 2, grueso * 0.5, grueso * 0.3, 6);
    partes.push(colocar(caja, ang, (ax + bx) / 2, (ay + by) / 2));
    const n = Math.max(1, Math.round(largo / (grueso * 1.15)));
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const m = 0.5 * grueso;
      const px = ax + (bx - ax) * t;
      const py = ay + (by - ay) * t;
      // Esferas un poco hacia dentro en los extremos para no sobresalir.
      const ix = n === 1 ? px : px + Math.cos(ang) * m * (0.5 - t) * 0.6;
      const iy = n === 1 ? py : py + Math.sin(ang) * m * (0.5 - t) * 0.6;
      esferas.push({ c: [ix, iy, 0], r: grueso * 0.56 });
    }
  }
  return { geo: unir(partes), esferas };
}

/** Plano de 1 × 1 (−0,5..0,5) subdividido, con UV; para superficies que se curvan. */
export function plano(sx: number, sy: number) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= sy; j++)
    for (let i = 0; i <= sx; i++) {
      pos.push(i / sx - 0.5, j / sy - 0.5, 0);
      uv.push(i / sx, j / sy);
    }
  for (let j = 0; j < sy; j++)
    for (let i = 0; i < sx; i++) {
      const a = j * (sx + 1) + i;
      idx.push(a, a + 1, a + sx + 2, a, a + sx + 2, a + sx + 1);
    }
  return { pos: new Float32Array(pos), uv: new Float32Array(uv), idx: new Uint32Array(idx) };
}

/** Esfera de radio r (anillos × segmentos), con normales exactas. */
export function esfera(r: number, anillos = 32, segmentos = 48): Geometria {
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= anillos; j++) {
    const v = j / anillos;
    const th = v * Math.PI;
    for (let i = 0; i <= segmentos; i++) {
      const ph = (i / segmentos) * Math.PI * 2;
      const n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      nor.push(n[0]!, n[1]!, n[2]!);
      pos.push(n[0]! * r, n[1]! * r, n[2]! * r);
    }
  }
  const w = segmentos + 1;
  for (let j = 0; j < anillos; j++)
    for (let i = 0; i < segmentos; i++) {
      const a = j * w + i;
      // Las filas bajan (θ crece): este orden deja la cara exterior en sentido antihorario.
      idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
    }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint32Array(idx) };
}

/**
 * Cilindro de radio r y altura h sobre el eje Y (centrado), con tapas planas y un bisel de radio b en
 * los bordes (normales suaves en el bisel: el brillo dibuja el canto, como en una pieza torneada).
 */
export function cilindro(r: number, h: number, b = 0.02, segmentos = 56): Geometria {
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  const hy = h / 2;
  // Perfil (radio, altura, normal radial, normal y) de abajo arriba: tapa, bisel, lado, bisel, tapa.
  const perfil: [number, number, number, number][] = [[0, -hy, 0, -1]];
  const pasos = 5;
  for (let k = 0; k <= pasos; k++) {
    const a = -Math.PI / 2 + (k / pasos) * (Math.PI / 2);
    perfil.push([r - b + Math.cos(a) * b, -hy + b + Math.sin(a) * b, Math.cos(a), Math.sin(a)]);
  }
  for (let k = 0; k <= pasos; k++) {
    const a = (k / pasos) * (Math.PI / 2);
    perfil.push([r - b + Math.cos(a) * b, hy - b + Math.sin(a) * b, Math.cos(a), Math.sin(a)]);
  }
  perfil.push([0, hy, 0, 1]);
  const w = segmentos + 1;
  for (const [pr, py, nr, ny] of perfil) {
    for (let i = 0; i <= segmentos; i++) {
      const ph = (i / segmentos) * Math.PI * 2;
      const c = Math.cos(ph);
      const s = Math.sin(ph);
      pos.push(pr * c, py, pr * s);
      const l = Math.hypot(nr, ny) || 1;
      nor.push((nr * c) / l, ny / l, (nr * s) / l);
    }
  }
  for (let j = 0; j < perfil.length - 1; j++)
    for (let i = 0; i < segmentos; i++) {
      const a = j * w + i;
      // Las filas suben: este orden deja la cara exterior (y las tapas) en sentido antihorario.
      idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint32Array(idx) };
}
