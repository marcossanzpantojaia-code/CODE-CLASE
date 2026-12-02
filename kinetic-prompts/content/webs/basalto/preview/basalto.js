// Basalto · motor propio de la web, sin librerías. Cada escena se dibuja según el progreso de su sección
// (scroll nativo con escenarios fijados) y solo trabaja mientras está a la vista.
(() => {
  document.documentElement.classList.add("js");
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
  // Leyendas de un acto: cada una vive en su tramo [de, a] del progreso, con fundido y un leve ascenso.
  // Siguen en el documento (lectores de pantalla); las ocultas sacan sus enlaces del orden de tabulación.
  function captions(list, t) {
    for (const el of list) {
      const from = Number(el.dataset.de), to = Number(el.dataset.a);
      const o = smooth((t - from) / 0.06 + (from <= 0 ? 1 : 0)) * (1 - smooth((t - (to - 0.06)) / 0.06));
      el.style.opacity = o.toFixed(3);
      el.style.translate = `0 ${((1 - o) * 18).toFixed(1)}px`;
      const hidden = o < 0.02;
      if (hidden !== el.hasAttribute("data-oculta")) {
        el.toggleAttribute("data-oculta", hidden);
        for (const a of el.querySelectorAll("a")) a.tabIndex = hidden ? -1 : 0;
      }
    }
  }

  const scenes = [];
  let ticking = false, lastY = scrollY, velocity = 0;
  function frame() {
    ticking = false;
    const y = scrollY;
    velocity = velocity * 0.8 + (y - lastY) * 0.2;
    lastY = y;
    let busy = Math.abs(velocity) > 0.05;
    for (const s of scenes) if (s.visible) busy = s.draw(s.section ? progressOf(s.section) : 0, velocity) || busy;
    if (busy) request();
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", () => { for (const s of scenes) s.resize?.(); request(); });
  const watcher = new IntersectionObserver((entries) => { for (const e of entries) { const s = scenes.find((x) => x.stage === e.target); if (s) s.visible = e.isIntersecting; } request(); }, { rootMargin: "10% 0px" });
  function register(stage, scene, own = false) {
    scene.stage = stage;
    scene.section = own ? null : stage.closest(".acto");
    scene.visible = true;
    scenes.push(scene);
    watcher.observe(stage);
    request();
    return scene;
  }

  // ---------- Acto 1 · Trazar: la ciudad se levanta (WebGL, motor de scene-city-rise) ----------
  function ciudad(stage) {
    const canvas = stage.querySelector("canvas"), fallback = stage.querySelector(".respaldo");
    const list = [...stage.querySelectorAll(".leyenda")];
    const status = (ok) => { canvas.hidden = !ok; fallback.hidden = ok; };
    const engine = window.basaltoCiudad?.(canvas, { onChange: (ok) => { status(ok); request(); } });
    status(Boolean(engine?.ready));
    engine?.resize();
    register(stage, {
      resize() { engine?.resize(); },
      colors(c) { engine?.setColors(c); },
      draw(p) {
        captions(list, reduced ? 0 : p);
        if (!engine?.ready) return false;
        // Fase de la pieza: 0 = planta de la ciudad sobre el papel; 0,6 = ciudad levantada en vista aérea.
        const u = reduced ? 0.6 : 0.6 * clamp((p - 0.04) / 0.86);
        const wide = canvas.clientWidth > canvas.clientHeight * 1.05;
        engine.draw(u, wide ? { ox: 0.34, oy: -0.1, zoom: 1.24 } : { ox: 0, oy: 0.2, zoom: 1.34 });
        return false;
      },
    });
  }

  // ---------- Acto 2 · plano → maqueta → edificio ----------
  // La maqueta y la foto comparten encuadre al píxel (medido: desviación de 2 px a 1536). Una regla paralela baja y
  // convierte el plano en maqueta; después, la línea de obra sube planta a planta y convierte la maqueta en edificio.
  const IW = 1536, IH = 1024;
  const BASE = 0.869, TOP = 0.039, FLOORS = 15, FLOOR_M = 3.2; // forjados medidos en la foto: 15 plantas
  const TOWER = { x: 0.745, left: 0.575 };
  // Nivel de la línea de obra (0 = suelo, 1 = arranque, 16 = cubierta, 17 = cielo) a altura en la imagen.
  function levelY(L) {
    if (L <= 1) return 1.02 + (BASE - 1.02) * L;
    if (L <= 16) return BASE + ((TOP - BASE) * (L - 1)) / FLOORS;
    return TOP + (-0.04 - TOP) * Math.min(1, L - 16);
  }
  // Ritmo de obra: en cada forjado la línea se detiene un instante (sin llegar a parar) y vuelve a arrancar.
  const pour = (L) => { const k = Math.floor(L), f = L - k; return k + 0.3 * f + 0.7 * smooth(f); };
  const num = (x, d = 2) => x.toFixed(d).replace(".", ",");

  async function obra(stage, slider) {
    const canvas = stage.querySelector("canvas"), ctx = canvas.getContext("2d");
    const list = [...stage.querySelectorAll(".leyenda")];
    const [plano, maqueta, torre] = await Promise.all([load("recursos/plano.webp"), load("recursos/maqueta.webp"), load("recursos/torre.webp")]);
    await document.fonts?.load('500 12px "Inter Tight"').catch(() => {});
    function layout(w, h) {
      const portrait = w < h * 0.9;
      const box = portrait ? { x: 0, y: 0, w, h: h * 0.6 } : { x: 0, y: 0, w, h };
      const s = Math.max(box.w / IW, box.h / IH), dw = IW * s, dh = IH * s;
      const fx = portrait ? TOWER.x : 0.5;
      const x = clamp(box.x + box.w / 2 - fx * dw, box.x + box.w - dw, box.x);
      const y = clamp(box.y + box.h / 2 - 0.5 * dh, box.y + box.h - dh, box.y);
      return { box, x, y, w: dw, h: dh, portrait };
    }
    function label(text, x, y, color, fill, dpr) {
      ctx.font = `500 ${Math.round(11 * dpr)}px "Inter Tight", system-ui, sans-serif`;
      const pad = 8 * dpr, tw = ctx.measureText(text).width, bw = tw + 2 * pad, bh = 24 * dpr;
      ctx.fillStyle = fill; ctx.fillRect(x, y - bh / 2, bw, bh);
      ctx.fillStyle = color; ctx.textBaseline = "middle"; ctx.fillText(text, x + pad, y + 0.5 * dpr);
      return bw;
    }
    const scene = {
      draw(p, v) {
        const { w, h, s: dpr } = fit(canvas);
        const L = layout(w, h);
        const t = slider ? slider.value() : reduced ? 1 : p;
        if (!slider) captions(list, reduced ? 1 : p);
        const ink = css("--texto"), accent = css("--acento"), paper = css("--papel");
        const a = slider ? clamp((t - 0.06) / 0.34) : smooth((t - 0.06) / 0.34);
        const b = clamp((t - 0.48) / 0.42);
        const level = pour(17 * b);
        const yA = L.y + (-0.03 + 1.06 * a) * L.h;          // borde de la regla (baja)
        const yB = L.y + levelY(level) * L.h;               // línea de obra (sube)
        // Acercamiento lento hacia la torre durante todo el acto (cámara fija en la sección del proyecto).
        const zoom = slider ? 1 : 1 + 0.06 * smooth((t - 0.1) / 0.9);
        const ax = L.x + TOWER.x * L.w, ay = L.y + 0.42 * L.h;
        const toScreen = (y) => ay + (y - ay) * zoom;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = css("--fondo"); ctx.fillRect(0, 0, w, h);
        ctx.save();
        ctx.beginPath(); ctx.rect(L.box.x, L.box.y, L.box.w, L.box.h); ctx.clip();
        ctx.translate(ax, ay); ctx.scale(zoom, zoom); ctx.translate(-ax, -ay);
        if (b <= 0) {
          ctx.drawImage(plano, L.x, L.y, L.w, L.h);
          if (a > 0) { ctx.save(); ctx.beginPath(); ctx.rect(L.x, L.y, L.w, yA - L.y); ctx.clip(); ctx.drawImage(maqueta, L.x, L.y, L.w, L.h); ctx.restore(); }
        } else {
          ctx.drawImage(maqueta, L.x, L.y, L.w, L.h);
          ctx.save(); ctx.beginPath(); ctx.rect(L.x, yB, L.w, L.y + L.h - yB + 2); ctx.clip(); ctx.drawImage(torre, L.x, L.y, L.w, L.h); ctx.restore();
        }
        ctx.restore();
        const left = L.box.x, right = L.box.x + L.box.w;
        const speed = clamp(Math.abs(v) / 30);
        if (b <= 0 && a > 0.001 && a < 0.999) {
          // Regla paralela: cuerpo translúcido sobre lo ya convertido, canto de tinta y escala graduada.
          const y = toScreen(yA), body = 22 * dpr;
          ctx.fillStyle = rgba(paper, 0.6); ctx.fillRect(left, y - body, right - left, body);
          const shade = ctx.createLinearGradient(0, y, 0, y + 10 * dpr);
          shade.addColorStop(0, "rgba(30,31,33,0.18)"); shade.addColorStop(1, "rgba(30,31,33,0)");
          ctx.fillStyle = shade; ctx.fillRect(left, y, right - left, 10 * dpr);
          ctx.fillStyle = ink; ctx.fillRect(left, y - dpr * 0.75, right - left, Math.max(1, 1.5 * dpr));
          ctx.beginPath();
          for (let x = left, i = 0; x < right; x += 8 * dpr, i++) { const k = i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 4; ctx.rect(x, y - k * dpr, Math.max(1, dpr * 0.75), k * dpr); }
          ctx.fill();
          label("MAQUETA 1:100", left + 24 * dpr, y - body / 2 - 2 * dpr, ink, "rgba(0,0,0,0)", dpr);
        }
        if (b > 0.001 && b < 0.999) {
          // Línea de obra: terracota con halo (más ancho cuanto más rápido el scroll) y la cota de la planta.
          const y = toScreen(yB), glow = (8 + 16 * speed) * dpr;
          const g = ctx.createLinearGradient(0, y - glow, 0, y + glow);
          g.addColorStop(0, rgba(accent, 0)); g.addColorStop(0.5, rgba(accent, 0.22 + 0.3 * speed)); g.addColorStop(1, rgba(accent, 0));
          ctx.fillStyle = g; ctx.fillRect(left, y - glow, right - left, 2 * glow);
          ctx.fillStyle = accent; ctx.fillRect(left, y - dpr, right - left, 2 * dpr);
          const floor = clamp(Math.round(level) - 1, 0, FLOORS);
          const text = `PLANTA ${String(floor).padStart(2, "0")} · ${floor ? "+" + num(floor * FLOOR_M) : "±0,00"} M`;
          ctx.font = `500 ${Math.round(11 * dpr)}px "Inter Tight", system-ui, sans-serif`;
          const bw = ctx.measureText(text).width + 16 * dpr;
          const towerLeft = ax + (L.x + TOWER.left * L.w - ax) * zoom;
          const x = clamp(towerLeft - bw - 16 * dpr, left + 16 * dpr, right - bw - 16 * dpr);
          label(text, x, y - 16 * dpr, paper, accent, dpr);
        }
        canvas.dataset.fase = t.toFixed(4);
        canvas.dataset.planta = String(clamp(Math.round(level) - 1, 0, FLOORS));
        return false;
      },
      resize() {},
    };
    if (slider) {
      scene.visible = true;
      slider.onInput(() => scene.draw(0, 0));
      new ResizeObserver(() => scene.draw(0, 0)).observe(canvas);
      scene.draw(0, 0);
      return;
    }
    register(stage, scene);
  }

  // ---------- Acto 3 · Habitar: galería en profundidad (inspirada en scroll-depth-gallery) ----------
  function galeria(stage) {
    const figs = [...stage.querySelectorAll(".obra-g")], lights = [...stage.querySelectorAll(".luces i")];
    const intro = stage.querySelector(".leyenda");
    intro.dataset.de = "0"; intro.dataset.a = "0.2";
    if (reduced) { stage.closest(".acto")?.classList.add("estatica"); return; }
    // La cámara avanza entre las obras y se detiene ante la última (meseta final): nunca queda la sala vacía.
    const D = 1500, START = 700, STOP = -160, travel = D * (figs.length - 1) + START + STOP;
    let narrow = innerWidth <= 760, vw = innerWidth;
    register(stage, {
      resize() { narrow = innerWidth <= 760; vw = innerWidth; },
      draw(p) {
        captions([intro], p);
        const q = clamp((p - 0.04) / 0.86);                       // mesetas al entrar y al salir
        const t = smooth(q) * 0.45 + q * 0.55;                    // arranque y llegada suaves, ritmo casi constante
        figs.forEach((fig, i) => {
          const z = -(i * D + START) + travel * t;
          const side = Number(fig.dataset.lado);
          const last = i === figs.length - 1;
          const o = smooth((z + 2800) / 900) * (last ? 1 : 1 - smooth((z - 120) / 330));
          const x = narrow ? 0 : side * 0.17 * vw;
          const turn = narrow ? 0 : side * -4 * (1 - smooth((z + 400) / 900));
          fig.style.opacity = o.toFixed(3);
          fig.style.visibility = o < 0.01 ? "hidden" : "visible";
          fig.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), -50%, ${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg)`;
          // La luz del proyecto que llega llena la sala.
          if (lights[i]) lights[i].style.opacity = (0.95 * (1 - smooth(Math.abs(z + 250) / 1100))).toFixed(3);
        });
        stage.dataset.fase = p.toFixed(4);
        return false;
      },
    });
  }

  // ---------- Comparador del caso (proyecto.html): la misma escena, guiada por un control deslizante ----------
  function comparador(stage) {
    const input = stage.querySelector('input[type="range"]'), out = stage.querySelector("output");
    const value = () => {
      const s = Number(input.value) / 1000;
      return s < 0.5 ? 0.06 + 0.34 * (s / 0.5) : 0.48 + 0.42 * ((s - 0.5) / 0.5);
    };
    const name = () => { const s = Number(input.value) / 1000; return s < 0.25 ? "Plano" : s < 0.75 ? "Maqueta" : "Obra"; };
    const sync = () => { out.textContent = name(); input.setAttribute("aria-valuetext", name()); };
    sync();
    obra(stage, { value, onInput: (fn) => input.addEventListener("input", () => { sync(); fn(); }) });
  }

  // ---------- Revelado de títulos y pasos al entrar en pantalla ----------
  const reveal = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("visto"); reveal.unobserve(e.target); }
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".revelar").forEach((el) => {
    if (el.tagName === "LI") el.style.setProperty("--i", String([...el.parentElement.children].indexOf(el)));
    if (reduced) el.classList.add("visto"); else reveal.observe(el);
  });

  // ---------- Formulario de contacto (demostración, sin envío) ----------
  const form = document.getElementById("form-contacto");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = [...form.querySelectorAll("[required]")];
    const missing = fields.filter((el) => (el.type === "checkbox" ? !el.checked : !el.value.trim()) || !el.checkValidity());
    for (const el of fields) el.toggleAttribute("aria-invalid", missing.includes(el));
    const aviso = document.getElementById("aviso");
    if (missing.length) { aviso.textContent = `Revisa ${missing.length === 1 ? "el campo marcado" : "los campos marcados"}.`; missing[0].focus(); return; }
    aviso.textContent = "Gracias. Te escribiremos para visitar el solar (demostración: no se ha enviado nada).";
    form.reset();
  });

  const kinds = { ciudad, obra: (s) => obra(s), galeria, comparador };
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
        for (const s of scenes) s.colors?.({ paper: palette[0], ink: palette[1], accent: palette[2] });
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
