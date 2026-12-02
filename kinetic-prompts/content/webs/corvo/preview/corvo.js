// Corvo · motor propio de la web, sin librerías. Cada escena dibuja en su lienzo según el progreso de su sección
// (scroll nativo con escenarios fijados) y solo trabaja mientras está a la vista.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const rgba = (hex, a) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",")},${a})`;
  const load = (src) => new Promise((resolve, reject) => { const img = new Image(); img.decoding = "async"; img.onload = () => resolve(img); img.onerror = reject; img.src = src; });

  // Progreso de un acto: 0 cuando su escenario se pega arriba, 1 cuando se despega.
  function progressOf(section) {
    const r = section.getBoundingClientRect();
    const run = r.height - innerHeight;
    return run > 0 ? clamp(-r.top / run) : 0;
  }
  // Lienzo nítido: tamaño CSS por devicePixelRatio (hasta 2), con tope de píxeles.
  function fit(canvas, max = 2600000) {
    const r = canvas.getBoundingClientRect();
    const s = Math.min(Math.min(2, devicePixelRatio || 1), Math.sqrt(max / Math.max(1, r.width * r.height)));
    const w = Math.max(1, Math.round(r.width * s)), h = Math.max(1, Math.round(r.height * s));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return { w, h, s };
  }
  // Rectángulo donde cabe una imagen (contain) dentro de una caja, alineada abajo a la derecha si se pide.
  function place(img, box, k = 1, ax = 0.5, ay = 0.5) {
    const s = Math.min(box.w / img.naturalWidth, box.h / img.naturalHeight) * k;
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    return { x: box.x + (box.w - w) * ax, y: box.y + (box.h - h) * ay, w, h };
  }

  const scenes = [];
  let ticking = false, lastY = scrollY, velocity = 0;
  function frame() {
    ticking = false;
    const y = scrollY;
    velocity = velocity * 0.82 + (y - lastY) * 0.18;
    lastY = y;
    let busy = Math.abs(velocity) > 0.05;
    for (const s of scenes) if (s.visible) busy = s.draw(progressOf(s.section), velocity) || busy;
    if (busy) request();
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", () => { for (const s of scenes) s.resize?.(); request(); });
  const watcher = new IntersectionObserver((entries) => { for (const e of entries) { const s = scenes.find((x) => x.stage === e.target); if (s) s.visible = e.isIntersecting; } request(); }, { rootMargin: "10% 0px" });
  function register(stage, scene) {
    scene.stage = stage;
    scene.section = stage.closest(".acto") ?? stage;
    scene.visible = true;
    scenes.push(scene);
    watcher.observe(stage);
    request();
  }

  // ---------- Acto 1 · barrido de luz ----------
  async function barrido(stage) {
    const canvas = stage.querySelector("canvas"), ctx = canvas.getContext("2d");
    const car = await load("recursos/coche-34-negro.webp");
    // Máscara de brillos: la luminancia de la propia foto al cubo, en el alfa de una capa blanca.
    const hi = document.createElement("canvas");
    hi.width = car.naturalWidth; hi.height = car.naturalHeight;
    const hc = hi.getContext("2d");
    hc.drawImage(car, 0, 0);
    const d = hc.getImageData(0, 0, hi.width, hi.height);
    for (let i = 0; i < d.data.length; i += 4) {
      const l = (0.2126 * d.data[i] + 0.7152 * d.data[i + 1] + 0.0722 * d.data[i + 2]) / 255;
      d.data[i + 3] = Math.round(255 * Math.min(1, 0.06 + 2.4 * l ** 1.6) * (d.data[i + 3] / 255));
      d.data[i] = d.data[i + 1] = d.data[i + 2] = 255;
    }
    hc.putImageData(d, 0, 0);
    const band = document.createElement("canvas"), bc = band.getContext("2d");
    register(stage, {
      draw(p) {
        const { w, h } = fit(canvas);
        const portrait = w < h;
        const box = portrait ? { x: w * 0.04, y: h * 0.4, w: w * 0.92, h: h * 0.28 } : { x: w * 0.34, y: h * 0.3, w: w * 0.62, h: h * 0.56 };
        const r = place(car, box, 1, portrait ? 0.5 : 1, 0.62);
        const t = reduced ? 1 : p;
        const light = 0.3 + 0.7 * smooth((t - 0.5) / 0.4);              // la sala se enciende al final
        const pos = -0.25 + 1.5 * smooth((t - 0.04) / 0.62);             // la barra cruza de cola a morro
        const glow = Math.sin(Math.PI * clamp((t - 0.04) / 0.62)) * (reduced ? 0 : 1);
        ctx.clearRect(0, 0, w, h);
        // Sombra de contacto bajo el coche.
        const sh = ctx.createRadialGradient(r.x + r.w / 2, r.y + r.h * 0.96, 0, r.x + r.w / 2, r.y + r.h * 0.96, r.w * 0.55);
        sh.addColorStop(0, "rgba(0,0,0,0.85)"); sh.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sh; ctx.fillRect(r.x - r.w * 0.1, r.y + r.h * 0.8, r.w * 1.2, r.h * 0.35);
        ctx.globalAlpha = light;
        ctx.drawImage(car, r.x, r.y, r.w, r.h);
        ctx.globalAlpha = 1;
        if (glow > 0.01) {
          // Banda inclinada de luz recortada a los brillos de la carrocería y sumada (aditiva).
          band.width = Math.ceil(r.w); band.height = Math.ceil(r.h);
          bc.globalCompositeOperation = "source-over";
          bc.clearRect(0, 0, band.width, band.height);
          bc.drawImage(hi, 0, 0, band.width, band.height);
          bc.globalCompositeOperation = "destination-in";
          const cx = (1 - pos) * band.width, half = band.width * 0.13;
          const g = bc.createLinearGradient(cx - half, 0, cx + half + band.height * 0.4, band.height);
          g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)");
          bc.fillStyle = g; bc.fillRect(0, 0, band.width, band.height);
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.85 * glow;
          ctx.drawImage(band, r.x, r.y, r.w, r.h);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = "source-over";
        }
        return false;
      },
    });
  }

  // ---------- Acto 2 · del plano a la carrocería (costura de luz) ----------
  async function costura(stage) {
    const canvas = stage.querySelector("canvas"), ctx = canvas.getContext("2d");
    const [plan, photo] = await Promise.all([load("recursos/coche-perfil-plano.webp"), load("recursos/coche-perfil.webp")]);
    const tags = { a: stage.querySelector('[data-lado="a"]'), b: stage.querySelector('[data-lado="b"]') };
    register(stage, {
      draw(p, v) {
        const { w, h } = fit(canvas);
        const portrait = w < h;
        const r = place(photo, portrait ? { x: w * 0.04, y: h * 0.42, w: w * 0.92, h: h * 0.34 } : { x: w * 0.06, y: h * 0.38, w: w * 0.88, h: h * 0.5 }, 1, 0.5, 0.5);
        const s = reduced ? 0.5 : smooth((p - 0.08) / 0.8);
        const lean = r.h * 0.12, x = r.x - lean + s * (r.w + 2 * lean);
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(plan, r.x, r.y, r.w, r.h);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(r.x - lean - 2, r.y - 2); ctx.lineTo(x + lean, r.y - 2); ctx.lineTo(x - lean, r.y + r.h + 2); ctx.lineTo(r.x - lean - 2, r.y + r.h + 2);
        ctx.closePath(); ctx.clip();
        ctx.fillStyle = css("--fondo"); ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.drawImage(photo, r.x, r.y, r.w, r.h);
        ctx.restore();
        if (s > 0.001 && s < 0.999) {
          const speed = clamp(Math.abs(v) / 30);
          const half = r.h * (0.04 + 0.1 * speed);
          const g = ctx.createLinearGradient(x - half, 0, x + half, 0);
          g.addColorStop(0, rgba(css("--acento"), 0)); g.addColorStop(0.5, rgba(css("--acento"), 0.25 + 0.4 * speed)); g.addColorStop(1, rgba(css("--acento"), 0));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(x + lean - half, r.y - 8); ctx.lineTo(x + lean + half, r.y - 8); ctx.lineTo(x - lean + half, r.y + r.h + 8); ctx.lineTo(x - lean - half, r.y + r.h + 8); ctx.fill();
          ctx.strokeStyle = rgba(css("--acento"), 0.95); ctx.lineWidth = Math.max(1.5, h / 600);
          ctx.beginPath(); ctx.moveTo(x + lean, r.y - 8); ctx.lineTo(x - lean, r.y + r.h + 8); ctx.stroke();
        }
        tags.a.style.opacity = String(1 - smooth((s - 0.85) / 0.15));
        tags.b.style.opacity = String(smooth(s / 0.15));
        return false;
      },
    });
  }

  // ---------- Acto 3 · túnel de viento ----------
  async function tunel(stage) {
    const canvas = stage.querySelector("canvas"), ctx = canvas.getContext("2d");
    const car = await load("recursos/coche-perfil.webp");
    // Campo de ocupación suavizado (a partir del alfa real) para desviar el viento alrededor de la silueta.
    const GW = 280, GH = Math.round((GW * car.naturalHeight) / car.naturalWidth) + 40, PAD = 20;
    const grid = document.createElement("canvas");
    grid.width = GW; grid.height = GH;
    const gc = grid.getContext("2d");
    gc.filter = "blur(5px)";
    gc.drawImage(car, 0, PAD, GW, GH - 2 * PAD);
    const occ = gc.getImageData(0, 0, GW, GH).data;
    const hard = document.createElement("canvas");
    hard.width = GW; hard.height = GH;
    const hctx = hard.getContext("2d");
    hctx.drawImage(car, 0, PAD, GW, GH - 2 * PAD);
    const solid = hctx.getImageData(0, 0, GW, GH).data;
    const at = (data, x, y) => { x = clamp(Math.round(x), 0, GW - 1); y = clamp(Math.round(y), 0, GH - 1); return data[(y * GW + x) * 4 + 3] / 255; };
    const N = reduced ? 0 : 900;
    const parts = Array.from({ length: N }, (_, i) => ({ x: Math.random() * GW, y: ((i + 0.5) / N) * GH * 1.1 - GH * 0.05, life: Math.random() }));
    let still = false;
    register(stage, {
      draw(p) {
        const { w, h } = fit(canvas, 1800000);
        const portrait = w < h;
        const r = place(car, portrait ? { x: w * 0.03, y: h * 0.44, w: w * 0.94, h: h * 0.3 } : { x: w * 0.1, y: h * 0.4, w: w * 0.8, h: h * 0.46 }, 1, 0.5, 0.6);
        const sx = r.w / GW, sy = (r.h + (2 * PAD * r.h) / (GH - 2 * PAD)) / GH, oy = r.y - (PAD * r.h) / (GH - 2 * PAD);
        const wind = 0.6 + 2.6 * smooth((p - 0.05) / 0.7);
        // Estela: el fotograma anterior se apaga poco a poco (líneas de humo del túnel).
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = rgba(css("--fondo"), reduced ? 1 : 0.18);
        ctx.fillRect(0, 0, w, h);
        ctx.lineCap = "round";
        for (const q of parts) {
          const g = at(occ, q.x, q.y);
          const gx = at(occ, q.x + 2, q.y) - at(occ, q.x - 2, q.y), gy = at(occ, q.x, q.y + 2) - at(occ, q.x, q.y - 2);
          const len = Math.hypot(gx, gy) || 1, nx = gx / len, ny = gy / len;
          // Viento hacia la cola (+x); cerca de la carrocería se quita la componente que entra y se acelera.
          let vx = 1, vy = 0;
          const into = vx * nx + vy * ny, k = smooth(g / 0.55);
          if (into > 0) { vx -= nx * into * k * 1.2; vy -= ny * into * k * 1.2; }
          const boost = wind * (1 + 0.9 * g);
          const x0 = q.x, y0 = q.y;
          q.x += vx * boost; q.y += vy * boost;
          q.life += 0.004 * wind;
          if (q.x > GW + 4 || q.life > 1 || at(solid, q.x, q.y) > 0.5) { q.x = -Math.random() * 30; q.life = 0; continue; }
          const fast = clamp(g * 1.6);
          ctx.strokeStyle = fast > 0.3 ? rgba(css("--acento"), 0.4 + 0.45 * fast) : rgba(css("--texto"), 0.34);
          ctx.lineWidth = Math.max(1, h / 900) * (0.8 + fast);
          ctx.beginPath();
          ctx.moveTo(r.x + x0 * sx, oy + y0 * sy);
          ctx.lineTo(r.x + q.x * sx, oy + q.y * sy);
          ctx.stroke();
        }
        ctx.drawImage(car, r.x, r.y, r.w, r.h);
        if (reduced && !still) still = true;
        return !reduced;
      },
    });
  }

  // ---------- Capítulos · carretera e interior ----------
  function capitulo(stage, streaks) {
    const photo = stage.querySelector(".foto"), canvas = stage.querySelector("canvas"), ctx = canvas?.getContext("2d");
    const lines = Array.from({ length: 70 }, () => ({ y: Math.random(), x: Math.random(), l: 0.08 + Math.random() * 0.25 }));
    register(stage, {
      draw(p, v) {
        if (!reduced) photo.style.transform = `scale(${(1.08 - 0.08 * p).toFixed(4)}) translateX(${(-1.5 * p).toFixed(2)}%)`;
        if (!streaks || !ctx) return false;
        const { w, h } = fit(canvas, 1500000);
        ctx.clearRect(0, 0, w, h);
        const speed = reduced ? 0 : clamp(Math.abs(v) / 40);
        if (speed < 0.02) return false;
        // Estela de velocidad: líneas horizontales que corren hacia la cola, más largas cuanto más rápido.
        ctx.strokeStyle = "rgba(255,236,214,0.35)";
        for (const s of lines) {
          s.x = (s.x + 0.02 + 0.06 * speed) % 1.3;
          ctx.globalAlpha = speed * (0.3 + 0.7 * (1 - Math.abs(s.y - 0.62) * 1.6));
          ctx.lineWidth = Math.max(1, h / 700);
          ctx.beginPath();
          ctx.moveTo(s.x * w, (0.35 + s.y * 0.55) * h);
          ctx.lineTo((s.x - s.l * speed) * w, (0.35 + s.y * 0.55) * h);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        return true;
      },
    });
  }

  // ---------- Configurador · frente de pintura ----------
  async function pintura(stage) {
    const canvas = stage.querySelector("canvas"), ctx = canvas.getContext("2d");
    const colors = { negro: await load("recursos/coche-34-negro.webp"), plata: await load("recursos/coche-34-plata.webp") };
    let current = "negro", next = null, start = 0;
    const DUR = 900;
    function paint(now) {
      const { w, h } = fit(canvas);
      const r = place(colors[current], { x: 0, y: 0, w, h });
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(colors[current], r.x, r.y, r.w, r.h);
      if (!next) return;
      const k = smooth((now - start) / DUR);
      // Frente curvo de morro a cola (el coche mira a la izquierda), con un borde brillante.
      const front = r.x - r.w * 0.1 + k * r.w * 1.25, bulge = r.w * 0.06;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(r.x - 10, r.y - 10);
      ctx.lineTo(front - bulge, r.y - 10);
      ctx.quadraticCurveTo(front + bulge, r.y + r.h / 2, front - bulge, r.y + r.h + 10);
      ctx.lineTo(r.x - 10, r.y + r.h + 10);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(colors[next], r.x, r.y, r.w, r.h);
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      ctx.strokeStyle = "rgba(255,244,228,0.9)";
      ctx.lineWidth = Math.max(2, r.w * 0.004);
      ctx.shadowColor = rgba(css("--acento"), 0.9);
      ctx.shadowBlur = r.w * 0.02;
      ctx.beginPath();
      ctx.moveTo(front - bulge, r.y - 10);
      ctx.quadraticCurveTo(front + bulge, r.y + r.h / 2, front - bulge, r.y + r.h + 10);
      ctx.stroke();
      ctx.restore();
      if (k >= 1) { current = next; next = null; paint(now); return; }
      requestAnimationFrame(paint);
    }
    for (const input of document.querySelectorAll('input[name="pintura"]')) {
      input.addEventListener("change", () => {
        if (!colors[input.value] || input.value === current) return;
        if (reduced) { current = input.value; paint(performance.now()); return; }
        next = input.value; start = performance.now(); requestAnimationFrame(paint);
      });
    }
    new ResizeObserver(() => paint(performance.now())).observe(canvas);
    paint(performance.now());
  }

  // ---------- Configurador: precio y formulario de reserva (demostración, sin envío) ----------
  const price = document.getElementById("precio");
  for (const input of document.querySelectorAll('input[name="version"]')) {
    input.addEventListener("change", () => { price.textContent = Number(input.dataset.precio).toLocaleString("es-ES").replace(/\./g, " "); });
  }
  const form = document.getElementById("form-reserva");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const missing = [...form.querySelectorAll("[required]")].filter((el) => (el.type === "checkbox" ? !el.checked : !el.value.trim()) || !el.checkValidity());
    for (const el of form.querySelectorAll("[required]")) el.toggleAttribute("aria-invalid", missing.includes(el));
    const aviso = document.getElementById("aviso");
    if (missing.length) { aviso.textContent = "Revisa los campos marcados."; missing[0].focus(); return; }
    aviso.textContent = "Gracias. Te llamaremos para confirmar la prueba (demostración: no se ha enviado nada).";
    form.reset();
  });

  const kinds = { barrido, costura, tunel, carretera: (s) => capitulo(s, true), interior: (s) => capitulo(s, false), pintura };
  for (const stage of document.querySelectorAll("[data-escena]")) kinds[stage.dataset.escena]?.(stage);

  // ---------- Contrato con el constructor (iframe) ----------
  addEventListener("message", (event) => {
    const data = event.data;
    if (!data || typeof data !== "object") return;
    if (data.type === "kp:params" && data.params && typeof data.params === "object") {
      const { businessName, city, palette } = data.params;
      if (typeof businessName === "string" && businessName.trim()) for (const el of document.querySelectorAll("[data-marca]")) el.textContent = businessName.slice(0, 40);
      if (typeof city === "string" && city.trim()) for (const el of document.querySelectorAll("[data-ciudad]")) el.textContent = city.slice(0, 40);
      if (Array.isArray(palette) && palette.length === 3 && palette.every((c) => /^#[0-9a-f]{6}$/i.test(c))) {
        const root = document.documentElement.style;
        root.setProperty("--fondo", palette[0]); root.setProperty("--texto", palette[1]); root.setProperty("--acento", palette[2]);
      }
      request();
    }
    if (data.type === "kp:highlight") {
      for (const el of document.querySelectorAll("[data-kp-resaltado]")) el.removeAttribute("data-kp-resaltado");
      const el = typeof data.section === "string" ? document.querySelector(`[data-kp-section="${CSS.escape(data.section)}"]`) : null;
      if (el) { el.setAttribute("data-kp-resaltado", ""); el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); }
    }
  });
})();
