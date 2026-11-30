// La selección pertenece al iframe que abre el archivo. No se envía al servidor.
window.prepararImagenes = function (input, status, images, signal, onChange = () => {}) {
  const initial = images.map((image) => ({ src: image.getAttribute("src"), alt: image.alt }));
  const accepted = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
  const urls = new Map();
  let generation = 0;
  const names = new Map();

  async function load(file) {
    if (!accepted.has(file.type) || file.size > 8 * 1024 * 1024) throw new Error("tipo");
    const url = URL.createObjectURL(file);
    try {
      const probe = new Image();
      probe.src = url;
      await probe.decode();
      if (!probe.naturalWidth || probe.naturalWidth * probe.naturalHeight > 16000000)
        throw new Error("dimensiones");
      return { url, name: file.name.slice(0, 150) };
    } catch (error) {
      URL.revokeObjectURL(url);
      throw error;
    }
  }

  input.addEventListener("change", async () => {
    const files = [...input.files];
    input.value = "";
    if (!files.length) return;
    const current = ++generation;
    if (files.length > images.length) {
      status.textContent = images.length === 1 ? "Elige una imagen." : "Elige hasta tres imágenes.";
      return;
    }
    status.textContent = "Abriendo imágenes…";
    const results = await Promise.allSettled(files.map(load));
    if (current !== generation || signal.aborted || results.some((result) => result.status === "rejected")) {
      results.forEach((result) => { if (result.status === "fulfilled") URL.revokeObjectURL(result.value.url); });
      if (current === generation && !signal.aborted) {
        status.textContent = "Usa JPEG, PNG, WebP o AVIF de hasta 8 MB y 16 megapíxeles por imagen.";
      }
      return;
    }
    results.forEach(({ value }, index) => {
      if (urls.has(index)) URL.revokeObjectURL(urls.get(index));
      urls.set(index, value.url);
      names.set(index, value.name);
      images[index].src = value.url;
      // El archivo prueba el encuadre. El prompt pide al cliente describir la imagen real.
      images[index].alt = value.name.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_-]+/g, " ");
    });
    onChange(images.map((_, index) => names.get(index) || ""));
    status.textContent = files.length === 1 ? "Imagen cargada en esta vista." : files.length + " imágenes cargadas en esta vista.";
  }, { signal });

  const reset = () => {
    generation++;
    for (const url of urls.values()) URL.revokeObjectURL(url);
    urls.clear();
    images.forEach((image, index) => {
      image.src = initial[index].src;
      image.alt = initial[index].alt;
    });
    names.clear();
    onChange([]);
    status.textContent = "Imágenes de muestra restauradas.";
  };
  signal.addEventListener("abort", () => {
    generation++;
    for (const url of urls.values()) URL.revokeObjectURL(url);
    urls.clear();
  }, { once: true });
  return reset;
};
