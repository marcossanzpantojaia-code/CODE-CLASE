/**
 * Motor de la portada (docs/PORTADA_ESTRELLA.md, CASE-005): un único canvas WebGL2 fijo detrás del DOM,
 * con un módulo por acto anclado a un marcador del DOM. Cada fotograma:
 *   1. actualiza la entrada (puntero, scroll suavizado de la rueda) y los módulos;
 *   2. dibuja los módulos visibles en el destino de escena (con antialias por muestreo múltiple);
 *   3. compone el resultado en pantalla con el pase final (estela del cursor, viñeta, ruido).
 * El scroll sigue siendo el del documento (accesible): solo se suaviza la rueda del ratón, y no con
 * movimiento reducido. La resolución baja sola si los fotogramas no llegan.
 */
import { type Destino, destino, liberarDestino, resolver, token, usar } from "./gl";
import { clamp, damp, m4, perspective } from "./mates";

export type Rect = { x: number; y: number; w: number; h: number };

export type Contexto = {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  /** Tamaño del viewport en px CSS. */
  ancho: number;
  alto: number;
  /** Píxeles de canvas por px CSS (DPR acotado × escala dinámica). */
  escala: number;
  tiempo: number;
  dt: number;
  scroll: number;
  /** Velocidad del scroll en px/s, suavizada. */
  velocidad: number;
  puntero: {
    x: number;
    y: number;
    px: number;
    py: number;
    vx: number;
    vy: number;
    activo: boolean;
    tactil: boolean;
  };
  /** Inclinación del teléfono normalizada (−1..1), si el usuario la activó. */
  inclinacion: { x: number; y: number; activa: boolean };
  colores: Record<string, [number, number, number]>;
  escena: Destino;
  /** Rectángulo de un elemento respecto al viewport, sin leer el layout en cada fotograma. */
  rect: (el: Element) => Rect;
  /**
   * Rectángulo de `el`, que vive dentro de `fijo` (un hijo `position: sticky; top: 0` de `pista`). Se calcula
   * con la posición de la pista, porque la caché de `rect` no sirve para lo que se queda pegado.
   */
  fijo: (pista: Element, fijo: Element, el?: Element) => Rect;
  /** Cámara de píxeles: perspectiva en la que el plano z = 0 coincide 1:1 con los px CSS del viewport. */
  camara: { proj: Float32Array; dist: number; fov: number };
  /** Pasa un rectángulo en px CSS a viewport de GL (origen abajo) en px de canvas. */
  viewport: (r: Rect) => [number, number, number, number];
};

export interface Modulo {
  /** Marcador del DOM al que se ancla (si no tiene, es global y siempre se dibuja). */
  ancla?: Element | null;
  /** Margen en px por encima y por debajo para empezar antes. */
  margen?: number;
  /** Orden de dibujo (menor primero). */
  orden?: number;
  iniciar(c: Contexto): Promise<void> | void;
  redimensionar?(c: Contexto): void;
  actualizar?(c: Contexto, visible: boolean): void;
  dibujar?(c: Contexto): void;
  liberar?(gl: WebGL2RenderingContext): void;
}

/** El pase final lo hace un módulo especial: recibe la escena resuelta y pinta en pantalla. */
export interface Compositor {
  iniciar(c: Contexto): Promise<void> | void;
  redimensionar(c: Contexto): void;
  actualizar(c: Contexto): void;
  componer(c: Contexto, escena: WebGLTexture): void;
  liberar(gl: WebGL2RenderingContext): void;
}

export type Opciones = {
  canvas: HTMLCanvasElement;
  modulos: Modulo[];
  compositor: Compositor;
  /** Tokens de color que se leen de styles/tokens.css. */
  colores: Record<string, string>;
  suavizarRueda?: boolean;
  onProgreso?: (p: number) => void;
  onError?: (e: unknown) => void;
};

const TOPE_PIXELES = 2_600_000;

