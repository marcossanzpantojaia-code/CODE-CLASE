/**
 * Compone el prompt de una web entera a partir de las piezas elegidas en el constructor (/crear).
 * Sin fs: se usa en el cliente. Cada prompt.md se incrusta sin su título ni su línea de introducción,
 * con sus «##» bajados a «###» (docs/PLAN.md, «Constructor de webs por partes»).
 */
import { contrastRatio, MIN_TEXT_CONTRAST } from "./contrast";
import { type ParamValue, renderPrompt, selectStack, type StackId } from "./prompt-render";
import { TEXT_MOTIONS, type TextStyle } from "./text-style";
import { adaptationPrompt, boardPrompt, type Adaptation, type BoardDesign } from "./creative-project";

export type BuilderPiece = {
  slug: string;
  title: string;
  categoryLabel: string;
  promptTemplate: string;
  values: Record<string, ParamValue>;
};

export type Brief = {
  name?: string;
  sector?: string;
  text?: string;
  textStyle?: TextStyle;
  pair?: string;
  adaptation?: Adaptation;
  board?: BoardDesign;
};

/** Orden de montaje: la tipografía (la base de todo) primero, la transición de página al final. */
export const BUILD_ORDER = [
  "tipografia",
  "fondos",
  "texto",
  "heros",
  "scroll",
  "objetos",
  "microinteracciones",
  "3d-webgl",
  "transiciones",
];

const STACK_NAMES: Record<StackId, string> = {
  auto: "el que tenga el proyecto (míralo antes de empezar)",
  nextjs: "Next.js (App Router)",
  astro: "Astro",
  html: "HTML de varias páginas",
};

/** El cuerpo de un prompt.md listo para incrustar: sin título, sin la línea de introducción y un nivel más abajo. */
export function embedPiece(piece: BuilderPiece, stack: StackId): string {
  const text = renderPrompt(selectStack(piece.promptTemplate, stack), {
    ...piece.values,
    title: piece.title,
  });
  const lines = text.split("\n");
  const firstSection = lines.findIndex((l) => l.startsWith("## "));
  return lines
    .slice(firstSection)
    .map((l) => (l.startsWith("## ") ? `#${l}` : l))
    .join("\n")
    .trim();
}

