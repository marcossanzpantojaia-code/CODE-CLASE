/** Estado editable del asistente y la Pizarra. Compartido por editor, prompt y vista previa. */
export type Adaptation = {
  sourceSlug: string;
  subject: string;
  instructions: string;
  resource: string;
  request: string;
};
export const EMPTY_ADAPTATION: Adaptation = {
  sourceSlug: "",
  subject: "",
  instructions: "",
  resource: "",
  request: "",
};
export type BoardKind = "heading" | "text" | "button" | "animation";
export type BoardNode = {
  id: string;
  kind: BoardKind;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  font: number;
  color: string;
  slug: string;
  href: string;
  align: "left" | "center" | "right";
};
export type BoardDesign = { enabled: boolean; background: string; nodes: BoardNode[] };
export const BOARD_LIMIT = 12;
export const BOARD_LABELS: Record<BoardKind, string> = {
  heading: "Titular",
  text: "Texto",
  button: "Botón",
  animation: "Animación",
};
const clamp = (n: unknown, min: number, max: number, fallback: number) =>
  typeof n === "number" && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");
const hex = (value: unknown, fallback: string) =>
  typeof value === "string" && /^#[\da-f]{6}$/i.test(value) ? value : fallback;
export function safeDestination(value: unknown): string {
  const result = text(value, 300).trim();
  if (/^#[a-z\d_-]*$/i.test(result) || /^\/(?!\/)[^\s\\]*$/.test(result)) return result;
  try {
    const url = new URL(result);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}
export function readAdaptation(raw: unknown): Adaptation {
  const value = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    sourceSlug: text(value.sourceSlug, 100),
    subject: text(value.subject, 160),
    instructions: text(value.instructions, 1600),
    resource: text(value.resource, 500),
    request: text(value.request, 2000),
  };
}
export function createBoard(title = "Tu próxima idea.", slug = ""): BoardDesign {
  // Colores del contenido que diseña la persona, no colores de la interfaz.
  const color = "#f6f3ee"; // kp-permitir-hex: tinta editable del proyecto
  return {
    enabled: false,
    background: "#16151e", // kp-permitir-hex: fondo editable del proyecto
    nodes: [
      // kp-permitir-hex: fondo editable del proyecto
      {
        id: "titulo",
        kind: "heading",
        text: title.slice(0, 180),
        x: 7,
        y: 20,
        width: 45,
        height: 29,
        font: 76,
        color,
        slug: "",
        href: "",
        align: "left",
      },
      {
        id: "descripcion",
        kind: "text",
        text: "Cuenta qué hace especial tu idea.",
        x: 7,
        y: 53,
        width: 36,
        height: 14,
        font: 24,
        color,
        slug: "",
        href: "",
        align: "left",
      },
      {
        id: "accion",
        kind: "button",
        text: "Descubrir",
        x: 7,
        y: 74,
        width: 25,
        height: 10,
        font: 20,
        color,
        slug: "",
        href: "",
        align: "center",
      },
      {
        id: "movimiento",
        kind: "animation",
        text: "",
        x: 49,
        y: 13,
        width: 47,
        height: 74,
        font: 20,
        color,
        slug,
        href: "",
        align: "left",
      },
    ],
  };
}
export function readBoard(raw: unknown): BoardDesign {
  const fallback = createBoard();
  if (!raw || typeof raw !== "object") return fallback;
  const value = raw as Record<string, unknown>;
  const used = new Set<string>();
  const nodes = (Array.isArray(value.nodes) ? value.nodes : [])
    .slice(0, BOARD_LIMIT)
    .flatMap((rawNode, index) => {
      if (!rawNode || typeof rawNode !== "object") return [];
      const n = rawNode as Record<string, unknown>;
      if (!(typeof n.kind === "string" && Object.hasOwn(BOARD_LABELS, n.kind))) return [];
      let id = text(n.id, 40).replace(/[^\w-]/g, "") || `nodo-${index}`;
      const baseId = id;
      let duplicate = 1;
      while (used.has(id)) id = `${baseId.slice(0, 24)}-${index}-${duplicate++}`;
      used.add(id);
      const width = clamp(n.width, 8, 100, 30),
        height = clamp(n.height, 4, 100, 16);
      return [
        {
          id,
          kind: n.kind as BoardKind,
          text: text(n.text, n.kind === "button" ? 64 : 180),
          x: clamp(n.x, 0, 100 - width, 0),
          y: clamp(n.y, 0, 100 - height, 0),
          width,
          height,
          font: clamp(n.font, 12, 144, 28),
          color: hex(n.color, fallback.nodes[0].color),
          slug: text(n.slug, 100),
          href: text(n.href, 300),
          align: (n.align === "center"
            ? "center"
            : n.align === "right"
              ? "right"
              : "left") as BoardNode["align"],
        },
      ];
    });
  return { enabled: value.enabled === true, background: hex(value.background, fallback.background), nodes };
}
export function parseProjectParam(value: string | null): unknown {
  if (!value || value.length > 18000) return undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}
export function boardPrompt(board: BoardDesign): string[] {
  if (!board.enabled) return [];
  return [
    "## Pizarra · composición prioritaria",
    "",
    `- Fondo: ${board.background}. Lienzo de referencia: 1280 × 800; coordenadas y cajas en porcentajes.`,
    "- Esta composición define la estructura y los textos del inicio. Sustituye la colocación de las maquetas; no dupliques su contenido. Las animaciones conservan sus reglas técnicas.",
    "- Solo las animaciones asignadas a elementos de esta Pizarra forman parte visible de su composición. Una pieza visual elegida pero no colocada no debe crear otra sección automáticamente. Conserva las reglas globales de tipografía y transición de página cuando estén elegidas.",
    ...board.nodes.map(
      (n, i) =>
        `- ${i + 1}. ${BOARD_LABELS[n.kind]} (${n.id}): x=${n.x} %, y=${n.y} %, ancho=${n.width} %, alto=${n.height} %, letra=${n.font} px en el lienzo de referencia, tinta=${n.color}, alineación=${n.align}.${n.kind === "animation" ? ` Pieza: ${n.slug || "pendiente de elegir"}.` : ` Texto literal: ${JSON.stringify(n.text)}.`}${n.kind === "button" ? ` Destino: ${safeDestination(n.href) || "usar la acción real del proyecto; falta concretarla"}.` : ""}`,
    ),
    "- El orden de la lista es el orden de capas y de lectura. En móvil reorganiza los elementos en ese orden con flujo natural, tamaños legibles, sin solapamientos y objetivos de al menos 44 px. Conserva el diseño relativo en escritorio, sin posiciones rígidas que rompan el zoom.",
    "- Si un texto no cabe en su caja, permite crecimiento o reajusta la distribución antes de recortarlo. Mantén HTML semántico, enlaces/destinos reales y contraste.",
    "",
  ];
}
export const MOTION_PROFILES: Record<string, string> = {
  "scene-sculptural-torus":
    "Fase φ=2π·p. Conserva la orientación M=Rz(0,23·cosφ)·Ry(φ)·Rx(1+0,24·sinφ), una vuelta por ciclo, cámara fija y encuadre equivalente. Normaliza el modelo del cliente a una caja centrada y escala uniforme. No deformes el producto con los parámetros de grosor o deformación del toro.",
  "scene-mobius-ribbon":
    "Conserva M=Rz(0,18·cosφ)·Ry(φ)·Rx(0,8+0,2·sinφ), con φ=2π·p más orientación inicial, una vuelta por ciclo y cámara fija. Sustituye la cinta por el modelo, centrado y escalado uniformemente, sin retorcer la malla del producto.",
  "scene-orbital-satellites":
    "Conserva los tres planos orbitales, radios, desfases, duración y cámara fija. Reemplaza las esferas por instancias del recurso del cliente, con límites de cantidad y escala; no conviertas el producto en una esfera.",
  "scene-wave-monoliths":
    "Conserva la disposición circular, giro periódico, onda de alturas y cámara fija. Reemplaza las piezas por instancias del recurso del cliente, manteniendo su proporción; expresa la onda como traslación de los objetos, sin estirar sus mallas.",
  "scene-kinetic-helix":
    "Conserva las posiciones en altura, torsión por instancia, giro periódico y separación lateral. Reemplaza cada lámina por el recurso del cliente, sin aplastar su geometría. Revisa colisiones, escala y presupuesto.",
  "scene-particle-morph":
    "Conserva reloj, mesetas, desvío reversible y recomposición. Para reproducir la forma real del recurso, muestrea su superficie o silueta; esfera, anillo y hélice son solo referencias. No prometas reconocer la silueta de un producto sin su recurso.",
};
export function adaptationPrompt(
  adaptation: Adaptation,
  title: string,
  values: Record<string, unknown>,
): string[] {
  if (!adaptation.subject.trim() || !adaptation.sourceSlug) return [];
  return [
    "### Adaptación prioritaria del recurso",
    "",
    `- Movimiento elegido: ${title}. Objeto o contenido requerido: ${JSON.stringify(adaptation.subject)}.`,
    `- Petición literal: ${JSON.stringify(adaptation.request)}. Cambios: ${JSON.stringify(adaptation.instructions)}.`,
    `- Recurso: ${adaptation.resource.trim() || "pendiente de aportar por el cliente"}. No inventes una ruta, un modelo descargado ni una licencia.`,
    `- ${MOTION_PROFILES[adaptation.sourceSlug] || "Conserva temporización, trayectoria, interacción, encuadre y comportamiento reducido de la referencia. Sustituye solo el contenido visual y los textos que correspondan al cliente."}`,
    `- Opciones del movimiento elegido: ${JSON.stringify(values)}. Estos valores son la base: conserva lo que el cliente no haya cambiado expresamente. La última petición y los cambios editados tienen prioridad si modifican ritmo, orientación o encuadre. Los controles exclusivos de la forma de muestra no deben deformar el recurso nuevo.`,
    "- Si requiere vistas de todos los lados, pide un modelo 3D adecuado (por ejemplo GLB/glTF), normaliza escala/origen y comprueba materiales y coste. Una imagen solo permite una adaptación plana o 2,5D; no revela caras ocultas. Mantén una referencia identificada hasta disponer del recurso real.",
    "- La ficha que sigue es una REFERENCIA TÉCNICA del movimiento. Sus instrucciones de crear el objeto de muestra quedan sustituidas por esta adaptación. No construyas un anillo, cinta, taza u otro ejemplo cuando se haya pedido el recurso del cliente.",
    "",
  ];
}
