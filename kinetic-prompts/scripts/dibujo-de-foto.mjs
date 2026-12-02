// Convierte una foto en su «plano»: líneas de tinta sobre papel, a partir de los bordes de la propia imagen
// (magnitud de Sobel sobre la luminancia suavizada) y una retícula fina de fondo. Mismo encuadre que la foto,
// así sirve como segundo estado para comparar (costura de luz).
// Uso: node scripts/dibujo-de-foto.mjs <foto> <salida.webp> [--papel "#efe9df"] [--tinta "#1f2a36"] [--umbral 0.16]
import sharp from "sharp";

const [input, output] = process.argv.slice(2);
const option = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const paper = hex(option("--papel", "#efe9df"));
const ink = hex(option("--tinta", "#1f2a36"));
const threshold = Number(option("--umbral", 0.16));

const { data, info } = await sharp(input).greyscale().blur(1.1).raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const at = (x, y) => data[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))] / 255;
const out = Buffer.alloc(W * H * 3);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const gx =
      at(x + 1, y - 1) +
      2 * at(x + 1, y) +
      at(x + 1, y + 1) -
      at(x - 1, y - 1) -
      2 * at(x - 1, y) -
      at(x - 1, y + 1);
    const gy =
      at(x - 1, y + 1) +
      2 * at(x, y + 1) +
      at(x + 1, y + 1) -
      at(x - 1, y - 1) -
      2 * at(x, y - 1) -
      at(x + 1, y - 1);
    const edge = Math.hypot(gx, gy);
    // Línea con borde suave entre el umbral y el doble del umbral.
    let a = Math.min(1, Math.max(0, (edge - threshold) / threshold)) * 0.92;
    // Retícula de fondo cada 48 px, muy tenue (papel milimetrado de plano).
    if (x % 48 === 0 || y % 48 === 0) a = Math.max(a, 0.07);
    const i = (y * W + x) * 3;
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(paper[c] * (1 - a) + ink[c] * a);
  }
}
await sharp(out, { raw: { width: W, height: H, channels: 3 } })
  .webp({ quality: 80 })
  .toFile(output);
console.log(`${output}: ${W}×${H}`);
