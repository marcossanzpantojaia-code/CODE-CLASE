(() => {
  "use strict";
  const root = document.documentElement;
  const layer = root.classList.contains("capa");
  const auto = new URLSearchParams(location.search).get("loop") !== "0";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pages = [...document.querySelectorAll(".pagina")];
  const iris = document.getElementById("iris");
  const seal = document.getElementById("sello");
  const clockElement = document.getElementById("reloj");
  const pause = document.getElementById("pausa");
  const abort = new AbortController();
  const options = { signal: abort.signal };
  const params = { color: "#244d43", duration: 1.25, blades: "6 hojas", direction: "Horario" };
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (v) => v * v * (3 - 2 * v);
  const scalar = (a, b, t) => a + (b - a) * t;
  let blades = [], clock = null, raf = 0, visible = true, userPaused = false;
  let active = 0, scene = null, covered = false, last = 0;

  function build() {
    const count = params.blades === "8 hojas" ? 8 : 6;
    const sign = params.direction === "Horario" ? 1 : -1;
    const nodes = document.createDocumentFragment();
    blades = Array.from({ length: count }, (_, index) => {
      const arm = document.createElement("div");
      const blade = document.createElement("div");
      const edge = document.createElement("div");
      arm.className = "brazo";
      blade.className = "hoja";
      edge.className = "costura";
      arm.style.setProperty("--angulo", (sign * index * 360 / count) + "deg");
      arm.style.setProperty("--sombra", (5 + index * 20 / count) + "%");
      blade.append(edge);
      arm.append(blade);
      nodes.append(arm);
      return blade;
    });
    iris.replaceChildren(nodes);
  }

  function show(index) {
    if (active === index) return;
    pages.forEach((page, i) => { page.hidden = i !== index; page.inert = i !== index; });
    active = index;
  }

  function paint(p, fade = false) {
    const sign = params.direction === "Horario" ? 1 : -1;
    const coverage = fade ? clamp(p < 0.46 ? p / 0.46 : (1 - p) / 0.46)
      : Math.min(clamp((p - 0.43) / 0.055), clamp((0.66 - p) / 0.065));
    seal.style.opacity = coverage.toFixed(4);
    if (fade) return;
    blades.forEach((blade, index) => {
      const offset = index / blades.length * 0.065;
      const close = ease(clamp((p - 0.025 - offset) / 0.37));
      const open = ease(clamp((p - 0.58 - offset) / 0.35));
      const move = close - open;
      const x = scalar(48, -4.2, move);
      const twist = sign * scalar(-16, 18, move);
      blade.style.transform = `translateX(${x.toFixed(3)}%) rotate(${twist.toFixed(3)}deg)`;
    });
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    clock?.cancel();
    clock = null;
    scene = null;
    userPaused = false;
    pause.disabled = true;
    pause.textContent = "Pausar";
  }

  function tick() {
    raf = 0;
    if (!clock || !scene || userPaused || !visible || document.hidden) return;
    const p = Number(getComputedStyle(clockElement).opacity);
    if (scene.cycle) {
      const time = p * scene.total;
      const elapsed = time < scene.second ? time - 680 : time - scene.second;
      const local = clamp(elapsed / scene.duration);
      paint(local);
      show(time < scene.second ? Number(local >= 0.5) : Number(local < 0.5));
    } else {
      // Pinta la meseta completamente opaca antes de avisar, incluso al saltar un fotograma.
      if (p >= 0.5 && !covered) {
        covered = true;
        paint(0.5, scene.fade);
        if (layer) window.parent.postMessage({ type: "kp:covered" }, "*");
        else show(scene.to);
        last = p;
        raf = requestAnimationFrame(tick);
        return;
      }
      paint(p, scene.fade);
    }
    if (clock.playState === "finished") {
      const destination = scene.focus;
      paint(0);
      stop();
      if (destination && !layer) pages[active].querySelector("h1").focus({ preventScroll: true });
      return;
    }
    last = p;
    raf = requestAnimationFrame(tick);
  }

  function sync() {
    if (!clock) return;
    if (userPaused || !visible || document.hidden) {
      if (clock.playState === "running") clock.pause();
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      if (clock.playState === "paused") clock.play();
      if (!raf) raf = requestAnimationFrame(tick);
    }
  }

  function start({ cycle = false, to = 1 - active, focus = false } = {}) {
    stop();
    const fade = reduced.matches;
    iris.hidden = fade;
    cycle &&= !fade && !layer;
    const duration = fade ? 360 : 1000 * params.duration;
    const second = 680 + duration + 1850;
    const total = cycle ? 2900 + 2 * duration : duration;
    scene = { cycle, to, focus, fade, duration, second, total };
    covered = false;
    last = 0;
    if (cycle) show(0);
    paint(0, fade);
    clock = clockElement.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: total, iterations: cycle && auto ? Infinity : 1, fill: "forwards",
    });
    pause.disabled = fade;
    sync();
  }

  function apply(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
    if (typeof raw.color === "string" && /^#[0-9a-f]{6}$/i.test(raw.color)) params.color = raw.color;
    if (typeof raw.duration === "number" && Number.isFinite(raw.duration)) params.duration = Math.min(2.2, Math.max(0.65, raw.duration));
    const oldBlades = params.blades, oldDirection = params.direction;
    if (["6 hojas", "8 hojas"].includes(raw.blades)) params.blades = raw.blades;
    if (["Horario", "Antihorario"].includes(raw.direction)) params.direction = raw.direction;
    root.style.setProperty("--color", params.color);
    if (oldBlades !== params.blades || oldDirection !== params.direction) {
      build();
      if (!scene) paint(0, reduced.matches);
      else if (!scene.cycle) paint(last, scene.fade);
    }
  }

  build();
  paint(0, reduced.matches);
  if (auto && !layer && !reduced.matches) start({ cycle: true });
  document.getElementById("reproducir").addEventListener("click", () => start(), options);
  pause.addEventListener("click", () => {
    userPaused = !userPaused;
    pause.textContent = userPaused ? "Continuar" : "Pausar";
    sync();
  }, options);
  for (const link of document.querySelectorAll("nav a")) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const to = link.hash === "#proyectos" ? 1 : 0;
      if (to !== active) start({ to, focus: event.isTrusted });
    }, options);
  }
  window.addEventListener("message", (event) => {
    if (event.source !== window.parent) return;
    if (event.data?.type === "kp:params") apply(event.data.params);
    if (event.data?.type === "kp:replay" && (layer || !reduced.matches)) start({ cycle: !layer });
  }, options);
  reduced.addEventListener("change", () => {
    const pendingLayer = layer && scene && !covered;
    stop();
    iris.hidden = reduced.matches;
    paint(0, reduced.matches);
    if (pendingLayer) start();
    else if (auto && !layer && !reduced.matches) start({ cycle: true });
  }, options);
  document.addEventListener("visibilitychange", sync, options);
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  observer.observe(document.getElementById("cobertura"));
  window.addEventListener("pagehide", (event) => {
    if (event.persisted) return;
    stop();
    observer.disconnect();
    abort.abort();
  }, options);
})();
