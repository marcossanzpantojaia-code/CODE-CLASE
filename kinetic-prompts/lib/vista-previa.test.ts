import { afterEach, describe, expect, test } from "vitest";

import {
  direccionVista,
  guardarVista,
  seleccionDeLaVista,
  VISTA_NO_ESTA,
  VISTA_URL_LIMIT,
  VISTAS_GUARDADAS,
} from "./vista-previa";

afterEach(() => localStorage.clear());

describe("la selección de la web montada", () => {
  const corta = "f=background-particles-constellation&n=Caf%C3%A9+Norte";
  const larga = (n = 1) => `n=Caf%C3%A9+Norte+${n}&ad=${"%E4%B8%80".repeat(VISTA_URL_LIMIT)}`;
  const comoPagina = (search: string) => new URL(direccionVista("/crear/vista", search), "http://x").search;

  test("«Abrir como página» la lleva en la dirección mientras cabe; si no, solo su huella", () => {
    expect(direccionVista("/crear/vista", corta)).toBe(`/crear/vista?${corta}`);
    expect(direccionVista("/crear/vista", larga())).toMatch(/^\/crear\/vista\?desde=navegador&id=[0-9a-z]+$/);
    // La misma selección, la misma dirección; otra, otra.
    expect(direccionVista("/crear/vista", larga())).toBe(direccionVista("/crear/vista", larga()));
    expect(comoPagina(larga(2))).not.toBe(comoPagina(larga()));
  });

  test("la página lee del navegador la selección con esa huella; si no está, lo dice", () => {
    expect(seleccionDeLaVista(comoPagina(larga()))).toBe(VISTA_NO_ESTA);
    guardarVista(corta); // cabe en la dirección: no se guarda nada
    expect(localStorage.length).toBe(0);
    guardarVista(larga());
    expect(seleccionDeLaVista(comoPagina(larga()))).toBe(larga());
    expect(seleccionDeLaVista("?desde=navegador&id=otra")).toBe(VISTA_NO_ESTA);
    expect(seleccionDeLaVista("?desde=navegador")).toBe(VISTA_NO_ESTA);
  });

  test(`se guardan las ${VISTAS_GUARDADAS} últimas: la más vieja se borra`, () => {
    for (let n = 1; n <= VISTAS_GUARDADAS + 1; n++) guardarVista(larga(n));
    expect(seleccionDeLaVista(comoPagina(larga(1)))).toBe(VISTA_NO_ESTA);
    for (let n = 2; n <= VISTAS_GUARDADAS + 1; n++)
      expect(seleccionDeLaVista(comoPagina(larga(n)))).toBe(larga(n));
    // Guardar otra vez la misma no la duplica: sigue habiendo una entrada por selección, más la lista.
    guardarVista(larga(3));
    expect(localStorage.length).toBe(VISTAS_GUARDADAS + 1);
  });

  test("con la selección en la dirección, es la dirección; esperando la del constructor, no hay ninguna", () => {
    expect(seleccionDeLaVista(`?${corta}`)).toBe(`?${corta}`);
    expect(seleccionDeLaVista("?marco=1&espera=1")).toBeNull();
    // Ya recibida, la dirección del marco es la selección (sin «espera»).
    expect(seleccionDeLaVista(`?${corta}&marco=1`)).toBe(`?${corta}&marco=1`);
  });
});
