#!/usr/bin/env node
/**
 * Recursos de la portada estrella (docs/PORTADA_ESTRELLA.md), hechos con sharp a partir de content/:
 *
 *   public/app/portada/destacados/<slug>.webp       imagen de la tarjeta (1200 px)
 *   public/app/portada/destacados/<slug>-prof.webp  mapa de profundidad propio (400 px, gris)
 *   public/app/portada/marco.webp (+ -prof)          imagen de estudio APP-2 del acto 4 (1200 × 900)
 *   public/app/portada/tunel.webp                    atlas con los pósters de todas las piezas publicadas
 *   public/app/portada/tunel.json                    filas, columnas y número de pósters del atlas
 *
 * El mapa de profundidad es una estimación (no hay escáner): lo que se distingue del fondo (color
 * alejado del de los bordes de la foto, muy desenfocado), cercanía al centro y altura en el encuadre (lo
 * de abajo suele estar más cerca). Basta para el parallax de la lámina, que solo desplaza unos píxeles.
 *
 * Uso: node scripts/portada-recursos.mjs   (después de npm run contenido)
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "public", "app", "portada");
const ANIM = join(ROOT, "content", "animaciones");
const WEBS = join(ROOT, "content", "webs");

const DESTACADOS = [
  { slug: "corvo", src: join(WEBS, "corvo", "preview", "recursos", "carretera.webp") },
  { slug: "basalto", src: join(WEBS, "basalto", "preview", "recursos", "torre.webp") },
  ...[
    "scene-flight-globe",
    "scene-city-rise",
    "object-light-seam",
    "hero-window-reveal",
    "scene-mobius-ribbon",
    "background-silk-aurora",
  ].map((slug) => ({ slug, src: join(ANIM, slug, "media", "poster.webp") })),
];

async function profundidad(src, dest) {
  const W = 400;
  const { data, info } = await sharp(src)
    .resize({ width: W })
    .removeAlpha()
    .blur(10)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: ch } = info;
  // Color medio de los bordes: casi siempre es el fondo.
  const borde = [0, 0, 0];
  let n = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (x > 6 && x < w - 7 && y > 6 && y < h - 7) continue;
      for (let c = 0; c < 3; c++) borde[c] += data[(y * w + x) * ch + c];
      n++;
    }
  for (let c = 0; c < 3; c++) borde[c] /= n;
  const dif = new Float32Array(w * h);
  let max = 1;
  for (let i = 0; i < w * h; i++) {
    const d = Math.hypot(data[i * ch] - borde[0], data[i * ch + 1] - borde[1], data[i * ch + 2] - borde[2]);
    dif[i] = d;
    if (d > max) max = d;
  }
  const out = Buffer.alloc(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const s = dif[y * w + x] / max;
      const dx = (x / w - 0.5) * 1.6;
      const dy = (y / h - 0.55) * 1.9;
      const radial = Math.max(0, 1 - Math.hypot(dx, dy));
      const d = 0.5 * s + 0.28 * radial + 0.22 * (y / h);
      out[y * w + x] = Math.round(Math.min(1, Math.max(0, d)) * 255);
    }
  await sharp(out, { raw: { width: w, height: h, channels: 1 } })
    .blur(6)
    .webp({ quality: 70 })
    .toFile(dest);
}

async function destacados() {
  const dir = join(OUT, "destacados");
  mkdirSync(dir, { recursive: true });
  for (const d of DESTACADOS) {
    if (!existsSync(d.src)) throw new Error(`falta ${d.src}`);
    await sharp(d.src)
      .resize({ width: 1200, height: 780, fit: "cover", position: "attention" })
      .webp({ quality: 78 })
      .toFile(join(dir, `${d.slug}.webp`));
    await profundidad(join(dir, `${d.slug}.webp`), join(dir, `${d.slug}-prof.webp`));
    console.log("destacado", d.slug);
  }
}

async function tunel() {
  const publicados = readdirSync(ANIM, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((slug) => {
      const f = join(ANIM, slug, "item.json");
      if (!existsSync(f)) return false;
      const item = JSON.parse(readFileSync(f, "utf8"));
      return item.status === "VALIDADO" && existsSync(join(ANIM, slug, "media", "poster.webp"));
    })
    .sort();
  const TW = 256;
  const TH = 160;
  const cols = 8;
  const filas = Math.ceil(publicados.length / cols);
  const teselas = await Promise.all(
    publicados.map(async (slug, i) => ({
      input: await sharp(join(ANIM, slug, "media", "poster.webp"))
        .resize(TW, TH, { fit: "cover" })
        .toBuffer(),
      left: (i % cols) * TW,
      top: Math.floor(i / cols) * TH,
    })),
  );
  await sharp({
    create: { width: cols * TW, height: filas * TH, channels: 3, background: { r: 0, g: 0, b: 0 } },
  })
    .composite(teselas)
    .webp({ quality: 72 })
    .toFile(join(OUT, "tunel.webp"));
  writeFileSync(
    join(OUT, "tunel.json"),
    JSON.stringify({ columnas: cols, filas, total: publicados.length }) + "\n",
  );
  console.log("túnel", publicados.length, "pósters");
}

async function marco() {
  const src = join(ROOT, "recursos-app", "originales", "camino-crear.webp");
  await sharp(src)
    .resize({ width: 1200, height: 900, fit: "cover", position: "right" })
    .webp({ quality: 80 })
    .toFile(join(OUT, "marco.webp"));
  await profundidad(join(OUT, "marco.webp"), join(OUT, "marco-prof.webp"));
  console.log("marco");
}

mkdirSync(OUT, { recursive: true });
await destacados();
await marco();
await tunel();
