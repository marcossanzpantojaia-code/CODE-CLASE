(() => {
  "use strict";

  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  const layer = root.classList.contains("capa");
  const auto = query.get("loop") !== "0";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const settings = JSON.parse(document.getElementById("ajustes").textContent);
  const params = Object.fromEntries(settings.params.map(({ id, value }) => [id, value]));
  const heading = document.getElementById("titular");
  const effect = document.getElementById("efecto");
  const clock = document.getElementById("reloj");
  const play = document.getElementById("reproducir");
  const pause = document.getElementById("pausa");
  const isText = settings.kind === "rise" || settings.kind === "words";
  const layerText = layer ? query.get("texto")?.trim().slice(0, 100) : "";
  const abort = new AbortController();
  const options = { signal: abort.signal };
  const exitEase = "cubic-bezier(0.32, 0, 0.67, 0)";
  const entryEase = "cubic-bezier(0.33, 1, 0.68, 1)";
  const roundTripEase = "ease-in-out";
  let tracks = [];
  let visible = true;
  let manuallyPaused = false;
  let targets = [];

  function luminance(hex) {
    const channels = [1, 3, 5].map((offset) => {
      const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  }

  function style() {
    for (const parameter of settings.params) {
      if (parameter.type === "color")
        root.style.setProperty("--" + parameter.id, params[parameter.id]);
    }
    if (settings.kind === "grid") root.style.setProperty("--cell", params.cell + "px");
    if (!isText) root.style.setProperty("--ink", luminance(params.base) > 0.179 ? "#141611" : "#ffffff");
  }

  function setTitle() {
    if (!isText) return;
    const text = layerText || params.name || settings.sample;
    heading.classList.toggle("largo", text.length > 42);
    heading.setAttribute("aria-label", text);
    if (settings.kind === "rise") {
      heading.textContent = text;
      targets = [heading];
      return;
    }
    const content = document.createDocumentFragment();
    targets = [];
    for (const part of text.split(/(\s+)/u)) {
      if (!part) continue;
      if (/^\s+$/u.test(part)) {
        content.append(document.createTextNode(part));
        continue;
      }
      const word = document.createElement("span");
      word.className = "palabra";
      word.setAttribute("aria-hidden", "true");
      word.textContent = part;
      content.append(word);
      targets.push(word);
    }
    heading.replaceChildren(content);
  }

  function stop() {
    for (const track of tracks) track.cancel();
    tracks = [];
    manuallyPaused = false;
    pause.disabled = true;
    pause.textContent = "Pausar";
  }

  function syncVisibility() {
    const hold = !visible || document.hidden || manuallyPaused;
    for (const track of tracks) {
      if (hold && track.playState === "running") track.pause();
      else if (!hold && track.playState === "paused") track.play();
    }
  }

  function playTracks(definitions, duration, iterations) {
    const timing = { duration, iterations, fill: "both" };
    tracks = definitions.map(([node, frames]) => node.animate(frames, timing));
    const start = document.timeline.currentTime;
    if (start !== null) for (const track of tracks) track.startTime = start;
    const first = tracks[0];
    pause.disabled = false;
    syncVisibility();
    first.finished.then(() => { if (tracks[0] === first) stop(); }).catch(() => {});
  }

  function start(single = false) {
    stop();
    if (reduced.matches) return;
    const definitions = [[clock, [{ opacity: 0 }, { opacity: 1 }]]];
    if (!isText) {
      const frames = settings.kind === "grid"
        ? [
            { transform: "scale(1)", opacity: 0.45, easing: roundTripEase },
            { transform: "scale(1.15)", opacity: 0.85, easing: roundTripEase },
            { transform: "scale(1)", opacity: 0.45 },
          ]
        : [
            { transform: "translateX(0px)", easing: roundTripEase },
            { transform: "translateX(" + params.distance + "px)", easing: roundTripEase },
            { transform: "translateX(0px)" },
          ];
      definitions.push([effect, frames]);
      playTracks(definitions, params.duration * 1000, auto && !single ? Infinity : 1);
      return;
    }
    const duration = params.duration * 1000;
    const delay = (params.stagger ?? 0) * 1000;
    const intro = 120 + Math.min(targets.length - 1, 11) * delay + duration;
    const total = layer ? intro : Math.max(4200, intro + 2050 + 400 + 160);
    targets.forEach((node, index) => {
      const enter = (120 + Math.min(index, 11) * delay) / total;
      const finish = enter + duration / total;
      const rise = settings.kind === "words" ? "0.65em" : params.distance + "px";
      const from = { transform: "translateY(" + rise + ")", opacity: 0 };
      const to = { transform: "translateY(0)", opacity: 1 };
      const frames = [{ ...from, offset: 0 }, { ...from, offset: enter, easing: entryEase }];
      frames.push({ ...to, offset: Math.min(1, finish) });
      if (!layer) {
        frames.push({ ...to, offset: (total - 560) / total, easing: exitEase });
        frames.push({ opacity: 0, offset: (total - 160) / total }, { opacity: 0, offset: 1 });
      } else if (finish < 1) {
        frames.push(to);
      }
      definitions.push([node, frames]);
    });
    playTracks(definitions, total, !layer && auto && !single ? Infinity : 1);
  }

  function apply(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
    let restart = false;
    let updatedTitle = false;
    for (const { id, type, min, max } of settings.params) {
      let value = raw[id];
      if (type === "color" && !(typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value))) continue;
      if (type === "range") {
        if (typeof value !== "number" || !Number.isFinite(value)) continue;
        value = Math.max(min, Math.min(max, value));
      }
      if (type === "text") {
        if (typeof value !== "string" || layerText) continue;
        value = value.trim().slice(0, 100) || settings.sample;
      }
      if (value === params[id]) continue;
      params[id] = value;
      updatedTitle ||= id === "name";
      restart ||= id !== "cell" && type !== "color";
    }
    style();
    if (updatedTitle) setTitle();
    if (restart) {
      // En capa, una actualización en reposo deja visible el titular sin repetir la entrada.
      const wasPlaying = tracks.length > 0;
      stop();
      if (auto && (!layer || !isText || wasPlaying)) start();
    }
  }

  setTitle();
  style();
  if (auto) start();
  play.addEventListener("click", () => {
    if (!reduced.matches) {
      start(true);
      return;
    }
    stop();
    const target = isText ? heading : effect;
    const opacity = Number(getComputedStyle(target).opacity);
    const fade = target.animate([{ opacity }, { opacity: opacity * 0.72 }, { opacity }],
      { duration: 260, easing: "ease-in-out" });
    tracks = [fade];
    fade.finished.then(() => { if (tracks[0] === fade) stop(); }).catch(() => {});
  }, options);
  pause.addEventListener("click", () => {
    manuallyPaused = !manuallyPaused;
    pause.textContent = manuallyPaused ? "Continuar" : "Pausar";
    syncVisibility();
  }, options);
  reduced.addEventListener("change", () => {
    stop();
    if (auto && !(isText && layer)) start();
  }, options);
  document.addEventListener("visibilitychange", syncVisibility, options);
  window.addEventListener("message", (event) => {
    if (event.source !== window.parent) return;
    if (event.data?.type === "kp:params") apply(event.data.params);
    if (event.data?.type === "kp:replay") start();
  }, options);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncVisibility();
  });
  observer.observe(document.getElementById("escena"));
  window.addEventListener("pagehide", (event) => {
    if (event.persisted) return;
    stop();
    observer.disconnect();
    abort.abort();
  }, options);
})();
