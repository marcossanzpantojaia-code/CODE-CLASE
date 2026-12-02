// Ventanilla que se abre · lienzo 2D propio, sin dependencias.
// Exterior (foto), velo para el texto, pared de cabina con la ventanilla recortada, bisel, persiana y borde de luz.
// Todo sale de la fase del reloj: el mismo instante da siempre el mismo fotograma y el ciclo cierra exacto.
(() => {
  const config = window.kpEscena;
  const p = Object.fromEntries(config.params.map((param) => [param.id, param.default]));
  const canvas = document.getElementById("canvas");
  const object = document.getElementById("objeto");
  const fallback = document.getElementById("respaldo");
  const notice = document.getElementById("aviso-estatico");
  const sources = Object.fromEntries([...document.querySelectorAll("img[data-foto]")].map((img) => [img.dataset.foto, { src: img.src, focus: img.dataset.foco.split(" ").map(Number) }]));
  const MAX_PIXELS = 2500000;
  const ctx = canvas.getContext("2d", { alpha: true });

  // ---------- tiempo ----------
  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  // Log de la escala de la pared: amago hacia atrás (−3 %), zambullida que acelera (x³: velocidad máxima al salir),
  // fuera; vuelta que arranca rápido y frena largo. En log, el paso se percibe a velocidad constante (ExpoScale).
  function wall(u) {
    const D = Math.log(p.depth), A = Math.log(0.97);
    if (u < 0.12) return 0;
    if (u < 0.17) return A * smooth((u - 0.12) / 0.05);
    if (u < 0.34) { const x = (u - 0.17) / 0.17; return A + (D - A) * x * x * x; }
    if (u < 0.56) return D;
    if (u < 0.74) { const x = (u - 0.56) / 0.18; return D * (1 - x) ** 3; }
    return 0;
  }
  // Exterior: contrazoom de 1,35 a 1 con otra duración (desfasado de la pared) y una deriva lenta fuera.
  function outside(u) {
    if (u < 0.17 || u >= 0.74) return 1.35;
    if (u < 0.44) return 1.35 - 0.35 * (1 - (1 - (u - 0.17) / 0.27) ** 3);
    if (u < 0.56) return 1 + 0.03 * smooth((u - 0.44) / 0.12);
    return 1.03 + 0.32 * smooth((u - 0.56) / 0.18);
  }
  // Persiana (0 abierta, 1 cerrada): baja de 0,80 a 0,88 y sube de 0,92 a 1 con un amago.
  function shade(u) {
    if (u < 0.8) return 0;
    if (u < 0.88) return smooth((u - 0.8) / 0.08);
    if (u < 0.92) return 1;
    const x = (u - 0.92) / 0.08;
    // Amago: tira un 4 % hacia abajo (el borde de color se esconde) y después sube; velocidad continua en la unión.
    return x < 0.2 ? 1 + 0.04 * smooth(x / 0.2) : 1.04 * (1 - smooth((x - 0.2) / 0.8));
  }

  // ---------- dibujo ----------
  let image = null, imageFor = "", phase = 0, ready = false, W = 1, H = 1;
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const shadeOf = (hex, k, a = 1) => { const [r, g, b] = rgb(hex); return `rgba(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)},${a})`; };
  function rounded(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function geometry() {
    const portrait = W < H;
    const cx = W * (portrait ? 0.5 : 0.64), cy = H * (portrait ? 0.62 : 0.5);
    const wh = Math.min(H * (portrait ? 0.42 : 0.6), W * (portrait ? 0.8 : 0.36) * 1.47);
    return { cx, cy, wh, ww: wh * 0.68 };
  }
  function render(value) {
    phase = value;
    if (!ready) return;
    const g = geometry();
    const S = Math.exp(wall(value)), E = outside(value), closed = shade(value);
    const out = clamp01(wall(value) / Math.log(p.depth));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // 1. Exterior: el punto de interés de la foto, anclado al centro de la ventanilla, con el contrazoom.
    const [fx, fy] = sources[imageFor].focus, iw = image.naturalWidth, ih = image.naturalHeight;
    const cover = Math.max(g.cx / (fx * iw), (W - g.cx) / ((1 - fx) * iw), g.cy / (fy * ih), (H - g.cy) / ((1 - fy) * ih)) * E;
    ctx.drawImage(image, g.cx - fx * iw * cover, g.cy - fy * ih * cover, iw * cover, ih * cover);

    // 2. Velo del color de la pared a la izquierda: el titular se lee también sobre el paisaje (TEST-003).
    if (out > 0.001) {
      const veil = ctx.createLinearGradient(0, 0, W * (W < H ? 0 : 0.62), W < H ? H * 0.55 : 0);
      veil.addColorStop(0, shadeOf(p.base, 1, 0.9 * out));
      veil.addColorStop(0.55, shadeOf(p.base, 1, 0.55 * out));
      veil.addColorStop(1, shadeOf(p.base, 1, 0));
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, W, H);
    }

    // 3. Pared con la ventanilla recortada, escalada alrededor del centro de la ventanilla (la cámara la atraviesa).
    const ww = g.ww * S, wh = g.wh * S, r = ww * 0.48, x = g.cx - ww / 2, y = g.cy - wh / 2;
    const bez = g.ww * 0.16 * S;
    if (wh < Math.max(W, H) * 6) {
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      rounded(x - bez, y - bez, ww + 2 * bez, wh + 2 * bez, r + bez);
      ctx.fillStyle = p.base;
      ctx.fill("evenodd");
      // Bisel de plástico: más claro arriba (la luz entra por la ventanilla), con sombra interior.
      ctx.beginPath();
      rounded(x - bez, y - bez, ww + 2 * bez, wh + 2 * bez, r + bez);
      rounded(x, y, ww, wh, r);
      const bevel = ctx.createLinearGradient(0, y - bez, 0, y + wh + bez);
      bevel.addColorStop(0, shadeOf(p.base, 1.04));
      bevel.addColorStop(0.5, shadeOf(p.base, 0.9));
      bevel.addColorStop(1, shadeOf(p.base, 0.8));
      ctx.fillStyle = bevel;
      ctx.fill("evenodd");
      // Persiana: dentro de la ventanilla, cae desde arriba; su borde inferior lleva el color del marco.
      if (closed > 0.001) {
        ctx.save();
        ctx.beginPath();
        rounded(x, y, ww, wh, r);
        ctx.clip();
        const bottom = y + wh * closed;
        const panel = ctx.createLinearGradient(0, y, 0, bottom);
        panel.addColorStop(0, shadeOf(p.base, 1.02));
        panel.addColorStop(1, shadeOf(p.base, 0.88));
        ctx.fillStyle = panel;
        ctx.fillRect(x, y - 2, ww, bottom - y + 2);
        ctx.fillStyle = p.color;
        ctx.fillRect(x, bottom - Math.max(2, wh * 0.018), ww, Math.max(2, wh * 0.018));
        ctx.restore();
      }
      // Borde de luz: se intensifica al acercarse (la luz del exterior inunda el bisel).
      ctx.beginPath();
      rounded(x, y, ww, wh, r);
      ctx.lineWidth = Math.max(1.5, g.ww * 0.012 * Math.sqrt(S));
      ctx.strokeStyle = shadeOf(p.color, 1, 0.45 + 0.5 * clamp01((S - 1) / 2));
      ctx.stroke();
    }
    canvas.dataset.fase = value.toFixed(4);
    canvas.dataset.escala = S.toFixed(4);
    canvas.dataset.exterior = E.toFixed(4);
    canvas.dataset.persiana = closed.toFixed(4);
    canvas.dataset.foto = imageFor;
  }

  // ---------- carga y ciclo de vida ----------
  let loading = "";
  function loadPhoto() {
    const name = p.photo;
    if (loading === name || imageFor === name) return;
    loading = name;
    const next = new Image();
    next.crossOrigin = "anonymous";
    next.decoding = "async";
    next.onload = () => {
      if (loading !== name) return;
      loading = "";
      image = next;
      imageFor = name;
      fallback.src = next.src;
      const was = ready;
      ready = !!ctx;
      render(phase);
      status();
      if (!was && ready) clock.actualizar();
    };
    next.onerror = () => { if (loading === name) { loading = ""; status(); } };
    next.src = sources[name].src;
  }
  function resize() {
    const rect = object.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const s = Math.min(dpr, Math.sqrt(MAX_PIXELS / Math.max(1, rect.width * rect.height)));
    canvas.width = Math.max(1, Math.floor(rect.width * s));
    canvas.height = Math.max(1, Math.floor(rect.height * s));
    W = canvas.width;
    H = canvas.height;
  }
  function status() {
    canvas.hidden = !ready;
    fallback.hidden = ready || !fallback.src;
    notice.hidden = ready || !!loading;
    document.getElementById("estado").textContent = ready ? "Ventanilla y paisaje en canvas · Personalizable" : loading ? "Cargando el paisaje…" : "Vista estática";
  }
  resize();
  const clock = window.crearReloj({ pintar: render, duracion: () => p.duration, visual: object, disponible: () => ready, liberar: () => { image = null; } });
  const observer = new ResizeObserver(() => { resize(); render(phase); });
  observer.observe(object);
  function apply(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
    for (const param of config.params) {
      const value = raw[param.id];
      if (param.type === "color" && typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) p[param.id] = value;
      else if (param.type === "range" && typeof value === "number" && Number.isFinite(value)) p[param.id] = Math.min(param.max, Math.max(param.min, value));
      else if (param.type === "select" && typeof value === "string" && param.options.includes(value)) p[param.id] = value;
      else if (param.type === "text" && typeof value === "string") p[param.id] = value.slice(0, 64);
    }
    for (const key of ["base", "color"]) document.body.style.setProperty("--" + key, p[key]);
    document.getElementById("titular").textContent = p.name;
    document.documentElement.classList.toggle("largo", p.name.length > 32);
    loadPhoto();
    status();
    clock.actualizar();
  }
  window.addEventListener("message", (event) => {
    if (event.data?.type === "kp:params") apply(event.data.params);
    else if (event.data?.type === "kp:replay") clock.replay();
  }, { signal: clock.signal });
  window.addEventListener("pagehide", () => observer.disconnect(), { once: true });
  apply(p);
})();