export function composeWebPrompt({
  pieces,
  stack,
  brief = {},
}: {
  pieces: (BuilderPiece & { category: string })[];
  stack: StackId;
  brief?: Brief;
}): string {
  const ordered = [...pieces].sort(
    (a, b) => BUILD_ORDER.indexOf(a.category) - BUILD_ORDER.indexOf(b.category),
  );
  const name = brief.name?.trim();
  const sector = brief.sector?.trim();
  const text = brief.text?.trim();
  const hasPageTransition = ordered.some((p) => p.category === "transiciones");
  const hasBackground = ordered.some((p) => p.category === "fondos");
  const hasMicro = ordered.some((p) => p.category === "microinteracciones");

  const out: string[] = [
    `# Prompt de mi web${name ? `: ${name}` : ""}`,
    "",
    `Prompt compuesto en Kinetic Prompts con ${ordered.length} ${ordered.length === 1 ? "pieza" : "piezas"}. Pégalo en tu IA (Claude Code, Cursor…) dentro de tu proyecto.`,
    "",
    "## 1. Brief",
    "",
    name
      ? `- Negocio: ${name}${sector ? ` (${sector})` : ""}.`
      : "- Negocio: usa el nombre y el contenido que ya tenga el proyecto.",
    ...(!name && sector ? [`- Sector: ${sector}.`] : []),
    `- Proyecto: ${STACK_NAMES[stack]}.`,
    ...(text && brief.textStyle && !brief.board?.enabled
      ? [
          `- Texto principal personalizado (literal): ${JSON.stringify(brief.text)}.`,
          `- Presentación del texto: ${describeTextStyle(brief.pair ?? "Fuentes del sistema", brief.textStyle)}.`,
          "- El texto personalizado tiene prioridad como titular del inicio; conserva el nombre del negocio en la navegación. Los efectos de Letras se reservan para los otros textos de la web.",
        ]
      : []),
    "- Piezas, en el orden en que se montan:",
    ...ordered.map((p, i) => `  ${i + 1}. ${p.categoryLabel}: ${p.title}.`),
    "",
    "## 2. Antes de empezar",
    "",
    "1. Mira el proyecto: framework, enrutado, layout común, estilos globales y si ya usa GSAP u otra librería de animación.",
    "2. Monta las piezas de una en una y en el orden del brief. Después de cada una, comprueba que la web sigue funcionando y que la consola no muestra errores.",
    "3. Reutiliza lo que ya exista (tokens de color, tipografías, componentes) en vez de duplicarlo.",
    "",
    "## 3. Reglas de convivencia",
    "",
    "- **Contenido del negocio, con prioridad sobre las maquetas de las piezas:** las imágenes, productos, marcas y textos de las demos solo explican el movimiento. No determinan el sector de la web ni obligan a añadir una sección. Reutiliza el contenido y la estructura del proyecto; aplica cada efecto elegido donde encaje.",
    "- **Recursos propios:** sustituye los recursos de ejemplo (como café, granos, tazas o jarras) por imágenes y productos del negocio. No añadas una cafetería ni contenido sobre café por elegir una animación. Si faltan recursos adecuados, pide los del negocio o deja marcadores neutros identificados; no incorpores los de la demo como contenido definitivo.",
    ...(hasMicro
      ? [
          "- **Microinteracciones adaptadas a la idea del cliente:** aplica el gesto elegido a botones, enlaces o tarjetas existentes donde tenga sentido. Conserva textos, destinos, formularios y acciones reales del proyecto; elegir una microinteracción no obliga a añadir una sección de contacto ni una acción nueva. No simules compras, reservas, envíos o éxitos: comunica el resultado solo tras su respuesta real.",
        ]
      : []),
    "- **Capas:** el fondo va por debajo de todo el contenido; las capas de transición de página, por encima de todo. El contenido queda entre medias y nunca se tapa sin querer.",
    ...(hasPageTransition
      ? ["- **Una sola transición de página** para toda la web: si el proyecto ya tiene otra, sustitúyela."]
      : []),
    ...(hasBackground
      ? [
          "- **Un solo fondo animado** por página, y el texto encima con un contraste de al menos 4,5:1 también en su peor momento.",
        ]
      : []),
    "- **Movimiento reducido para todo a la vez:** una sola comprobación de `prefers-reduced-motion` que apaguen o simplifiquen todas las piezas.",
    "- **Rendimiento:** cada bucle de animación se para cuando su elemento no se ve. Anima solo `transform` y `opacity` salvo donde la pieza diga otra cosa. Objetivo: Lighthouse móvil con Rendimiento de 90 o más.",
    "- **Colores:** si los de una pieza no casan con la marca, ajústalos a la paleta de la web manteniendo los contrastes.",
    "",
  ];

  if (brief.board)
    out.push(
      ...boardPrompt({
        ...brief.board,
        nodes: brief.board.nodes.map((node) =>
          node.kind === "animation" && !ordered.some((piece) => piece.slug === node.slug)
            ? { ...node, slug: "" }
            : node,
        ),
      }),
    );

  ordered.forEach((piece, i) => {
    out.push(
      `## ${i + 4}. Pieza ${i + 1} · ${piece.categoryLabel}: ${piece.title}`,
      "",
      ...(brief.adaptation?.sourceSlug === piece.slug
        ? adaptationPrompt(brief.adaptation, piece.title, piece.values)
        : []),
      embedPiece(piece, stack),
      "",
    );
  });

  out.push(
    `## ${ordered.length + 4}. Criterios de validación de la web`,
    "",
    "- Cada pieza cumple sus propios criterios de validación.",
    "- Las piezas no se pisan: capas en su orden, una sola transición de página y un solo fondo.",
    "- A 375 y a 1440 px no hay desbordes ni texto tapado.",
    "- Con movimiento reducido, todas las piezas quedan quietas o con fundidos cortos.",
    "- La consola no muestra errores ni avisos.",
  );
  return out.join("\n");
}

function describeTextStyle(pair: string, style: TextStyle): string {
  return `pareja ${pair}; color ${style.color}; alineación ${style.alignment === "center" ? "centrada" : "a la izquierda"}; ${TEXT_MOTIONS.find((option) => option.value === style.motion)?.label.toLowerCase()}`;
}

/** Prompt independiente del editor de texto; la misma configuración se lleva al prompt de la web. */
export function composeTextPrompt({
  text,
  pair,
  style,
  stack,
}: {
  text: string;
  pair: string;
  style: TextStyle;
  stack: StackId;
}): string {
  return [
    "# Texto personalizado para mi web",
    "",
    `Integra un bloque de texto en ${STACK_NAMES[stack]}. Revisa primero la estructura y los estilos existentes.`,
    `Contenido literal: ${JSON.stringify(text)}. Conserva las mayúsculas, los acentos, los signos y los saltos de línea. No reescribas el contenido.`,
    `Estética: ${describeTextStyle(pair, style)}. Usa la primera familia de la pareja para el titular y la segunda para el texto de apoyo. Si se eligen fuentes del sistema, prioriza SF Pro del sistema en Apple e Inter como alternativa cuando esté disponible.`,
    "Reutiliza las fuentes del proyecto o carga solo las necesarias con su licencia y font-display: swap. Usa tamaños en rem y ajusta el texto en móvil sin recortes ni desbordamiento horizontal.",
    style.motion === "quieto"
      ? "Muestra el texto sin animaciones."
      : `Anima ${style.motion === "fundido" ? "solo opacity de 0 a 1" : "opacity de 0 a 1 y transform desde translateY(8px) hasta translateY(0)"} durante 600 ms con cubic-bezier(0.2, 0.8, 0.2, 1). Con prefers-reduced-motion, muestra el texto quieto y completo.`,
    "Inserta el contenido como texto, nunca mediante innerHTML. Mantén una jerarquía semántica correcta y comprueba el contraste de al menos 4,5:1 sobre el fondo real.",
  ].join("\n\n");
}

