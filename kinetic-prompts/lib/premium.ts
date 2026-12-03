/** Webs premium (content/webs/<slug>/item.json), preparadas en el servidor para la vitrina. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export type PremiumWeb = {
  slug: string;
  title: string;
  summary: string;
  pages: string[];
  acts: string[];
  cover: string;
  demo: string;
  /** Tiene plantilla.json: se puede personalizar eligiendo opciones, sin prompts. */
  configurable: boolean;
};

const ROOT = () => join(process.cwd(), "content", "webs");

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}

export function getPremiumWebs(): PremiumWeb[] {
  if (!existsSync(ROOT())) return [];
  return readdirSync(ROOT(), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(ROOT(), entry.name, "item.json")))
    .map((entry) => {
      const slug = entry.name;
      const item = JSON.parse(readFileSync(join(ROOT(), slug, "item.json"), "utf8")) as Record<string, unknown>;
      if (typeof item.title !== "string" || typeof item.summary !== "string" || typeof item.cover !== "string") {
        throw new Error(`content/webs/${slug}/item.json: faltan title, summary o cover`);
      }
      return {
        slug,
        title: item.title,
        summary: item.summary,
        pages: isStringArray(item.pages) ? item.pages : [],
        acts: isStringArray(item.acts) ? item.acts : [],
        cover: `/contenido/webs/${slug}/${item.cover}`,
        demo: `/contenido/webs/${slug}/preview/index.html`,
        configurable: existsSync(join(ROOT(), slug, "plantilla.json")),
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title, "es"));
}
