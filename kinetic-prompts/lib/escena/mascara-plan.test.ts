import { describe, expect, it } from "vitest";

import { crearPlanMascara } from "./mascara-plan";

const N = 7;
const R = 0.1;
const todos = (plan: ReturnType<typeof crearPlanMascara>, t: number, apertura = 0) =>
  Array.from({ length: N }, (_, i) => plan.objetivo(i, t, apertura));

describe("plan de la máscara del héroe", () => {
  it("empieza abierta", () => {
    const plan = crearPlanMascara(N, R);
    expect(plan.cerrada).toBe(false);
    expect(todos(plan, 0)).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it("cierra de la barbilla a la frente, una lámina tras otra", () => {
    const plan = crearPlanMascara(N, R);
    plan.pedir(true, 1);
    expect(todos(plan, 1)).toEqual([1, 0, 0, 0, 0, 0, 0]);
    expect(todos(plan, 1.25)).toEqual([1, 1, 1, 0, 0, 0, 0]);
    expect(todos(plan, 1.65)).toEqual([1, 1, 1, 1, 1, 1, 1]);
  });

  it("abre de la frente a la barbilla", () => {
    const plan = crearPlanMascara(N, R);
    plan.pedir(true, 0);
    plan.pedir(false, 2);
    expect(todos(plan, 2)).toEqual([1, 1, 1, 1, 1, 1, 0]);
    expect(todos(plan, 2.25)).toEqual([1, 1, 1, 1, 0, 0, 0]);
    expect(todos(plan, 3)).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it("si se pide lo contrario a mitad de camino, cada lámina sigue desde donde estaba", () => {
    const plan = crearPlanMascara(N, R);
    plan.pedir(true, 0);
    // A los 0,25 s están cerradas las tres primeras; se pide abrir.
    plan.pedir(false, 0.25);
    const justo = todos(plan, 0.25);
    expect(justo.slice(3)).toEqual([0, 0, 0, 0]);
    expect(justo.slice(0, 3)).toEqual([1, 1, 1]);
    expect(todos(plan, 2)).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it("al bajar se abre de la frente a la barbilla aunque esté cerrada", () => {
    const plan = crearPlanMascara(N, R);
    plan.pedir(true, 0);
    expect(todos(plan, 5, 0)).toEqual([1, 1, 1, 1, 1, 1, 1]);
    expect(todos(plan, 5, 0.12)).toEqual([1, 1, 1, 1, 1, 1, 0]);
    expect(todos(plan, 5, 0.3)).toEqual([1, 1, 1, 0, 0, 0, 0]);
    expect(todos(plan, 5, 0.5)).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });
});
