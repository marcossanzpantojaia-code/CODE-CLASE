// Inspección R1 (CASE-004) de una web de referencia: qué técnica hay detrás de cada transición, sin copiar código.
// Registra lienzos y contextos, vídeos, secuencias de fotogramas, modelos 3D, librerías, scroll-timeline, View
// Transitions y elementos fijos, y guarda una hoja con 11 capturas del recorrido.
// Uso: node scripts/inspeccionar-referencia.mjs <carpeta salida> <nombre> <url>
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
const [, , out, name, url] = process.argv;
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36",
  locale: "es-ES",
});
const page = await context.newPage();
await page.addInitScript(() => {
  const k = (window.__kp = { contexts: {}, vt: 0 });
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, o) {
    k.contexts[t] = (k.contexts[t] || 0) + 1;
    return gc.call(this, t, o);
  };
  if (document.startViewTransition) {
    const v = document.startViewTransition.bind(document);
    document.startViewTransition = (...a) => {
      k.vt++;
      return v(...a);
    };
  }
});
const reqs = [];
page.on("response", async (r) => {
  try {
    const h = r.headers();
    reqs.push({
      url: r.url(),
      type: r.request().resourceType(),
      ct: h["content-type"] || "",
      len: Number(h["content-length"] || 0),
    });
  } catch {}
});
try {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
} catch (e) {
  console.log("carga:", e.message.slice(0, 80));
}
await page.waitForTimeout(4000);
// Cierra banners de cookies comunes (solo botones de aceptar/rechazar visibles).
for (const label of [/aceptar/i, /accept/i, /agree/i, /rechazar/i, /reject/i, /entendido/i, /got it/i]) {
  const b = page.getByRole("button", { name: label }).first();
  if (await b.isVisible().catch(() => false)) {
    await b.click().catch(() => {});
    await page.waitForTimeout(800);
    break;
  }
}
const height = await page.evaluate(() => document.documentElement.scrollHeight);
const shots = [];
const steps = 10;
for (let i = 0; i <= steps; i++) {
  const y = Math.round(((height - 900) * i) / steps);
  for (let k = 0; k < 6; k++) {
    await page.mouse.wheel(0, 0);
    await page.evaluate((y) => window.scrollTo(0, y), Math.round((y * (k + 1)) / 6));
  }
  await page.waitForTimeout(1300);
  shots.push(await page.screenshot());
}
const info = await page.evaluate(() => {
  const css = [...document.styleSheets]
    .map((s) => {
      try {
        return [...s.cssRules].map((r) => r.cssText).join("\n");
      } catch {
        return "";
      }
    })
    .join("\n");
  const all = [...document.querySelectorAll("*")];
  const sticky = all.filter((e) => ["sticky", "fixed"].includes(getComputedStyle(e).position)).length;
  return {
    title: document.title,
    altura: document.documentElement.scrollHeight,
    lienzos: document.querySelectorAll("canvas").length,
    contextos: window.__kp.contexts,
    videos: [...document.querySelectorAll("video")]
      .map((v) => ({
        src: (v.currentSrc || v.src || "").split("/").pop().slice(0, 60),
        auto: v.autoplay,
        loop: v.loop,
        muted: v.muted,
        w: v.clientWidth,
      }))
      .slice(0, 12),
    nVideos: document.querySelectorAll("video").length,
    libs: {
      gsap: !!window.gsap,
      ScrollTrigger: !!window.ScrollTrigger,
      lenis: document.documentElement.className.includes("lenis") || !!window.lenis,
      three: !!window.THREE || !!window.__THREE__,
      barba: !!window.barba,
      swup: !!window.swup,
      webflow: !!window.Webflow,
      framer: !!document.querySelector("[data-framer-name]"),
      next: !!window.__NEXT_DATA__ || !!document.querySelector("#__next"),
      nuxt: !!window.__NUXT__,
    },
    scrollTimeline: /animation-timeline|view-timeline|scroll-timeline/.test(css),
    viewTransitionCss: /view-transition/.test(css),
    viewTransitions: window.__kp.vt,
    fijos: sticky,
    clipPath: (css.match(/clip-path/g) || []).length,
    mixBlend: (css.match(/mix-blend-mode/g) || []).length,
    fuentes: [...new Set([...document.fonts].map((f) => f.family.replace(/"/g, "")))].slice(0, 6),
  };
});
const imgs = reqs.filter((r) => r.type === "image");
const seq = imgs.filter((r) => /[_-]?\d{3,5}\.(webp|jpe?g|png|avif)(\?|$)/i.test(r.url));
const media = reqs.filter((r) => r.type === "media" || /video\/|\.mp4|\.webm|\.m3u8/.test(r.ct + r.url));
const models = reqs.filter((r) => /\.(glb|gltf|drc|ktx2|hdr|exr|basis)(\?|$)/i.test(r.url));
const report = {
  name,
  url,
  ...info,
  peticiones: reqs.length,
  imagenes: imgs.length,
  secuencia: seq.length,
  ejemplosSecuencia: seq.slice(0, 3).map((r) => r.url.split("/").pop().slice(0, 50)),
  medios: media.length,
  ejemplosMedios: media.slice(0, 4).map((r) => r.url.split("/").pop().slice(0, 60)),
  modelos3d: models.map((r) => r.url.split("/").pop().slice(0, 50)).slice(0, 6),
  mb: +(reqs.reduce((a, r) => a + r.len, 0) / 1e6).toFixed(1),
};
writeFileSync(`${out}/${name}.json`, JSON.stringify(report, null, 2));
const TW = 360,
  TH = 225;
const tiles = await Promise.all(
  shots.map(async (s, i) => ({
    input: await sharp(s).resize(TW, TH).toBuffer(),
    left: (i % 6) * (TW + 6),
    top: Math.floor(i / 6) * (TH + 6),
  })),
);
await sharp({ create: { width: 6 * (TW + 6), height: 2 * (TH + 6), channels: 3, background: "#fff" } })
  .composite(tiles)
  .png()
  .toFile(`${out}/${name}.png`);
console.log(JSON.stringify(report).slice(0, 900));
await browser.close();