export function crearMotor(op: Opciones) {
  const { canvas, compositor } = op;
  const modulos = [...op.modulos].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) throw new Error("sin WebGL2");
  const flotante = !!gl.getExtension("EXT_color_buffer_float");
  const muestras = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);

  const absolutos = new Map<Element, { top: number; left: number; w: number; h: number }>();
  const desfases = new Map<Element, { dy: number; x: number; w: number; h: number; hf: number }>();
  let escalaDinamica = 1;
  let vivo = true;
  // En pausa mientras se navega a otro apartado: el hilo principal queda para la página nueva.
  let suspendido = false;
  let raf = 0;
  let ultimo = 0;
  let tiempoFrames = 0;
  let nFrames = 0;
  let objetivoScroll = window.scrollY;
  let scrollSuave = window.scrollY;
  let scrollPrevio = window.scrollY;
  let moviendoRueda = false;
  let pintado = false;

  const c: Contexto = {
    gl,
    canvas,
    ancho: innerWidth,
    alto: innerHeight,
    escala: 1,
    tiempo: 0,
    dt: 1 / 60,
    scroll: window.scrollY,
    velocidad: 0,
    puntero: {
      x: innerWidth / 2,
      y: innerHeight / 2,
      px: innerWidth / 2,
      py: innerHeight / 2,
      vx: 0,
      vy: 0,
      activo: false,
      tactil: false,
    },
    inclinacion: { x: 0, y: 0, activa: false },
    colores: {},
    escena: null as unknown as Destino,
    rect(el) {
      let a = absolutos.get(el);
      if (!a) {
        const r = el.getBoundingClientRect();
        a = { top: r.top + window.scrollY, left: r.left + window.scrollX, w: r.width, h: r.height };
        absolutos.set(el, a);
      }
      return { x: a.left - window.scrollX, y: a.top - c.scroll, w: a.w, h: a.h };
    },
    fijo(pista, fijo, el = fijo) {
      let d = desfases.get(el);
      if (!d) {
        const a = el.getBoundingClientRect();
        const b = fijo.getBoundingClientRect();
        d = { dy: a.top - b.top, x: a.left, w: a.width, h: a.height, hf: b.height };
        desfases.set(el, d);
      }
      const t = c.rect(pista);
      const y = Math.min(Math.max(t.y, 0), t.y + t.h - d.hf);
      return { x: d.x, y: y + d.dy, w: d.w, h: d.h };
    },
    camara: { proj: m4(), dist: 1, fov: (30 * Math.PI) / 180 },
    viewport(r) {
      const s = c.escala;
      return [
        Math.round(r.x * s),
        Math.round((c.alto - r.y - r.h) * s),
        Math.round(r.w * s),
        Math.round(r.h * s),
      ];
    },
  };

  const leerColores = () => {
    for (const [k, v] of Object.entries(op.colores)) c.colores[k] = token(v);
  };

  const medir = () => {
    absolutos.clear();
    desfases.clear();
    for (const m of modulos) if (m.ancla) c.rect(m.ancla);
  };

  const dimensionar = () => {
    c.ancho = innerWidth;
    c.alto = innerHeight;
    const cam = c.camara;
    cam.dist = c.alto / 2 / Math.tan(cam.fov / 2);
    perspective(cam.proj, cam.fov, c.ancho / c.alto, cam.dist * 0.05, cam.dist * 4);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let escala = dpr * escalaDinamica;
    if (c.ancho * c.alto * escala * escala > TOPE_PIXELES)
      escala = Math.sqrt(TOPE_PIXELES / (c.ancho * c.alto));
    c.escala = escala;
    const w = Math.max(1, Math.round(c.ancho * escala));
    const h = Math.max(1, Math.round(c.alto * escala));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    liberarDestino(gl, c.escena);
    c.escena = destino(gl, w, h, {
      muestras: muestras > 1 ? muestras : 0,
      profundidad: true,
      flotante: false,
    });
    medir();
    for (const m of modulos) m.redimensionar?.(c);
    compositor.redimensionar(c);
  };

  /* ── Entrada ───────────────────────────────────────────────────────────────────── */
  const onPointer = (e: PointerEvent) => {
    c.puntero.x = e.clientX;
    c.puntero.y = e.clientY;
    c.puntero.activo = true;
    c.puntero.tactil = e.pointerType !== "mouse";
  };
  const onLeave = () => {
    c.puntero.activo = false;
  };

  const linea = 16;
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || e.defaultPrevented) return;
    const t = e.target as Element | null;
    if (t?.closest?.("[data-scroll-propio], dialog, [role='dialog'], [data-radix-popper-content-wrapper]"))
      return;
    if (document.documentElement.dataset.menuAbierto) return;
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * linea : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (!moviendoRueda) objetivoScroll = scrollSuave = window.scrollY;
    objetivoScroll = clamp(objetivoScroll + d, 0, max);
    moviendoRueda = true;
  };
  const onScroll = () => {
    // Teclado, barra, anclas o búsqueda: el documento manda y la rueda se resincroniza.
    if (!moviendoRueda || Math.abs(window.scrollY - scrollSuave) > 3) {
      moviendoRueda = false;
      objetivoScroll = scrollSuave = window.scrollY;
    }
  };

  let ro: ResizeObserver | null = null;
  // Cambiar el tamaño del lienzo lo borra: se hace al principio del fotograma siguiente, justo antes de pintar,
  // para que nunca se vea un fotograma en negro.
  let pendienteDimensionar = false;
  const onResize = () => {
    pendienteDimensionar = true;
  };

  const onLost = (e: Event) => {
    e.preventDefault();
    vivo = false;
    cancelAnimationFrame(raf);
    op.onError?.(new Error("contexto WebGL perdido"));
  };

  /* ── Bucle ─────────────────────────────────────────────────────────────────────── */
  const frame = (ahora: number) => {
    if (!vivo) return;
    raf = requestAnimationFrame(frame);
    if (document.hidden || suspendido) {
      ultimo = ahora;
      return;
    }
    if (pendienteDimensionar) {
      pendienteDimensionar = false;
      dimensionar();
    }
    const dt = Math.min(0.05, ultimo ? (ahora - ultimo) / 1000 : 1 / 60);
    ultimo = ahora;
    c.dt = dt;
    c.tiempo += dt;

    if (moviendoRueda) {
      scrollSuave = damp(scrollSuave, objetivoScroll, 9, dt);
      if (Math.abs(objetivoScroll - scrollSuave) < 0.5) {
        scrollSuave = objetivoScroll;
        moviendoRueda = false;
      }
      window.scrollTo(0, scrollSuave);
    }
    c.scroll = window.scrollY;
    const v = (c.scroll - scrollPrevio) / dt;
    scrollPrevio = c.scroll;
    c.velocidad = damp(c.velocidad, v, 8, dt);

    const p = c.puntero;
    p.vx = damp(p.vx, (p.x - p.px) / dt, 14, dt);
    p.vy = damp(p.vy, (p.y - p.py) / dt, 14, dt);

    try {
      for (const m of modulos) {
        let visible = true;
        if (m.ancla) {
          const r = c.rect(m.ancla);
          const mg = m.margen ?? 200;
          visible = r.y < c.alto + mg && r.y + r.h > -mg;
        }
        (m as Modulo & { _visible?: boolean })._visible = visible;
        m.actualizar?.(c, visible);
      }
      compositor.actualizar(c);

      usar(gl, c.escena);
      const papel = c.colores.papel ?? [1, 1, 1];
      gl.clearColor(papel[0], papel[1], papel[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const m of modulos) if ((m as Modulo & { _visible?: boolean })._visible) m.dibujar?.(c);
      gl.disable(gl.SCISSOR_TEST);
      resolver(gl, c.escena);
      compositor.componer(c, c.escena.tex);
      if (!pintado) {
        pintado = true;
        // Primer fotograma 3D útil (CASE-006): se mide aparte del LCP, que es del DOM.
        performance.mark("kp-escena-primer-fotograma");
      }
    } catch (e) {
      vivo = false;
      op.onError?.(e);
      return;
    }

    p.px = p.x;
    p.py = p.y;

    // Escala dinámica: si el fotograma medio pasa de 24 ms, se pinta con menos píxeles (y al revés).
    tiempoFrames += dt;
    nFrames++;
    if (tiempoFrames > 1.5) {
      const medio = tiempoFrames / nFrames;
      tiempoFrames = 0;
      nFrames = 0;
      const antes = escalaDinamica;
      if (medio > 0.024) escalaDinamica = Math.max(0.55, escalaDinamica * 0.85);
      else if (medio < 0.0135 && escalaDinamica < 1) escalaDinamica = Math.min(1, escalaDinamica * 1.12);
      if (antes !== escalaDinamica) pendienteDimensionar = true;
    }
  };

  async function arrancar() {
    performance.mark("kp-escena-arranque");
    leerColores();
    dimensionar();
    const total = modulos.length + 1;
    let hechos = 0;
    const avance = () => op.onProgreso?.(++hechos / total);
    await Promise.all([
      ...modulos.map(async (m) => {
        await m.iniciar(c);
        avance();
      }),
      (async () => {
        await compositor.iniciar(c);
        avance();
      })(),
    ]);
    if (!vivo) return;
    dimensionar();
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (op.suavizarRueda) window.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("webglcontextlost", onLost);
    ro = new ResizeObserver(() => medir());
    ro.observe(document.body);
    document.fonts?.ready.then(() => vivo && medir());
    raf = requestAnimationFrame(frame);
  }

  return {
    contexto: c,
    flotante,
    arrancar,
    medir,
    /** Deja de pintar (true) o vuelve a hacerlo (false), sin soltar nada de lo cargado. */
    suspender(si: boolean) {
      suspendido = si;
    },
    destruir() {
      vivo = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("webglcontextlost", onLost);
      ro?.disconnect();
      for (const m of modulos) m.liberar?.(gl);
      compositor.liberar(gl);
      liberarDestino(gl, c.escena);
      // El contexto no se pierde a propósito: al salir de la portada, Next la guarda oculta y, al volver, el motor
      // nuevo reutiliza este mismo lienzo. Un contexto perdido no se recupera en el mismo lienzo y la escena se
      // quedaría en blanco. Lo que ocupa memoria (texturas, mallas, destinos) ya se ha liberado arriba.
    },
  };
}
