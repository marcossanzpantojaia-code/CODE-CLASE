import { describe, expect, test } from "vitest";

import { createBoard, EMPTY_ADAPTATION } from "./creative-project";
import { getGalleryItems } from "./gallery";
import { DEFAULT_TEXT_STYLE } from "./text-style";
import {
  desempaquetarWeb,
  empaquetarWeb,
  leerNavegador,
  leerPendiente,
  leerWeb,
  WEB_LIMIT,
  webDeFirma,
  type WebGuardada,
} from "./web-guardada";

const items = getGalleryItems();
// Una pieza con una opción de rango y otra de color, y otra de un apartado distinto.
const pieza = items.find(
  (i) => i.params.some((p) => p.type === "range") && i.params.some((p) => p.type === "color"),
)!;
const rango = pieza.params.find((p) => p.type === "range")!;
const color = pieza.params.find((p) => p.type === "color")!;
const otra = items.find((i) => i.category !== pieza.category)!;

/** Una web como la que guarda el constructor: piezas, opciones, textos, Pizarra y Arquitecto. */
function web(): WebGuardada {
  return {
    choice: { [pieza.category]: pieza.slug, [otra.category]: otra.slug, heros: "ninguna" },
    values: { [pieza.slug]: { [rango.id]: rango.type === "range" ? rango.max : 0, [color.id]: "#1d8f8a" } },
    stack: "nextjs",
    name: "Panadería Prueba",
    sector: "Panadería artesana",
    text: "Pan de masa madre, cada mañana.",
    textStyle: { color: "#141311", motion: "fundido", alignment: "center" },
    brand: "#1d8f8a",
    brandApplied: [pieza.title],
    directionId: "editorial",
    adaptation: { ...EMPTY_ADAPTATION, sourceSlug: pieza.slug, subject: "Una hogaza" },
    board: { ...createBoard("Pan de verdad", pieza.slug), enabled: true },
  };
}

describe("empaquetarWeb y desempaquetarWeb", () => {
  test("ida y vuelta: la web sale igual y cabe de sobra en una URL", async () => {
    const original = web();
    const texto = await empaquetarWeb(original);
    expect(texto).toMatch(/^[\w-]+$/);
    expect(texto.length).toBeLessThan(WEB_LIMIT / 4);
    expect(leerWeb(await desempaquetarWeb(texto), items)).toEqual(original);
  });

  test("un parámetro vacío, largo de más, con caracteres raros o que no es una web da undefined", async () => {
    expect(await desempaquetarWeb(undefined)).toBeUndefined();
    expect(await desempaquetarWeb("")).toBeUndefined();
    expect(await desempaquetarWeb("a".repeat(WEB_LIMIT + 1))).toBeUndefined();
    expect(await desempaquetarWeb("abc$%")).toBeUndefined();
    expect(await desempaquetarWeb("bm8tZXMtZGVmbGF0ZQ")).toBeUndefined();
  });

  test("no infla sin fin: una web que descomprimida pasa del tope se rechaza", async () => {
    // Muy repetido, comprime muchísimo: el parámetro es corto, pero descomprimido ocupa más de 64 KB.
    const enorme = { ...web(), text: "a".repeat(200_000) };
    const texto = await empaquetarWeb(enorme);
    expect(texto.length).toBeLessThan(WEB_LIMIT);
    expect(await desempaquetarWeb(texto)).toBeUndefined();
  });
});

describe("leerWeb", () => {
  test("sin la versión o sin ser un objeto, no es una web guardada", () => {
    expect(leerWeb(undefined, items)).toBeNull();
    expect(leerWeb("hola", items)).toBeNull();
    expect(leerWeb({ ...web() }, items)).toBeNull();
    expect(leerWeb({ ...web(), version: 2 }, items)).toBeNull();
  });

  test("descarta lo que no reconoce y ajusta lo que se sale", () => {
    const leida = leerWeb(
      {
        ...web(),
        version: 1,
        choice: {
          [pieza.category]: "no-existe",
          [otra.category]: pieza.slug, // una pieza de otro apartado
          heros: "ninguna",
          inventado: "ninguna",
        },
        values: {
          [pieza.slug]: {
            [rango.id]: 1e9,
            [color.id]: "rojo",
            otro: 0.25,
            raro: { a: 1 },
          },
          "no-existe": { a: 1 },
        },
        stack: "php",
        name: "x".repeat(500),
        textStyle: { color: "azul", motion: "salto", alignment: "derecha" },
        brand: "#12345",
        brandApplied: [pieza.title, "Pieza que no existe", 3],
        directionId: "otra",
      },
      items,
    )!;
    expect(leida.choice).toEqual({ heros: "ninguna" });
    expect(leida.values).toEqual({
      [pieza.slug]: { [rango.id]: rango.type === "range" ? rango.max : 0, otro: 0.25 },
    });
    expect(leida.stack).toBe("auto");
    expect(leida.name).toHaveLength(120);
    expect(leida.textStyle).toEqual(DEFAULT_TEXT_STYLE);
    expect(leida.brand).toBe("");
    expect(leida.brandApplied).toEqual([pieza.title]);
    expect(leida.directionId).toBeUndefined();
  });
});

describe("webDeFirma", () => {
  test("recupera la web de su JSON (lo que guarda el navegador), comprobada como si llegara por la URL", () => {
    expect(webDeFirma(JSON.stringify(web()), items)).toEqual(web());
    const conPiezaVieja = { ...web(), choice: { ...web().choice, [pieza.category]: "ya-no-existe" } };
    expect(webDeFirma(JSON.stringify(conPiezaVieja), items)?.choice).not.toHaveProperty(pieza.category);
  });

  test("lo que no es una web da null", () => {
    expect(webDeFirma("{", items)).toBeNull();
    expect(webDeFirma('"hola"', items)).toBeNull();
    expect(webDeFirma("[1,2]", items)).toBeNull();
    expect(webDeFirma("null", items)).toBeNull();
  });
});

describe("leerNavegador y leerPendiente", () => {
  test("leen lo guardado y descartan lo que no lo es", () => {
    expect(leerNavegador(JSON.stringify({ firma: "{}" }))).toEqual({ firma: "{}" });
    // Lo que guardaba la versión anterior (con la web empaquetada) sigue sirviendo.
    expect(leerNavegador(JSON.stringify({ web: "abc", firma: "{}" }))).toEqual({ firma: "{}" });
    expect(leerNavegador(null)).toBeNull();
    expect(leerNavegador("{")).toBeNull();
    expect(leerNavegador(JSON.stringify({ firma: 1 }))).toBeNull();

    expect(leerPendiente(JSON.stringify({ desde: "/crear?web=abc", firma: "{}" }))).toEqual({
      desde: "/crear?web=abc",
      firma: "{}",
    });
    expect(leerPendiente(JSON.stringify({ firma: "{}" }))).toBeNull();
    expect(leerPendiente(null)).toBeNull();
    expect(leerPendiente("[")).toBeNull();
  });
});
