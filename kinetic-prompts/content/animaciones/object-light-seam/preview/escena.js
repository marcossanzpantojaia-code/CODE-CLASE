// Costura de luz · lienzo 2D propio, sin dependencias.
// Estado A (plano) entero, estado B (obra) recortado a la izquierda de la costura, la costura con su halo y un brillo
// que la recorre cuando se mueve. Todo sale de la fase del reloj; el ciclo vuelve al plano.
(() => {
  const config = window.kpEscena;
  const p = Object.fromEntries(config.params.map((param) => [param.id, param.default]));
  const canvas = document.getElementById("canvas");
  const object = document.getElementById("objeto");
  const fallback = document.getElementById("respaldo");
  const notice = document.getElementById("aviso-estatico");
  const labels = { a: document.getElementById("rotulo-a"), b: document.getElementById("rotulo-b") };
  const pairs = {};
  for (const img of document.querySelectorAll("img[data-pareja]")) (pairs[img.dataset.pareja] ??= {})[img.dataset.lado] = { src: img.src, label: img.dataset.rotulo };
  const MAX_PIXELS = 2500000;
  const ctx = canvas.getContext("2d", { alpha: true });

  // ---------- tiempo ----------
  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  // Posición de la costura (0: todo plano, 1: toda obra) y su velocidad. Mesetas para leer y para comparar.
  const KEYS = [[0, 0], [0.1, 0], [0.3, 0.5], [0.45, 0.5], [0.6, 1], [0.72, 1], [0.82, 0.5], [0.88, 0.5], [1, 0]];
  function seam(u) {
    for (let i = 1; i < KEYS.length; i++) {
      const [u0, v0] = KEYS[i - 1], [u1, v1] = KEYS[i];
      if (u <= u1) return v0 + (v1 - v0) * smooth((u - u0) / (u1 - u0));
    }
    return 0;
  }
  const speed = (u) => Math.abs(seam(Math.min(1, u + 0.002)) - seam(Math.max(0, u - 0.002))) / 0.004;
  const PEAK = 1.5 / 0.2 * 0.5; // velocidad máxima de un tramo de media anchura en 0,2 de ciclo (smoothstep: 1,5 × media)

  // ---------- dibujo ----------
  let images = null, imagesFor = "", phase = 0, ready = false, W = 1, H = 1, cssW = 1, cssH = 1;
  const labelW = { a: 60, b: 60 };
  const measure = () => { labelW.a = labels.a.offsetWidth || 60; labelW.b = labels.b.offsetWidth || 60; };
  const rgba = (hex, a) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",")},${a})`;
  function cover(img) {
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  }
  function render(value) {
    phase = value;
    if (!ready) return;
    const t = Math.tan((p.tilt * Math.PI) / 180), lean = (t * H) / 2;
    const s = seam(value), v = Math.min(1, speed(value) / PEAK);
    // Centro de la costura: de fuera por la izquierda (todo plano) a fuera por la derecha (toda obra).
    const x = -lean - 8 + s * (W + 2 * lean + 16);
    const top = x + lean, bottom = x - lean;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    cover(images.a);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-1, -1);
    ctx.lineTo(top, -1);
    ctx.lineTo(bottom, H + 1);
    ctx.lineTo(-1, H + 1);
    ctx.closePath();
    ctx.clip();
    cover(images.b);
    ctx.restore();
    if (s > 0.0005 && s < 0.9995) {
      // Halo perpendicular a la costura: más ancho e intenso cuanto más rápido se mueve.
      const nx = Math.cos(Math.atan(t)), half = (18 + 46 * v) * (H / 900);
      const glow = ctx.createLinearGradient(x - half * nx, H / 2, x + half * nx, H / 2);
      glow.addColorStop(0, rgba(p.color, 0));
      glow.addColorStop(0.5, rgba(p.color, 0.2 + 0.28 * v));
      glow.addColorStop(1, rgba(p.color, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(top - half, -1);
      ctx.lineTo(top + half, -1);
      ctx.lineTo(bottom + half, H + 1);
      ctx.lineTo(bottom - half, H + 1);
      ctx.closePath();
      ctx.fill();
      // Línea de luz y tirador en el centro.
      ctx.strokeStyle = rgba(p.color, 0.95);
      ctx.lineWidth = Math.max(1.5, 2 * (H / 900));
      ctx.beginPath();
      ctx.moveTo(top, -1);
      ctx.lineTo(bottom, H + 1);
      ctx.stroke();
      const r = 15 * (H / 900);
      ctx.fillStyle = rgba(p.color, 0.95);
      ctx.beginPath();
      ctx.arc(x, H / 2, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(20,24,30,0.65)";
      ctx.lineWidth = Math.max(1, 1.5 * (H / 900));
      ctx.beginPath();
      ctx.moveTo(x - r * 0.45, H / 2 - r * 0.3); ctx.lineTo(x - r * 0.75, H / 2); ctx.lineTo(x - r * 0.45, H / 2 + r * 0.3);
      ctx.moveTo(x + r * 0.45, H / 2 - r * 0.3); ctx.lineTo(x + r * 0.75, H / 2); ctx.lineTo(x + r * 0.45, H / 2 + r * 0.3);
      ctx.stroke();
      // Brillo que recorre la costura de arriba abajo mientras se mueve (en reposo desaparece).
      if (v > 0.02) {
        const k = (value * 9) % 1, gy = k * H, gx = top + (bottom - top) * k, gr = (60 + 60 * v) * (H / 900);
        const spot = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        spot.addColorStop(0, rgba("#ffffff", 0.85 * v));
        spot.addColorStop(1, rgba("#ffffff", 0));
        ctx.fillStyle = spot;
        ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
      }
    }
    placeLabels(x, s);
    canvas.dataset.fase = value.toFixed(4);
    canvas.dataset.costura = s.toFixed(4);
    canvas.dataset.velocidad = v.toFixed(4);
    canvas.dataset.pareja = imagesFor;
  }
  // Rótulos HTML: cada uno a su lado de la costura, a la altura del pie; se apagan si no caben.
  function placeLabels(x, s) {
    const k = cssW / W, cx = x * k;
    const wa = labelW.a, wb = labelW.b; // medidos al cambiar el texto o el tamaño, nunca por fotograma
    labels.a.style.transform = `translate3d(${Math.max(cx + 14, 14).toFixed(1)}px,0,0)`;
    labels.b.style.transform = `translate3d(${Math.min(cx - 14 - wb, cssW - 14 - wb).toFixed(1)}px,0,0)`;
    labels.a.style.opacity = String(Math.min(1, Math.max(0, (cssW - cx - 28 - wa) / 40)));
    labels.b.style.opacity = String(Math.min(1, Math.max(0, (cx - 28 - wb) / 40)) * (s > 0 ? 1 : 0));
  }

  // ---------- carga y ciclo de vida ----------
  let loading = "";
  function loadPair() {
    const name = p.pair;
    if (loading === name || imagesFor === name) return;
    loading = name;
    const load = (src) => new Promise((resolve, reject) => { const img = new Image(); img.crossOrigin = "anonymous"; img.decoding = "async"; img.onload = () => resolve(img); img.onerror = reject; img.src = src; });
    Promise.all([load(pairs[name].a.src), load(pairs[name].b.src)]).then(([a, b]) => {
      if (loading !== name) return;
      loading = "";
      images = { a, b };
      imagesFor = name;
      labels.a.textContent = pairs[name].a.label;
      labels.b.textContent = pairs[name].b.label;
      fallback.src = b.src;
      const was = ready;
      ready = !!ctx;
      status();
      measure();
      render(phase);
      status();
      if (!was && ready) clock.actualizar();
    }, () => { if (loading === name) { loading = ""; status(); } });
  }
  function resize() {
    const rect = object.getBoundingClientRect();
    cssW = rect.width;
    cssH = rect.height;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const s = Math.min(dpr, Math.sqrt(MAX_PIXELS / Math.max(1, cssW * cssH)));
    canvas.width = Math.max(1, Math.floor(cssW * s));
    canvas.height = Math.max(1, Math.floor(cssH * s));
    W = canvas.width;
    H = canvas.height;
  }
  function status() {
    canvas.hidden = !ready;
    fallback.hidden = ready || !fallback.src;
    notice.hidden = ready || !!loading;
    for (const l of Object.values(labels)) l.hidden = !ready;
    document.getElementById("estado").textContent = ready ? "Comparación en canvas · Personalizable" : loading ? "Cargando las imágenes…" : "Vista estática";
  }
  resize();
  const clock = window.crearReloj({ pintar: render, duracion: () => p.duration, visual: object, disponible: () => ready, liberar: () => { images = null; } });
  const observer = new ResizeObserver(() => { resize(); measure(); render(phase); });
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
    loadPair();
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