/** Valores por defecto de los parámetros de una pieza (lo que copia el constructor en su primera versión). */
/**
 * Prompt de revisión: se pega en la IA cuando ha terminado de construir la web con el prompt del constructor. Le pide
 * comprobar en el navegador lo que más falla (consola, móvil, contraste, movimiento reducido, teclado) y arreglarlo,
 * pieza a pieza.
 */
export function composeReviewPrompt({
  pieces,
  name,
}: {
  pieces: { title: string; category: string; categoryLabel: string }[];
  name?: string;
}): string {
  const ordered = [...pieces].sort(
    (a, b) => BUILD_ORDER.indexOf(a.category) - BUILD_ORDER.indexOf(b.category),
  );
  const nombre = name?.trim();
  return [
    `# Revisión de mi web${nombre ? `: ${nombre}` : ""}`,
    "",
    "Ya has construido la web con el prompt de Kinetic Prompts. Antes de darla por terminada, revísala en el navegador y arregla lo que falle. No me digas que algo está bien sin haberlo comprobado.",
    "",
    "## 1. Lo que hay que comprobar",
    "",
    "1. **Consola:** abre cada página. Ni errores ni avisos en la consola del navegador.",
    "2. **Móvil:** mírala a 375 px de ancho. Nada se sale por los lados (sin scroll horizontal), los textos se leen sin zoom y los botones se pulsan bien con el dedo (44 px como mínimo).",
    "3. **Contraste:** cada texto se lee sobre su fondo, también encima de los fondos animados: 4,5:1 como mínimo (3:1 en titulares grandes).",
    "4. **Movimiento reducido:** con «prefers-reduced-motion: reduce» no hay desplazamientos grandes ni bucles, y todo el contenido se ve y se puede usar.",
    "5. **Teclado:** se llega a todo con Tab, el foco se ve, y los menús y diálogos se cierran con Escape.",
    "6. **Fluidez:** las animaciones mueven solo transform y opacity, las imágenes llevan su tamaño y las que no se ven al cargar se cargan después.",
    "",
    "## 2. Cada pieza, en su sitio",
    "",
    ...(ordered.length
      ? ordered.map(
          (p) =>
            `- **${p.categoryLabel}: ${p.title}.** Se ve y funciona como pide el prompt, junto a las demás y sin taparlas.`,
        )
      : ["- Lo que pide el prompt se ve y funciona en todas las páginas."]),
    "",
    "## 3. Cómo responder",
    "",
    "Dime qué has comprobado, qué has arreglado y qué no has podido comprobar, y por qué.",
  ].join("\n");
}

export function paramDefaults(params: { id: string; default: ParamValue }[]): Record<string, ParamValue> {
  return Object.fromEntries(params.map((p) => [p.id, p.default]));
}

/** Colores de titular que propone el constructor cuando el elegido no se lee sobre el fondo. */
const HEADLINE_LIGHT = "#f6f3ee"; // kp-permitir-hex: color de contenido de la web del usuario
const HEADLINE_DARK = "#141311"; // kp-permitir-hex: color de contenido de la web del usuario

export type HeadlineContrast = {
  ratio: number;
  ok: boolean;
  /** El color de titular (claro u oscuro) que mejor se lee sobre el color base del fondo. */
  suggestion: string;
  tone: "claro" | "oscuro";
};

/**
 * ¿Se lee el titular sobre el fondo? Compara el color del texto de la pieza de Letras (su parámetro
 * «color») con el color base de la pieza de Fondos (su parámetro «base»), con el mínimo de 4,5:1 que
 * piden las reglas de convivencia. Es una comprobación sobre el color base: el prompt pide además
 * revisar el peor momento de la animación. Devuelve null si falta alguno de los dos colores.
 */
export function headlineContrast(
  base: ParamValue | undefined,
  text: ParamValue | undefined,
): HeadlineContrast | null {
  if (typeof base !== "string" || typeof text !== "string") return null;
  const light = contrastRatio(base, HEADLINE_LIGHT);
  const dark = contrastRatio(base, HEADLINE_DARK);
  const ratio = contrastRatio(base, text);
  return {
    ratio,
    ok: ratio >= MIN_TEXT_CONTRAST,
    suggestion: light >= dark ? HEADLINE_LIGHT : HEADLINE_DARK,
    tone: light >= dark ? "claro" : "oscuro",
  };
}
