// Auditoría 3D: mide cada demo WebGL del catálogo tal como se publica, sin tocarla.
// Uso: node scripts/auditar-3d.mjs [salida.json] [slug…]  (por defecto, todas las piezas 3D y los fondos WebGL)
// Mide: llamadas de dibujo y vértices por fotograma, intervalos de requestAnimationFrame, tamaño real del lienzo
// frente al CSS, curva de velocidad (diferencia de píxeles entre fases congeladas), cierre del bucle, pérdida y
// recuperación del contexto, y limpieza al salir (pagehide). Con GPU por software (SwiftShader), los tiempos
// sirven para comparar piezas entre sí, no como cifra absoluta.
import { createServer } from "node:http";
import {
  createReadStream,
  existsSync,
  statSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  mkdirSync,
} from "node:fs";
import { join, normalize, extname, dirname } from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

const ROOT = "content/animaciones";
const [, , OUT = "docs/auditoria-3d/mediciones.json", ...only] = process.argv;
const isWebGL = (slug) => {
  const dir = join(ROOT, slug, "preview");
  return readdirSync(dir).some(
    (f) => /\.(html|js)$/.test(f) && /getContext\(\s*["']webgl/.test(readFileSync(join(dir, f), "utf8")),
  );
};
const SLUGS = only.length
  ? only
  : readdirSync(ROOT).filter(
      (s) => existsSync(join(ROOT, s, "item.json")) && (s.startsWith("scene-") || isWebGL(s)),
    );
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

function serve(dir) {
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(
      /^([/\\])+/,
      "",
    );
    const file = join(dir, path || "index.html");
    if (!file.startsWith(dir) || !existsSync(file) || statSync(file).isDirectory())
      return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  return new Promise((r) => server.listen(0, "127.0.0.1", () => r(server)));
}

// Se inyecta antes de que la demo cree su contexto.
const INSTRUMENT = () => {
  const s = (window.__kp3d = {
    frames: [],
    cur: { draws: 0, verts: 0 },
    created: { buffer: 0, program: 0, shader: 0, texture: 0 },
    deleted: { buffer: 0, program: 0, shader: 0, texture: 0 },
    uploads: 0,
    uploadBytes: 0,
    ctx: null,
    kind: null,
  });
  const wrap = (proto, name, fn) => {
    const orig = proto[name];
    if (!orig) return;
    proto[name] = function (...a) {
      fn.call(this, a);
      return orig.apply(this, a);
    };
  };
  for (const P of [window.WebGLRenderingContext?.prototype, window.WebGL2RenderingContext?.prototype].filter(
    Boolean,
  )) {
    wrap(P, "drawArrays", (a) => {
      s.cur.draws++;
      s.cur.verts += a[2];
    });
    wrap(P, "drawElements", (a) => {
      s.cur.draws++;
      s.cur.verts += a[1];
    });
    wrap(P, "drawArraysInstanced", (a) => {
      s.cur.draws++;
      s.cur.verts += a[2] * a[3];
    });
    wrap(P, "bufferData", (a) => {
      s.uploads++;
      s.uploadBytes += a[1]?.byteLength ?? (typeof a[1] === "number" ? a[1] : 0);
    });
    for (const k of ["buffer", "program", "shader", "texture"]) {
      const K = k[0].toUpperCase() + k.slice(1);
      wrap(P, "create" + K, () => s.created[k]++);
      wrap(P, "delete" + K, (a) => {
        if (a[0]) s.deleted[k]++;
      });
    }
  }
  const getExt = WebGLRenderingContext.prototype.getExtension;
  WebGLRenderingContext.prototype.getExtension = function (n) {
    const e = getExt.call(this, n);
    if (e && n === "ANGLE_instanced_arrays" && !e.__kp) {
      const o = e.drawArraysInstancedANGLE.bind(e);
      e.drawArraysInstancedANGLE = (m, f, c, i) => {
        s.cur.draws++;
        s.cur.verts += c * i;
        return o(m, f, c, i);
      };
      e.__kp = 1;
    }
    return e;
  };
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, opts) {
    const c = gc.call(this, type, opts);
    if (c && !s.ctx) {
      s.kind = type;
      s.ctx = opts ?? {};
      s.canvas = this;
    }
    if (type === "2d" && c && !c.__kp) {
      c.__kp = 1;
      for (const m of ["fill", "stroke", "fillRect", "drawImage", "arc"]) {
        const o = c[m].bind(c);
        c[m] = (...a) => {
          if (m !== "arc") s.cur.draws++;
          else s.cur.verts++;
          return o(...a);
        };
      }
    }
    return c;
  };
  const raf = window.requestAnimationFrame.bind(window);
  let last = 0;
  const tick = (t) => {
    if (last) s.frames.push({ dt: t - last, draws: s.cur.draws, verts: s.cur.verts });
    last = t;
    s.cur = { draws: 0, verts: 0 };
    raf(tick);
  };
  raf(tick);
};

const pct = (arr, p) => {
  if (!arr.length) return null;
  const v = [...arr].sort((a, b) => a - b);
  return +v[Math.min(v.length - 1, Math.floor((p / 100) * v.length))].toFixed(2);
};

async function grey(png) {
  return sharp(png).resize(240).greyscale().raw().toBuffer();
}

const browser = await chromium.launch();
const report = [];
for (const slug of SLUGS) {
  const dir = join(process.cwd(), ROOT, slug, "preview");
  const item = JSON.parse(readFileSync(join(ROOT, slug, "item.json"), "utf8"));
  const dur = (item.params.find((p) => p.id === "duration")?.default ?? 7) * 1000;
  const server = await serve(dir);
  const base = `http://127.0.0.1:${server.address().port}/index.html`;
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.addInitScript(INSTRUMENT);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(base);
  await page.waitForTimeout(800);
  await page.evaluate(() => (window.__kp3d.frames = []));
  await page.waitForTimeout(3000);
  const live = await page.evaluate(() => {
    const s = window.__kp3d,
      c = s.canvas;
    const r = c?.getBoundingClientRect();
    return {
      kind: s.kind,
      ctx: s.ctx && {
        antialias: s.ctx.antialias,
        alpha: s.ctx.alpha,
        depth: s.ctx.depth,
        powerPreference: s.ctx.powerPreference,
      },
      frames: s.frames,
      canvas: c
        ? {
            w: c.width,
            h: c.height,
            cssW: Math.round(r.width),
            cssH: Math.round(r.height),
            dpr: devicePixelRatio,
          }
        : null,
      uploads: s.uploads,
      uploadBytes: s.uploadBytes,
      created: { ...s.created },
    };
  });
  const dts = live.frames.map((f) => f.dt);
  const drawn = live.frames.filter((f) => f.draws > 0);
  // Curva de velocidad: 48 fases congeladas a lo largo de un ciclo; diferencia media entre fases vecinas.
  const target = (await page.locator("#objeto").count())
    ? page.locator("#objeto")
    : page.locator("canvas").first();
  const steps = 48;
  const diffs = [];
  let prev = null;
  for (let k = 0; k <= steps; k++) {
    await page.evaluate(
      (at) => {
        for (const a of document.getAnimations()) {
          a.pause();
          a.currentTime = at;
        }
      },
      (k / steps) * dur,
    );
    await page.waitForTimeout(70);
    const g = await grey(await target.screenshot());
    if (prev) {
      let sum = 0;
      for (let i = 0; i < g.length; i++) sum += Math.abs(g[i] - prev[i]);
      diffs.push(+(sum / g.length).toFixed(3));
    }
    prev = g;
  }
  const med = pct(diffs, 50) || 1e-6;
  const curve = {
    diffs,
    min: Math.min(...diffs),
    max: Math.max(...diffs),
    median: med,
    // Saltos de velocidad entre pasos vecinos (MOT-002: ≤ 2× la mediana en las uniones).
    maxJump: +Math.max(...diffs.slice(1).map((d, i) => Math.abs(d - diffs[i]))).toFixed(3),
    holds: diffs.filter((d) => d < med * 0.15).length,
    cycleCloses: diffs.length > 0,
  };
  // Cierre del bucle: fase 0 frente a fase = duración.
  await page.evaluate(() => {
    for (const a of document.getAnimations()) {
      a.pause();
      a.currentTime = 0;
    }
  });
  await page.waitForTimeout(70);
  const g0 = await grey(await target.screenshot());
  await page.evaluate((d) => {
    for (const a of document.getAnimations()) {
      a.pause();
      a.currentTime = d - 1;
    }
  }, dur);
  await page.waitForTimeout(70);
  const g1 = await grey(await target.screenshot());
  let loopGap = 0;
  for (let i = 0; i < g0.length; i++) loopGap += Math.abs(g0[i] - g1[i]);
  curve.loopGap = +(loopGap / g0.length).toFixed(3);
  // Reanudar, pérdida y recuperación de contexto.
  await page.evaluate(() => {
    for (const a of document.getAnimations()) a.play();
  });
  let ctxLoss = null;
  if (live.kind === "webgl" || live.kind === "webgl2") {
    ctxLoss = await page.evaluate(async () => {
      const s = window.__kp3d,
        gl = s.canvas.getContext(s.kind),
        ext = gl.getExtension("WEBGL_lose_context");
      if (!ext) return { ext: false };
      ext.loseContext();
      await new Promise((r) => setTimeout(r, 300));
      const during = {
        canvasHidden: s.canvas.hidden,
        fallbackShown: !!document.querySelector("#respaldo:not([hidden]), .respaldo:not([hidden])"),
      };
      ext.restoreContext();
      await new Promise((r) => setTimeout(r, 600));
      s.frames = [];
      await new Promise((r) => setTimeout(r, 500));
      return {
        ext: true,
        during,
        drawsAfterRestore: s.frames.reduce((a, f) => a + f.draws, 0),
        canvasHiddenAfter: s.canvas.hidden,
      };
    });
  }
  // Salida: pagehide sintético; ¿se liberan recursos y se para el dibujo?
  const exit = await page.evaluate(async () => {
    const s = window.__kp3d;
    window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: false }));
    await new Promise((r) => setTimeout(r, 200));
    s.frames = [];
    await new Promise((r) => setTimeout(r, 600));
    return {
      created: s.created,
      deleted: s.deleted,
      drawsAfterExit: s.frames.reduce((a, f) => a + f.draws, 0),
      animations: document.getAnimations().filter((a) => a.playState === "running").length,
    };
  });
  report.push({
    slug,
    durationMs: dur,
    kind: live.kind,
    ctx: live.ctx,
    canvas: live.canvas,
    raf: {
      frames: dts.length,
      p50: pct(dts, 50),
      p95: pct(dts, 95),
      over33: dts.filter((d) => d > 33.4).length,
    },
    drawsPerFrame: {
      median: pct(
        drawn.map((f) => f.draws),
        50,
      ),
      max: Math.max(0, ...drawn.map((f) => f.draws)),
    },
    vertsPerFrame: {
      median: pct(
        drawn.map((f) => f.verts),
        50,
      ),
      max: Math.max(0, ...drawn.map((f) => f.verts)),
    },
    uploadsAtStart: live.uploads,
    uploadBytes: live.uploadBytes,
    curve,
    ctxLoss,
    exit,
    errors,
  });
  console.log(slug, JSON.stringify(report.at(-1)).slice(0, 400));
  await page.close();
  server.close();
}
await browser.close();
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(report, null, 2) + "\n");
