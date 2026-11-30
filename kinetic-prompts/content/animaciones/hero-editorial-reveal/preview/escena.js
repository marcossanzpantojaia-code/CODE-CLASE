(() => {
  "use strict";
  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  const auto = query.get("loop") !== "0";
  const layer = root.classList.contains("capa");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const heading = document.getElementById("titular");
  const matte = document.getElementById("matte");
  const border = document.getElementById("borde");
  const image = document.getElementById("imagen");
  const clock = document.getElementById("reloj");
  const pause = document.getElementById("pausa");
  const abort = new AbortController();
  const options = { signal: abort.signal };
  const params = { base: "#212620", color: "#d8b488", duration: 1.35, zoom: 1.12, focusX: 50, direction: "Vertical", name: "Materia y luz." };
  const curve = "cubic-bezier(.38,.04,.16,1)";
  let tracks = [], visible = true, paused = false, repeating = false;
  const reset = prepararImagenes(document.getElementById("archivo"), document.getElementById("estado"), [image], abort.signal, (names) => {
    document.getElementById("detalle").textContent = names[0] ? "Imagen propia" : "Luz rasante";
  });
  document.getElementById("restaurar").addEventListener("click", reset, options);

  function stop() {
    for (const track of tracks) track.cancel();
    tracks = [];
    paused = false;
    pause.disabled = true;
    pause.textContent = "Pausar";
  }

  function sync() {
    const hold = paused || !visible || document.hidden;
    for (const track of tracks) {
      if (hold && track.playState === "running") track.pause();
      else if (!hold && track.playState === "paused") track.play();
    }
  }

  function start(repeat = false) {
    stop();
    if (reduced.matches) return;
    repeating = repeat;
    const duration = params.duration * 1000;
    const total = repeat ? 3050 + duration : duration + 350;
    const vertical = params.direction === "Vertical";
    const transform = (value) => `translate${vertical ? "Y" : "X"}(${value}%)`;
    function cover(node, delay, end) {
      const frames = [
        { transform: transform(0), offset: 0 },
        { transform: transform(0), offset: delay / total, easing: curve },
        { transform: transform(-103), offset: end / total },
      ];
      if (repeat) frames.push(
        { transform: transform(-103), offset: (total - 420) / total, easing: "ease-in-out" },
        { transform: transform(0), offset: (total - 95) / total },
      );
      frames.push({ transform: transform(repeat ? 0 : -103), offset: 1 });
      return [node, frames];
    }
    const definitions = [
      [clock, [{ opacity: 0 }, { opacity: 1 }]],
      cover(matte, 60, duration * 0.86),
      cover(border, 110, duration),
      [image, [
        { transform: `scale(${params.zoom})`, offset: 0, easing: curve },
        { transform: "scale(1)", offset: (duration + 260) / total },
        { transform: "scale(1)", offset: 1 },
      ]],
    ];
    if (!layer) {
      const frames = [
        { transform: "translateY(.38em)", opacity: 0, offset: 0 },
        { transform: "translateY(.38em)", opacity: 0, offset: duration * 0.30 / total, easing: curve },
        { transform: "translateY(0)", opacity: 1, offset: (duration * 0.9 + 220) / total },
      ];
      if (repeat) frames.push(
        { transform: "translateY(0)", opacity: 1, offset: (total - 530) / total },
        { transform: "translateY(.38em)", opacity: 0, offset: 1 },
      );
      definitions.push([heading, frames]);
    }
    const timing = { duration: total, iterations: repeat && auto ? Infinity : 1, fill: "both" };
    tracks = definitions.map(([node, frames]) => node.animate(frames, timing));
    const instant = document.timeline.currentTime;
    if (instant !== null) for (const track of tracks) track.startTime = instant;
    const first = tracks[0];
    first.finished.then(() => { if (tracks[0] === first) stop(); }).catch(() => {});
    pause.disabled = false;
    sync();
  }

  function apply(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
    const before = [params.duration, params.zoom, params.direction].join();
    for (const key of ["base", "color"]) {
      if (typeof raw[key] === "string" && /^#[0-9a-f]{6}$/i.test(raw[key])) params[key] = raw[key];
    }
    for (const [key, min, max] of [["duration", .8, 2.3], ["zoom", 1.02, 1.24], ["focusX", 0, 100]]) {
      if (typeof raw[key] === "number" && Number.isFinite(raw[key]))
        params[key] = Math.max(min, Math.min(max, raw[key]));
    }
    if (["Vertical", "Horizontal"].includes(raw.direction)) params.direction = raw.direction;
    if (typeof raw.name === "string" && raw.name.trim()) params.name = raw.name.trim().slice(0, 68);
    const rgb = [1, 3, 5].map((offset) => {
      const v = parseInt(params.base.slice(offset, offset + 2), 16) / 255;
      return v < .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    });
    root.style.setProperty("--ink", .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2] > .179 ? "#090a09" : "#ffffff");
    root.style.setProperty("--base", params.base);
    root.style.setProperty("--color", params.color);
    root.style.setProperty("--focus", params.focusX + "%");
    heading.textContent = params.name;
    heading.classList.toggle("largo", params.name.length > 22);
    if (tracks.length && !reduced.matches && before !== [params.duration, params.zoom, params.direction].join()) start(repeating);
  }

  apply(params);
  const initialValues = query.get("v");
  if (initialValues && initialValues.length <= 2500) {
    try { apply(JSON.parse(initialValues)); } catch { /* Sigue con los ajustes de la muestra. */ }
  }
  if (auto) start(!layer);
  document.getElementById("reproducir").addEventListener("click", () => {
    if (!reduced.matches) { start(); return; }
    stop();
    const fade = image.animate([{ opacity: 1 }, { opacity: .78 }, { opacity: 1 }], { duration: 260 });
    tracks = [fade];
    fade.finished.then(() => { if (tracks[0] === fade) stop(); }).catch(() => {});
  }, options);
  pause.addEventListener("click", () => {
    paused = !paused;
    pause.textContent = paused ? "Continuar" : "Pausar";
    sync();
  }, options);
  reduced.addEventListener("change", () => { stop(); if (auto && !layer && !reduced.matches) start(true); }, options);
  document.addEventListener("visibilitychange", sync, options);
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  observer.observe(document.getElementById("escena"));
  window.addEventListener("message", (event) => {
    if (event.source !== window.parent) return;
    if (event.data?.type === "kp:params") apply(event.data.params);
    if (event.data?.type === "kp:replay") start(!layer);
  }, options);
  window.addEventListener("pagehide", (event) => {
    if (event.persisted) return;
    stop();
    observer.disconnect();
    abort.abort();
  }, options);
})();
