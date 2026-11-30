(() => {
  "use strict";
  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  const layer = root.classList.contains("capa");
  const mounted = query.get("montaje") === "1";
  const auto = query.get("loop") !== "0";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const path = document.getElementById("recorrido");
  const stage = document.getElementById("escena");
  const clockElement = document.getElementById("reloj");
  const planes = [...document.querySelectorAll("figure")];
  const lights = [...document.querySelectorAll(".ambiente span")];
  const buttons = [...document.querySelectorAll("[data-indice]")];
  const listButton = document.getElementById("lista");
  const pause = document.getElementById("pausa");
  const abort = new AbortController();
  const options = { signal: abort.signal };
  const params = { base: "#182523", color: "#d5ab77", duration: 7, depth: 0.9, tilt: 13, focusX: 50, name: "Tres formas de habitar." };
  const clamp = (value) => Math.min(1, Math.max(0, value));
  const smooth = (value) => { const t = clamp(value); return t * t * (3 - 2 * t); };
  let clock = null, fade = null, raf = 0, visible = true, paused = false, manualList = false;
  let phase = 0, current = -1, drawn = -1, top = 0, travel = 1;
  const labels = planes.map((plane) => plane.querySelector("figcaption"));
  const captions = planes.map((plane) => [...plane.querySelector("figcaption").children]);
  const defaults = captions.map((pair) => pair.map((node) => node.textContent));
  const reset = prepararImagenes(document.getElementById("imagenes"), document.getElementById("estado"),
    planes.map((plane) => plane.querySelector("img")), abort.signal, (names) => {
      captions.forEach(([title, subtitle], index) => {
        const custom = names[index];
        title.textContent = custom ? planes[index].querySelector("img").alt.slice(0, 38) : defaults[index][0];
        subtitle.textContent = custom ? "Imagen propia" : defaults[index][1];
        buttons[index].setAttribute("aria-label", "Encuadrar " + title.textContent);
      });
    });
  document.getElementById("restaurar").addEventListener("click", reset, options);

  function measure() {
    top = path.getBoundingClientRect().top + scrollY;
    travel = Math.max(1, path.offsetHeight - stage.offsetHeight);
  }

  function paint(progress, force = false) {
    phase = clamp(progress);
    const position = smooth((phase - 0.13) / 0.25) + smooth((phase - 0.61) / 0.25);
    if (!force && position === drawn) return;
    drawn = position;
    const nearest = Math.round(position);
    planes.forEach((plane, index) => {
      const d = index - position;
      const distance = Math.abs(d);
      const spread = innerWidth < 540 ? 57 : 37;
      const x = d * spread * (0.88 + params.depth * 0.12);
      const z = -180 * params.depth * distance;
      const y = Math.min(7, distance * 3.4);
      plane.style.transform = `translate3d(${x.toFixed(4)}vw,${y.toFixed(4)}svh,${z.toFixed(4)}px) rotateY(${(-d * params.tilt).toFixed(4)}deg)`;
      plane.style.opacity = Math.max(0, 1 - 0.51 * distance).toFixed(4);
      labels[index].style.opacity = Math.max(0, 1 - 3.6 * distance).toFixed(4);
      lights[index].style.opacity = (0.83 * Math.max(0, 1 - distance)).toFixed(4);
    });
    if (current !== nearest) {
      current = nearest;
      stage.dataset.plano = String(nearest);
      buttons.forEach((button, index) => {
        if (index === nearest) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
    }
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    clock?.cancel();
    clock = null;
    fade?.cancel();
    fade = null;
    paused = false;
    pause.disabled = true;
    pause.textContent = "Pausar";
  }

  function tick() {
    raf = 0;
    if (!clock || paused || !visible || document.hidden) return;
    paint(Number(getComputedStyle(clockElement).opacity));
    if (clock.playState === "finished") { stop(); return; }
    raf = requestAnimationFrame(tick);
  }

  function sync() {
    if (!clock) return;
    if (paused || !visible || document.hidden) {
      if (clock.playState === "running") clock.pause();
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      if (clock.playState === "paused") clock.play();
      if (!raf) raf = requestAnimationFrame(tick);
    }
  }

  function replay(repeat = false) {
    stop();
    if (root.classList.contains("lista")) return;
    paint(0);
    clock = clockElement.animate([
      { opacity: 0, offset: 0 }, { opacity: 0, offset: 0.08 },
      { opacity: 1, offset: 0.67 }, { opacity: 1, offset: 0.77 },
      { opacity: 0, offset: 0.98 }, { opacity: 0, offset: 1 },
    ], { duration: params.duration * 1000, iterations: repeat && auto ? Infinity : 1, fill: "forwards" });
    pause.disabled = false;
    sync();
  }

  function followScroll() {
    if (clock || root.classList.contains("lista") || layer || raf) return;
    raf = requestAnimationFrame(() => { raf = 0; paint((scrollY - top) / travel); });
  }

  function apply(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
    for (const key of ["base", "color"]) {
      if (typeof raw[key] === "string" && /^#[0-9a-f]{6}$/i.test(raw[key])) params[key] = raw[key];
    }
    for (const [key, min, max] of [["duration", 5, 12], ["depth", 0.35, 1.4], ["tilt", 0, 24], ["focusX", 0, 100]]) {
      if (typeof raw[key] === "number" && Number.isFinite(raw[key]))
        params[key] = Math.min(max, Math.max(min, raw[key]));
    }
    if (typeof raw.name === "string" && raw.name.trim()) params.name = raw.name.trim().slice(0, 70);
    root.style.setProperty("--base", params.base);
    root.style.setProperty("--color", params.color);
    root.style.setProperty("--foco", params.focusX + "%");
    document.getElementById("nombre").textContent = params.name;
    if (!root.classList.contains("lista")) paint(phase, true);
  }

  function mode() {
    stop();
    const list = reduced.matches || manualList;
    root.classList.toggle("lista", list);
    listButton.setAttribute("aria-pressed", String(list));
    listButton.disabled = reduced.matches;
    listButton.textContent = list ? "Vista en profundidad" : "Vista en lista";
    if (list) {
      for (const plane of planes) { plane.style.transform = ""; plane.style.opacity = ""; }
      for (const label of labels) label.style.opacity = "";
      drawn = -1;
    } else {
      measure();
      paint((scrollY - top) / travel);
    }
  }

  root.classList.add("animada");
  root.classList.toggle("montaje", mounted);
  mode();
  apply(params);
  const initialValues = query.get("v");
  if (initialValues && initialValues.length <= 2500) {
    try { apply(JSON.parse(initialValues)); } catch { /* Sigue con los ajustes de la muestra. */ }
  }
  if (auto && !mounted) replay(true);
  listButton.addEventListener("click", () => { manualList = !manualList; mode(); }, options);
  reduced.addEventListener("change", mode, options);
  document.getElementById("reproducir").addEventListener("click", () => {
    if (root.classList.contains("lista")) {
      stop();
      fade = document.getElementById("planos").animate([{ opacity: 1 }, { opacity: 0.78 }, { opacity: 1 }], { duration: 260 });
    } else replay();
  }, options);
  pause.addEventListener("click", () => {
    paused = !paused;
    pause.textContent = paused ? "Continuar" : "Pausar";
    sync();
  }, options);
  for (const button of buttons) button.addEventListener("click", () => {
    stop();
    const target = Number(button.dataset.indice) / 2;
    scrollTo(0, top + target * travel);
    paint(target);
  }, options);
  function takeScroll() { if (clock) { stop(); followScroll(); } }
  window.addEventListener("wheel", takeScroll, { ...options, passive: true });
  window.addEventListener("touchstart", (event) => { if (event.target.closest("#planos")) takeScroll(); }, { ...options, passive: true });
  window.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key) && !event.target.closest("input")) takeScroll();
  }, options);
  window.addEventListener("scroll", () => {
    if (clock && !layer) stop();
    followScroll();
  }, { ...options, passive: true });
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  observer.observe(stage);
  const size = new ResizeObserver(() => {
    measure();
    if (!root.classList.contains("lista"))
      paint(clock || layer ? phase : (scrollY - top) / travel, true);
  });
  size.observe(path);
  document.addEventListener("visibilitychange", sync, options);
  window.addEventListener("message", (event) => {
    if (event.source !== window.parent) return;
    if (event.data?.type === "kp:params") apply(event.data.params);
    if (event.data?.type === "kp:replay") replay(!mounted);
  }, options);
  window.addEventListener("pagehide", (event) => {
    if (event.persisted) return;
    stop();
    observer.disconnect();
    size.disconnect();
    abort.abort();
  }, options);
})();
