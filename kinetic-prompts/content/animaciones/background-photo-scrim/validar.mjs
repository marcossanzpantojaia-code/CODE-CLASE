// Comprobaciones propias de «Foto con velo». Las de «sin animación» las hace el validador general.
// Contraste sobre la foto: método de TEST-003 (texto transparente, captura de su caja, contraste de la tinta
// con cada píxel real del fondo; criterio en el percentil 10).
import { readFileSync } from "node:fs";
import sharp from "sharp";

const DIRECTIONS = ["Desde la izquierda", "Desde abajo", "Por igual"];
// Las fotos salen del propio item.json: añadir un nicho no obliga a tocar estas comprobaciones.
const item = JSON.parse(readFileSync(new URL("./item.json", import.meta.url), "utf8"));
const PHOTOS = item.params.find((param) => param.id === "photo").options;
const visibleLoaded = (page) =>
  page.waitForFunction(() => {
    const img = [...document.querySelectorAll("#fondo img")].find((i) => !i.hidden);
    return img && img.complete && img.naturalWidth > 0;
  });

async function composite(page, selector) {
  const target = page.locator(selector);
  const ink = await target.evaluate((el) => getComputedStyle(el).color.match(/\d+/g).slice(0, 3).map(Number));
  await target.evaluate((el) => {
    el.style.color = "transparent";
    el.style.webkitTextFillColor = "transparent";
  });
  const box = await target.boundingBox();
  const png = await page.screenshot({ clip: box });
  await target.evaluate((el) => {
    el.style.color = "";
    el.style.webkitTextFillColor = "";
  });
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const lum = (c) =>
    c
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const inkLum = lum(ink);
  const ratios = [];
  for (let i = 0; i < data.length; i += info.channels) {
    const l = lum([data[i], data[i + 1], data[i + 2]]);
    ratios.push((Math.max(l, inkLum) + 0.05) / (Math.min(l, inkLum) + 0.05));
  }
  ratios.sort((a, b) => a - b);
  return { p10: ratios[Math.floor(ratios.length * 0.1)], min: ratios[0] };
}

export const checks = [
  {
    name: "El texto se lee sobre las dos fotos con el velo (p10: titular ≥ 3:1; texto y rótulos ≥ 4,5:1) en las tres direcciones y en 390 y 1440 px",
    async run(page, { base, send }) {
      const original = page.viewportSize();
      const out = [];
      let ok = true;
      try {
        for (const viewport of [
          { width: 1440, height: 900 },
          { width: 390, height: 844 },
        ]) {
          await page.setViewportSize(viewport);
          await page.goto(`${base}?loop=0`, { waitUntil: "load" });
          for (const photo of PHOTOS)
          for (const direction of DIRECTIONS) {
            await send(page, { type: "kp:params", params: { photo, direction } });
            await visibleLoaded(page);
            const title = await composite(page, "h1");
            const text = await composite(page, ".titular p");
            const labels = [];
            for (const selector of ["header span:first-child", "header span:last-child", "footer span:first-child", "footer span:last-child"])
              labels.push((await composite(page, selector)).p10);
            const worstLabel = Math.min(...labels);
            ok = ok && title.p10 >= 3 && text.p10 >= 4.5 && worstLabel >= 4.5;
            out.push(`${viewport.width} px ${photo} «${direction}»: titular ${title.p10.toFixed(2)}, texto ${text.p10.toFixed(2)}, rótulos ${worstLabel.toFixed(2)}`);
          }
        }
      } finally {
        if (original) await page.setViewportSize(original);
        await send(page, { type: "kp:params", params: { photo: PHOTOS[0], direction: "Desde la izquierda" } });
      }
      return { ok, detail: out.join("; ") };
    },
  },
  {
    name: "Con un velo claro el texto pasa a tinta oscura",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      await send(page, { type: "kp:params", params: { base: "#f4efe6" } });
      const ink = await page.evaluate(() => getComputedStyle(document.querySelector("h1")).color);
      await send(page, { type: "kp:params", params: { base: "#140d07" } });
      return { ok: ink === "rgb(20, 22, 26)", detail: ink };
    },
  },
  {
    name: "Las fotos son decorativas, cargan enteras, pesan menos de 300 KB y se ve solo la elegida",
    async run(page, { base, send }) {
      const sizes = {};
      page.on("response", async (r) => {
        if (/recursos\/\w+\.webp$/.test(r.url())) sizes[r.url().split("/").pop()] = (await r.body()).length;
      });
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      // Se eligen todas, una a una (las ocultas se cargan al elegirlas), y se acaba en la última.
      for (const photo of PHOTOS) {
        await send(page, { type: "kp:params", params: { photo } });
        await visibleLoaded(page);
      }
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const imgs = [...document.querySelectorAll("#fondo img")];
        return {
          alt: imgs.every((img) => img.getAttribute("alt") === ""),
          hidden: document.getElementById("fondo").getAttribute("aria-hidden"),
          loaded: imgs.every((img) => img.complete && img.naturalWidth > 0),
          visible: imgs.filter((img) => getComputedStyle(img).display !== "none").map((img) => img.dataset.foto),
          fit: getComputedStyle(imgs[0]).objectFit,
        };
      });
      await send(page, { type: "kp:params", params: { photo: PHOTOS[0] } });
      const weights = Object.values(sizes);
      return {
        ok: r.alt && r.hidden === "true" && r.loaded && r.fit === "cover" && r.visible.join() === PHOTOS.at(-1) &&
          weights.length === PHOTOS.length && weights.every((b) => b < 300 * 1024),
        detail: `${JSON.stringify(r)}; ${Object.entries(sizes).map(([f, b]) => `${f} ${Math.round(b / 1024)} KB`).join(", ")}`,
      };
    },
  },
  {
    name: "Modo capa: sin texto, página transparente y la foto con el velo en su capa",
    async run(page, { base }) {
      await page.goto(`${base}?modo=capa`, { waitUntil: "load" });
      const r = await page.evaluate(() => ({
        html: getComputedStyle(document.documentElement).backgroundColor,
        texto: getComputedStyle(document.querySelector(".contenido")).display,
        foto: document.querySelector("#fondo img").naturalWidth > 0,
        velo: getComputedStyle(document.getElementById("fondo"), "::after").backgroundImage.includes("linear-gradient"),
      }));
      return {
        ok: r.html === "rgba(0, 0, 0, 0)" && r.texto === "none" && r.foto && r.velo,
        detail: JSON.stringify(r),
      };
    },
  },
];
