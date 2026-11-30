import { EMPTY_ADAPTATION, readAdaptation, type Adaptation } from "./creative-project";

export const LAYOUTS = ["conservar", "producto", "centrado", "editorial"] as const;
export type AssistantProposal = {
  mode: "guia" | "ia";
  message: string;
  adaptation: Adaptation;
  layout: (typeof LAYOUTS)[number];
  heading: string;
  description: string;
  cta: string;
  speed: "conservar" | "lento" | "rapido";
};
export type AssistantPiece = { slug: string; title: string; category: string; summary?: string };
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function guidedProposal(
  request: string,
  pieces: AssistantPiece[],
  previous = EMPTY_ADAPTATION,
): AssistantProposal {
  const query = normalize(request);
  const aliases: Record<string, string[]> = {
    "scene-sculptural-torus": ["anillo", "toro"],
    "scene-mobius-ribbon": ["mobius", "cinta"],
    "scene-wave-monoliths": ["monolitos"],
    "scene-orbital-satellites": ["satelites", "orbitas"],
    "scene-kinetic-helix": ["torre", "helicoidal"],
    "scene-particle-morph": ["nucleo", "particulas 3d"],
  };
  const item =
    pieces.find(
      (p) =>
        query.includes(normalize(p.title)) || (aliases[p.slug] ?? []).some((alias) => query.includes(alias)),
    ) ??
    pieces.find((p) => p.slug === previous.sourceSlug) ??
    pieces.find((p) => p.slug === "scene-sculptural-torus") ??
    pieces[0];
  const candidates = [
    ...request.matchAll(/\b(?:con|por)\s+(?:(?:las|los|la|el|unas|unos|un|una)\s+)?([^.!?\n]{2,160})/gi),
  ];
  const extracted = candidates
    .map((candidate) => candidate[1].split(/\s+(?:pero|y\s+(?:quiero|cambia|m[aá]s|menos))/i)[0].trim())
    .find(
      (candidate) =>
        !/^(?:texto|titular|bot[oó]n|cta|fondo|estructura|portada|m[aá]rgenes?|tipograf[ií]a|letras?|el mismo movimiento|nuestras animaciones)\b/i.test(
          candidate,
        ),
    );
  const subject = extracted || previous.subject;
  return {
    mode: "guia",
    speed: /mas lento|despacio|ralenti/.test(query)
      ? "lento"
      : /mas rapido|acelera/.test(query)
        ? "rapido"
        : "conservar",
    message:
      "He preparado una adaptación editable con las piezas de la biblioteca. Revisa el objeto y la estructura antes de aplicarla. La guía local conserva tu petición literal.",
    adaptation: readAdaptation({
      sourceSlug: item?.slug ?? "",
      subject,
      request,
      instructions: [previous.instructions, request].filter(Boolean).join("\n").slice(-1600),
      resource: normalize(subject) === normalize(previous.subject) ? previous.resource : "",
    }),
    layout: /centrad[oa]/.test(query)
      ? "centrado"
      : /editorial/.test(query)
        ? "editorial"
        : /estructura|portada|pagina|web/.test(query) && !previous.subject
          ? "producto"
          : "conservar",
    heading: "",
    description: "",
    cta: "",
  };
}
export function readProposal(
  raw: unknown,
  pieces: AssistantPiece[],
  previous: Adaptation,
  request: string,
  mode: "guia" | "ia",
): AssistantProposal {
  const fallback = guidedProposal(request, pieces, previous);
  if (!raw || typeof raw !== "object") return fallback;
  const p = raw as Record<string, unknown>,
    a = readAdaptation({
      sourceSlug: p.sourceSlug,
      subject: p.subject,
      instructions: p.instructions,
      request,
      resource: previous.resource,
    });
  if (!pieces.some((i) => i.slug === a.sourceSlug)) a.sourceSlug = fallback.adaptation.sourceSlug;
  if (!a.subject) a.subject = previous.subject;
  if (normalize(a.subject) !== normalize(previous.subject)) a.resource = "";
  const limited = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  return {
    mode,
    message: limited(p.message, 600) || fallback.message,
    adaptation: a,
    layout: LAYOUTS.includes(p.layout as (typeof LAYOUTS)[number])
      ? (p.layout as (typeof LAYOUTS)[number])
      : "conservar",
    heading: limited(p.heading, 180),
    description: limited(p.description, 180),
    cta: limited(p.cta, 64),
    speed: p.speed === "lento" || p.speed === "rapido" ? p.speed : "conservar",
  };
}
