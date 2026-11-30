// Casos nuevos para Claude. Escritos sin ejecutar por instrucción del usuario.
import { describe, expect, it } from "vitest";
import { guidedProposal } from "./creative-assistant";
import { createBoard, readBoard, safeDestination, adaptationPrompt } from "./creative-project";

const pieces = [{ slug: "scene-sculptural-torus", title: "Anillo escultórico 3D", category: "3d-webgl" }];
describe("Proyecto adaptable", () => {
  it("distingue el objeto del texto que describe la colocación", () => {
    const request =
      "Me gusta el anillo escultórico 3D pero quiero el mismo movimiento con las zapatillas blancas de piel. Portada de producto con texto a la izquierda.";
    const proposal = guidedProposal(request, pieces);
    expect(proposal.adaptation.subject).toBe("zapatillas blancas de piel");
    expect(proposal.adaptation.sourceSlug).toBe("scene-sculptural-torus");
    expect(proposal.adaptation.request).toBe(request);
  });
  it("un cambio de ritmo conserva el recurso y la referencia ya elegidos", () => {
    const previous = {
      sourceSlug: pieces[0].slug,
      subject: "Zapatillas blancas de piel",
      resource: "modelo propio GLB",
      request: "Primera idea",
      instructions: "Conservar proporciones",
    };
    const proposal = guidedProposal("Hazlo más lento", pieces, previous);
    expect(proposal.adaptation.subject).toBe(previous.subject);
    expect(proposal.adaptation.resource).toBe(previous.resource);
    expect(proposal.speed).toBe("lento");
  });
  it("acota importaciones, descarta tipos heredados y evita identificadores duplicados", () => {
    const base = createBoard();
    const invalid = { ...base.nodes[0], kind: "constructor" };
    const board = readBoard({
      enabled: true,
      background: "inválido",
      nodes: [
        invalid,
        ...Array.from({ length: 18 }, () => ({
          ...base.nodes[0],
          id: "repetido",
          x: -999,
          y: 999,
          width: 500,
          height: -1,
          font: Infinity,
        })),
      ],
    });
    expect(board.nodes.length).toBeLessThanOrEqual(12);
    expect(new Set(board.nodes.map((n) => n.id)).size).toBe(board.nodes.length);
    for (const n of board.nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0);
      expect(n.x + n.width).toBeLessThanOrEqual(100);
      expect(n.y + n.height).toBeLessThanOrEqual(100);
      expect(Number.isFinite(n.font)).toBe(true);
    }
  });
  it("un destino editable no puede ejecutar JavaScript ni abrir un protocolo de datos", () => {
    for (const value of [
      "javascript:alert(1)",
      "data:text/html,hola",
      "//otro.test/ruta",
      "/\\otro.test",
      "https://usuario:clave@ejemplo.test",
    ]) {
      expect(safeDestination(value)).toBe("");
    }
    expect(safeDestination("/coleccion")).toBe("/coleccion");
    expect(safeDestination("#detalle")).toBe("#detalle");
  });
  it("la adaptación identifica el recurso pendiente y conserva el contrato del giro", () => {
    const proposal = guidedProposal("Quiero el anillo con las zapatillas blancas de piel", pieces);
    const prompt = adaptationPrompt(proposal.adaptation, pieces[0].title, { duration: 12 }).join("\n");
    expect(prompt).toContain("zapatillas blancas de piel");
    expect(prompt).toContain("pendiente de aportar");
    expect(prompt).toContain("Rz(");
    expect(prompt).toContain("no deben deformar");
  });
});
