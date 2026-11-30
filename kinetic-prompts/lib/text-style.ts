/** Opciones de presentación del texto propio, compartidas por el editor, el prompt y la web montada. */
export const TEXT_LIMIT = 300;
export const DEFAULT_TEXT_COLOR = "#f6f3ee";
export const DEFAULT_TEXT_BACKGROUND = "#0e0f12";
export const TEXT_MOTIONS = [
  { value: "quieto", label: "Sin movimiento" },
  { value: "fundido", label: "Fundido suave" },
  { value: "revelado", label: "Entrada desde abajo" },
] as const;

export type TextStyle = {
  color: string;
  motion: (typeof TEXT_MOTIONS)[number]["value"];
  alignment: "left" | "center";
};

export const DEFAULT_TEXT_STYLE: TextStyle = {
  color: DEFAULT_TEXT_COLOR,
  motion: "quieto",
  alignment: "left",
};

export function readTextStyle(values: {
  color?: string | null;
  motion?: string | null;
  alignment?: string | null;
}): TextStyle {
  return {
    color:
      typeof values.color === "string" && /^#[0-9a-f]{6}$/i.test(values.color)
        ? values.color
        : DEFAULT_TEXT_STYLE.color,
    motion: TEXT_MOTIONS.find((option) => option.value === values.motion)?.value ?? "quieto",
    alignment: values.alignment === "center" ? "center" : "left",
  };
}

export function textAesthetic(pair: string): string {
  if (pair === "Space Grotesk + Manrope") return "Geométrica";
  if (pair === "Manrope + Manrope") return "Limpia";
  if (pair === "Cormorant Garamond + Manrope") return "Literaria";
  if (pair === "IBM Plex Mono + Manrope") return "Técnica";
  if (pair === "Alegreya + Alegreya Sans") return "Editorial";
  if (pair === "DM Serif Display + DM Sans") return "Elegante";
  if (pair === "Fuentes del sistema") return "Minimalista";
  return "Contemporánea";
}
