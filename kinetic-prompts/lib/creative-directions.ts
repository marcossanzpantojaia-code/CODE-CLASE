/** Puntos de partida editables. Sus colores son contenido de la web del usuario. */
export const CREATIVE_DIRECTIONS = [
  {
    id: "editorial",
    label: "Editorial",
    description: "Tipografía con carácter. Un ritmo más pausado.",
    pair: "Alegreya + Alegreya Sans",
    background: "#201d27",
    color: "#f6eee2",
    accent: "#d2b8ff",
    secondary: "#63516b",
    motion: "revelado",
    alignment: "left",
    fondo: "background-color-blobs",
    transition: "page-transition-blinds",
  },
  {
    id: "digital",
    label: "Digital",
    description: "Contraste, precisión y una entrada con energía.",
    pair: "Libre Franklin + Libre Baskerville",
    background: "#171629",
    color: "#f4f1ff",
    accent: "#a596ed",
    secondary: "#6752a3",
    motion: "revelado",
    alignment: "left",
    fondo: "background-light-waves",
    transition: "page-transition-curtain",
  },
  {
    id: "esencial",
    label: "Esencial",
    description: "Menos elementos. Más espacio para tu mensaje.",
    pair: "Fuentes del sistema",
    background: "#1b2225",
    color: "#eff5f3",
    accent: "#9ec5bb",
    secondary: "#3a5b58",
    motion: "fundido",
    alignment: "center",
    fondo: "background-color-blobs",
    transition: "page-transition-fade",
  },
] as const;

export type CreativeDirection = (typeof CREATIVE_DIRECTIONS)[number];
export const IDEA_LIMIT = 80;
export const DEFAULT_IDEA = "Las ideas se sienten.";

export function findDirection(id: unknown) {
  return CREATIVE_DIRECTIONS.find((direction) => direction.id === id);
}

export type CreativeStart = { direction: CreativeDirection; text: string };
export type BuilderSearch = Promise<Record<string, string | string[] | undefined>>;
