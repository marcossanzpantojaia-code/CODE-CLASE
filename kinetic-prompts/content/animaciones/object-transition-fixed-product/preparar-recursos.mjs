// Prepara los recursos de «Producto fijo, entorno que cambia» a partir de las imágenes del usuario
// (content/animaciones/object-transition-pour/preview/recursos/). Uso:
//   node content/animaciones/object-transition-fixed-product/preparar-recursos.mjs
// - taza.webp: la misma taza recortada (se copia).
// - granos.webp: la foto de granos, para el fondo del segundo acto (se copia).
// - grano-cerca-N.webp: granos sueltos recortados de la foto con una elipse girada y suavizada.
//   Van muy desenfocados (primer plano): el desenfoque disimula el recorte.
//   El desenfoque va horneado en la imagen: con filter: blur() en vivo, el pintado cuesta (REC-003 §7).
import { copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const from = join(here, "..", "object-transition-pour", "preview", "recursos");
const to = join(here, "preview", "recursos");
copyFileSync(join(from, "taza.webp"), join(to, "taza.webp"));
copyFileSync(join(from, "granos.webp"), join(to, "granos.webp"));

// Granos elegidos en granos.webp: recorte, centro de la elipse, semiejes y giro (medidos a ojo sobre la foto).
const BEANS = [
  { crop: { left: 540, top: 360, width: 420, height: 360 }, cx: 207, cy: 186, a: 192, b: 136, rot: -24 },
  { crop: { left: 920, top: 260, width: 400, height: 300 }, cx: 196, cy: 152, a: 180, b: 112, rot: -11 },
  { crop: { left: 350, top: 190, width: 360, height: 380 }, cx: 178, cy: 186, a: 178, b: 132, rot: -62 },
];
const PAD = 60; // margen transparente para que el desenfoque no se corte

for (const [i, bean] of BEANS.entries()) {
  // Solo primer plano: los granos nítidos se notaban recortados con una elipse (textura del vecino en el
  // borde), y REC-003 pide no fingir ingredientes con formas. El plano lejano es la propia foto.
  for (const [name, inset, feather, blur, width] of [["cerca", 0.98, 10, 9, 360]]) {
    const W = bean.crop.width + PAD * 2, H = bean.crop.height + PAD * 2;
    const mask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="f"><feGaussianBlur stdDeviation="${feather}"/></filter></defs>` +
        `<ellipse cx="${bean.cx + PAD}" cy="${bean.cy + PAD}" rx="${bean.a * inset}" ry="${bean.b * inset}" transform="rotate(${bean.rot} ${bean.cx + PAD} ${bean.cy + PAD})" fill="#fff" filter="url(#f)"/></svg>`,
    );
    const photo = await sharp(join(from, "granos.webp"))
      .extract(bean.crop)
      .extend({ top: PAD, bottom: PAD, left: PAD, right: PAD, extendWith: "mirror" })
      .toBuffer();
    const alpha = await sharp(mask).extractChannel(0).toBuffer();
    // Cada paso en su propia tubería: sharp no encadena bien unir el alfa, desenfocar y recortar.
    let png = await sharp(photo).joinChannel(alpha).png().toBuffer();
    // Desenfoque sobre la imagen ya recortada; sharp lo aplica con el alfa premultiplicado (sin halo oscuro).
    if (blur > 1) png = await sharp(png).blur(blur).png().toBuffer();
    png = await sharp(png).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).png().toBuffer();
    const out = join(to, `grano-${name}-${i + 1}.webp`);
    await sharp(png).resize({ width }).webp({ quality: 80, alphaQuality: 90 }).toFile(out);
    const meta = await sharp(out).metadata();
    console.log(out.split("/").pop(), meta.width, meta.height);
  }
}

// Máscara de la silueta de la taza para la copia clara del titular. Va dentro del HTML como data: URI:
// las máscaras CSS se piden con CORS, y en el iframe con sandbox de la app (origen opaco) un archivo
// suelto no cargaría. Solo el alfa, en blanco y a 360 px de ancho: unos pocos KB.
{
  const { readFileSync, writeFileSync } = await import("node:fs");
  const alpha = await sharp(join(to, "taza.webp")).extractChannel(3).resize({ width: 360 }).toBuffer();
  const meta = await sharp(alpha).metadata();
  const white = await sharp({ create: { width: meta.width, height: meta.height, channels: 3, background: "#fff" } }).png().toBuffer();
  const png = await sharp(white).joinChannel(alpha).png({ compressionLevel: 9, palette: true }).toBuffer();
  const uri = `data:image/png;base64,${png.toString("base64")}`;
  const html = join(here, "preview", "index.html");
  const src = readFileSync(html, "utf8");
  const next = src.replace(/\/\* mascara:inicio \*\/[\s\S]*?\/\* mascara:fin \*\//, `/* mascara:inicio */ --mascara-taza: url("${uri}"); /* mascara:fin */`);
  if (next === src && !src.includes(uri)) throw new Error("No encuentro los marcadores de la máscara en index.html");
  writeFileSync(html, next);
  console.log(`máscara de la taza: ${png.length} bytes en index.html`);
}
