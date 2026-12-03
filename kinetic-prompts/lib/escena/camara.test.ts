import { describe, expect, it } from "vitest";

import { capitulo, type Fotograma, fovQueEncaja, poseEn, tramo } from "./camara";

const fotos: Fotograma[] = [
  { t: 0, pos: [0, 1, 6], mira: [0, 1, 0], fov: 30, encuadre: [4, 3] },
  { t: 0.5, pos: [4, 2, 4], mira: [0, 0, 0], fov: 34, encuadre: [6, 4] },
  { t: 1, pos: [0, 0.5, 7], mira: [0, 1.2, 0], fov: 26, encuadre: [3, 3] },
];

describe("cámara narrativa", () => {
  it("pasa exactamente por cada fotograma clave", () => {
    for (const f of fotos) {
      const p = poseEn(fotos, f.t);
      expect(p.pos[0]).toBeCloseTo(f.pos[0]);
      expect(p.pos[1]).toBeCloseTo(f.pos[1]);
      expect(p.pos[2]).toBeCloseTo(f.pos[2]);
      expect(p.fov).toBeCloseTo(f.fov);
    }
  });

  it("se queda en los extremos fuera de 0..1", () => {
    expect(poseEn(fotos, -1).pos).toEqual(fotos[0]!.pos);
    expect(poseEn(fotos, 2).pos).toEqual(fotos[2]!.pos);
  });

  it("frena cerca de cada fotograma y avanza en medio", () => {
    const cerca = tramo(fotos, 0.025).u; // 5 % del tramo
    const medio = tramo(fotos, 0.25).u;
    expect(cerca).toBeLessThan(0.05);
    expect(medio).toBeCloseTo(0.5);
  });

  it("abre el FOV solo cuando el encuadre no cabe", () => {
    const base = (30 * Math.PI) / 180;
    // Pantalla ancha: basta el FOV mínimo.
    expect(fovQueEncaja(base, [4, 3], 8, 16 / 9)).toBeCloseTo(base);
    // Móvil en vertical: se abre para que quepa el ancho.
    const movil = fovQueEncaja(base, [4, 3], 8, 9 / 19.5);
    expect(movil).toBeGreaterThan(base);
    const semiAncho = Math.tan(movil / 2) * 8 * (9 / 19.5);
    expect(semiAncho).toBeCloseTo(2, 3);
    // Con menos pantalla útil, más FOV.
    expect(fovQueEncaja(base, [4, 3], 8, 16 / 9, 0.5)).toBeGreaterThan(base);
  });

  it("elige el capítulo del fotograma más cercano", () => {
    expect(capitulo(fotos, 0.1)).toBe(0);
    expect(capitulo(fotos, 0.3)).toBe(1);
    expect(capitulo(fotos, 0.74)).toBe(1);
    expect(capitulo(fotos, 0.76)).toBe(2);
  });
});
