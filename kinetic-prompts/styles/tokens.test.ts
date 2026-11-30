import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, test } from "vitest";

import { CONTRAST_PAIRS, MIN_TEXT_CONTRAST, contrastRatio } from "@/lib/contrast";

const css = readFileSync(join(__dirname, "tokens.css"), "utf8");
const [rootBlock, reducedBlock] = css.split("@media (prefers-reduced-motion: reduce)") as [string, string];

function token(name: string, block = rootBlock): string {
  const match = block.match(new RegExp(`${name}:\\s*([^;]+);`));
  if (!match?.[1]) throw new Error(`Falta el token ${name}`);
  return match[1].trim();
}

describe("tokens de color", () => {
  test("coinciden con la tabla de docs/PLAN.md", () => {
    expect({
      "--bg": token("--bg"),
      "--surface": token("--surface"),
      "--surface-2": token("--surface-2"),
      "--border": token("--border"),
      "--text": token("--text"),
      "--text-muted": token("--text-muted"),
      "--accent": token("--accent"),
      "--success": token("--success"),
      "--warning": token("--warning"),
      "--danger": token("--danger"),
    }).toEqual({
      "--bg": "#ffffff",
      "--surface": "#ffffff",
      "--surface-2": "#f0f1ef",
      "--border": "#dedfe2",
      "--text": "#20251f",
      "--text-muted": "#62695f",
      "--accent": "#87653e",
      "--success": "#197b50",
      "--warning": "#96620b",
      "--danger": "#c3344a",
    });
  });

  test("criterio de la fase 1: --text-muted sobre --surface ≥ 4,5:1", () => {
    expect(contrastRatio(token("--text-muted"), token("--surface"))).toBeGreaterThanOrEqual(
      MIN_TEXT_CONTRAST,
    );
  });

  test.each(CONTRAST_PAIRS.map((p) => [p.fg, p.bg, p.uso] as const))(
    "%s sobre %s (%s) cumple 4,5:1",
    (fg, bg) => {
      expect(contrastRatio(token(fg), token(bg))).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
    },
  );

  test("el texto sobre el acento es --bg (blanco) y se lee a 4,5:1", () => {
    expect(token("--on-accent")).toBe("var(--bg)");
    expect(contrastRatio(token("--bg"), token("--accent"))).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });

  test("el texto de los marcos oscuros de las demos se lee a 4,5:1", () => {
    for (const fg of ["--on-stage", "--stage-muted"])
      expect(contrastRatio(token(fg), token("--stage"))).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });
});

describe("tokens de forma y movimiento", () => {
  test("radios, escala tipográfica y easing del plan", () => {
    expect([token("--r-control"), token("--r-card"), token("--r-panel")]).toEqual(["12px", "20px", "28px"]);
    const scale = ["12", "14", "16", "20", "28", "40", "64"].map((n) => parseFloat(token(`--fs-${n}`)) * 16);
    expect(scale).toEqual([12, 14, 16, 20, 28, 40, 64]);
    expect(token("--ease")).toBe("cubic-bezier(0.2, 0.8, 0.2, 1)");
    expect([token("--dur-hover"), token("--dur-ui"), token("--dur-signature")]).toEqual([
      "150ms",
      "240ms",
      "600ms",
    ]);
  });

  test("con movimiento reducido todo pasa a fundidos de 100 ms sin desplazamientos", () => {
    expect(reducedBlock).toBeDefined();
    for (const name of ["--dur-hover", "--dur-ui", "--dur-signature"]) {
      expect(token(name, reducedBlock)).toBe("100ms");
    }
    expect([
      token("--lift", reducedBlock),
      token("--shift", reducedBlock),
      token("--press-scale", reducedBlock),
    ]).toEqual(["0px", "0px", "1"]);
  });
});
