// Basalto · motor de configuración. Aplica lo elegido en el constructor de Kinetic Prompts: colores (con sus papeles
// derivados y contraste AA garantizado), tipografía, fondo, textos, marca, secciones y variantes de transición.
// Es el mismo código en la vista previa (mensaje kp:config) y en la web descargada (window.KP_CONFIG, en
// configuracion.js), así que lo que se ve en el constructor es lo que se descarga.
(() => {
  const root = document.documentElement;
  const HEX = /^#[0-9a-f]{6}$/i;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (c) => "#" + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
  const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // Acerca un color hacia el extremo que más contrasta con el fondo hasta llegar al mínimo pedido.
  const legible = (color, bg, min = 4.6) => {
    const target = lum(bg) > 0.18 ? "#000000" : "#ffffff";
    let c = color;
    for (let t = 0.04; contrast(c, bg) < min && t <= 1; t += 0.04) c = mix(color, target, t);
    return c;
  };
  const NOCHE = "#161719";
  const TITLE = document.title;

  // Papeles de color de la web a partir de los tres que elige la persona.
  function roles({ fondo, texto, acento }) {
    const dark = lum(fondo) < lum(texto);
    let tenue = mix(texto, fondo, 0.4);
    if (contrast(tenue, fondo) < 4.6) tenue = legible(tenue, fondo);
    const papel = dark ? mix(fondo, "#ffffff", 0.05) : mix(fondo, "#ffffff", 0.42);
    const sobreAcento = [fondo, texto, "#ffffff", "#000000"].sort((a, b) => contrast(b, acento) - contrast(a, acento))[0];
    return {
      "--fondo": fondo,
      "--texto": texto,
      "--acento": acento,
      "--acento-texto": legible(acento, fondo),
      "--acento-noche": legible(acento, NOCHE),
      "--sobre-acento": sobreAcento,
      "--tenue": tenue,
      "--papel": papel,
      "--linea": `rgba(${rgb(texto).join(", ")}, 0.16)`,
      "--cabecera": `rgba(${rgb(fondo).join(", ")}, 0.92)`,
      "--cartela": `rgba(${rgb(fondo).join(", ")}, 0.88)`,
    };
  }

  const FONT_SRC = /^fuentes\/[a-z0-9-]+\.woff2$/;
  const FAMILY = /^[A-Za-z0-9 -]{1,40}$/;
  function fontFaces(alias, font) {
    if (!font || !Array.isArray(font.archivos)) return "";
    return font.archivos
      .filter((f) => FONT_SRC.test(f.src) && [300, 400, 500, 600, 700].includes(f.peso) && ["normal", "italic"].includes(f.estilo))
      .map((f) => `@font-face{font-family:"${alias}";font-weight:${f.peso};font-style:${f.estilo};font-display:swap;src:url("${f.src}") format("woff2")}`)
      .join("");
  }

  // Texto con *cursiva* marcada entre asteriscos, construido con nodos (nunca HTML).
  function rich(el, text) {
    const parts = text.split("*");
    const holder = el.classList.contains("revelar") ? document.createElement("span") : el;
    if (holder !== el) {
      const line = document.createElement("span");
      line.className = "linea";
      line.append(holder);
      el.replaceChildren(line);
    } else el.replaceChildren();
    parts.forEach((part, i) => {
      if (!part) return;
      if (i % 2) { const em = document.createElement("em"); em.textContent = part; holder.append(em); }
      else holder.append(document.createTextNode(part));
    });
  }
  const clean = (value, max) => (typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, max) : "");

  const PICK = { fondo: ["grano", "reticula", "liso"], obra: ["regla-y-obra", "solo-obra", "fundido"], galeria: ["profundidad", "rejilla"], paginas: ["sube", "fundido", "ninguna"] };

  function apply(config) {
    if (!config || typeof config !== "object") return;
    const c = config.colores;
    if (c && HEX.test(c.fondo) && HEX.test(c.texto) && HEX.test(c.acento)) {
      for (const [k, v] of Object.entries(roles(c))) root.style.setProperty(k, v);
    }
    const t = config.tipografia;
    if (t && typeof t === "object") {
      let style = document.getElementById("kp-fuentes");
      if (!style) { style = document.createElement("style"); style.id = "kp-fuentes"; document.head.append(style); }
      style.textContent = fontFaces("KP Titulos", t.titulos) + fontFaces("KP Texto", t.texto);
      const fallbackTitles = t.titulos && FAMILY.test(t.titulos.reserva ?? "") ? t.titulos.reserva : "serif";
      const fallbackText = t.texto && FAMILY.test(t.texto.reserva ?? "") ? t.texto.reserva : "sans-serif";
      root.style.setProperty("--display", `"KP Titulos", ${fallbackTitles}`);
      root.style.setProperty("--texto-fuente", `"KP Texto", ${fallbackText}`);
      const scale = Number(t.escala);
      root.style.setProperty("--escala-titulo", String(Number.isFinite(scale) ? Math.min(1.2, Math.max(0.5, scale)) : 1));
      root.style.setProperty("--cursiva", t.cursiva === false ? "normal" : "italic");
    }
    if (PICK.fondo.includes(config.fondo)) root.dataset.fondo = config.fondo;
    const tr = config.transiciones ?? {};
    for (const slot of ["obra", "galeria", "paginas"]) if (PICK[slot].includes(tr[slot])) root.dataset[`trans${slot[0].toUpperCase()}${slot.slice(1)}`] = tr[slot];
    const marca = config.marca ?? {};
    const nombre = clean(marca.nombre, 24), ciudad = clean(marca.ciudad, 24);
    if (nombre) for (const el of document.querySelectorAll("[data-marca]")) el.textContent = nombre;
    if (ciudad) for (const el of document.querySelectorAll("[data-ciudad]")) el.textContent = ciudad;
    if (nombre) document.title = TITLE.replace(/Basalto/g, nombre);
    const textos = config.textos ?? {};
    for (const el of document.querySelectorAll("[data-kp-texto]")) {
      const value = clean(textos[el.dataset.kpTexto], Number(el.dataset.max) || 200);
      if (value) rich(el, value);
    }
    const secciones = config.secciones ?? {};
    for (const el of document.querySelectorAll("[data-kp-opcional]")) {
      const on = secciones[el.dataset.kpOpcional];
      if (typeof on === "boolean") el.hidden = !on;
    }
    for (const el of document.querySelectorAll("[data-kp-enlace]")) {
      const on = secciones[el.dataset.kpEnlace];
      if (typeof on === "boolean") el.hidden = !on;
    }
    document.dispatchEvent(new CustomEvent("kp:configurada", { detail: { colores: c } }));
  }

  window.basaltoConfigurar = apply;
  // Contraste garantizado también con la paleta de serie.
  apply({ colores: { fondo: "#e9e6e1", texto: "#1e1f21", acento: "#b5532f" } });
  apply(window.KP_CONFIG);
  addEventListener("message", (event) => {
    if (event.data?.type === "kp:config") apply(event.data.config);
  });
  // Dentro del constructor, avisa de que la página está lista para recibir la configuración (también al cambiar
  // de página dentro de la vista previa).
  if (window.parent !== window) window.parent.postMessage({ type: "kp:listo", pagina: location.pathname.split("/").pop() || "index.html" }, "*");
})();
