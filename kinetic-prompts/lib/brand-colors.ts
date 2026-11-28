/**
 * Colores de marca que el constructor ofrece con un botón. Son contenido del usuario (el color de su
 * web), no colores de la interfaz de Kinetic Prompts, por eso viven aquí y no en los tokens.
 */
export const BRAND_COLORS = [
  { name: "Naranja", hex: "#ff6b3d" },
  { name: "Terracota", hex: "#c4532d" },
  { name: "Ámbar", hex: "#e0a526" },
  { name: "Oliva", hex: "#6f8a3c" },
  { name: "Turquesa", hex: "#1d8f8a" },
  { name: "Azul", hex: "#2f5bd8" },
  { name: "Violeta", hex: "#7a4bd1" },
  { name: "Rosa", hex: "#d6487e" },
] as const;

export const DEFAULT_BRAND = BRAND_COLORS[0].hex;
