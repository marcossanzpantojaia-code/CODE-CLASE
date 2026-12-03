/**
 * Acto 2 · Bobina (CASE-005 §5, «reel»): la miniatura que está junto al texto despega al bajar, se
 * inclina en el aire y aterriza en la pantalla grande; ya fija, se abre a pantalla completa y vuelve a su
 * sitio antes de irse. Pasa nuestras piezas verificadas en vídeo, una tras otra, con una transición
 * líquida entre ellas (lamina.ts). Los vídeos solo se reproducen mientras la sección está a la vista.
 *
 * Contenido primero (CASE-006): el póster en GL y el primer vídeo no se piden al arrancar, sino cuando la
 * miniatura está a un cuarto de pantalla del borde inferior. Hasta entonces se ven los pósters del DOM.
 */
import type { ReelClip } from "@/lib/portada";

import { cargarImagen, texturaVideo } from "./gl";
import { crearLamina, type Fuente, type Lamina } from "./lamina";
import { clamp, damp, mix, rango, smooth } from "./mates";
import type { Contexto, Modulo, Rect } from "./motor";

const POR_PIEZA = 6.5; // segundos que se queda cada pieza
const FUNDIDO = 1.2; // segundos de transición

type Ranura = { video: HTMLVideoElement; tv: ReturnType<typeof texturaVideo>; listo: boolean };

export function crearBobina(op: {
  seccion: Element | null;
  mini: Element | null;
  pista: Element | null;
  fijo: Element | null;
  pantalla: HTMLElement | null;
  clips: ReelClip[];
}): Modulo {
  let gl: WebGL2RenderingContext;
  let lamina: Lamina | null = null;
  let poster: Fuente | null = null;
  const ranuras: Ranura[] = [];
  let actual = 0; // ranura que se ve
  let pieza = 0; // índice de clip en la ranura actual
  let reloj = 0;
  let mezcla = -1; // < 0: sin transición en curso
  let reproduciendo = false;
  let onda = 0;
  let pedido = false;
  let liberado = false;
  const webm =
    typeof document !== "undefined" && document.createElement("video").canPlayType("video/webm") !== "";

  const fuenteDe = (clip: ReelClip) => (webm ? clip.video : (clip.videoMp4 ?? clip.video));

  function cargar(r: Ranura, i: number) {
    const clip = op.clips[i % op.clips.length];
    if (!clip) return;
    r.listo = false;
    r.video.src = fuenteDe(clip);
    r.video.load();
    const marcar = () => {
      r.listo = true;
      r.video.removeEventListener("loadeddata", marcar);
      if (!liberado) ocultarRespaldo();
    };
    r.video.addEventListener("loadeddata", marcar);
    if (reproduciendo) void r.video.play().catch(() => {});
  }

  /** La escena ya tiene algo que pintar: se apartan los pósters del DOM. */
  const ocultarRespaldo = () => {
    for (const el of [op.mini, op.pantalla]) el?.setAttribute("data-gl", "");
  };

  async function preparar() {
    const primera = op.clips[0];
    if (primera?.poster) {
      try {
        const p = await cargarImagen(gl, primera.poster, false);
        if (liberado) {
          gl.deleteTexture(p.tex);
          return;
        }
        poster = p;
        ocultarRespaldo();
      } catch {
        poster = null;
      }
    }
    if (liberado) return;
    if (ranuras[0] && op.clips.length) cargar(ranuras[0], 0);
  }

  const fuente = (r: Ranura): Fuente | null =>
    r.listo && r.tv.w ? { tex: r.tv.tex, w: r.tv.w, h: r.tv.h } : null;

  function rects(c: Contexto) {
    if (!op.mini || !op.pista || !op.fijo || !op.pantalla) return null;
    const rM = c.rect(op.mini);
    const rP = c.fijo(op.pista, op.fijo, op.pantalla);
    const pista = c.rect(op.pista);
    // Vuelo: empieza cuando la pista asoma por abajo y termina cuando se queda fija arriba.
    const t = smooth(clamp(1 - pista.y / (c.alto * 0.9)));
    // Ya fija: s recorre la pista; f abre la pantalla a todo el viewport y la devuelve al final.
    const s = clamp(-pista.y / Math.max(1, pista.h - c.alto));
    // En el móvil (vertical) no se abre: un vídeo apaisado a pantalla completa solo enseñaría el centro.
    const f = c.ancho < 768 ? 0 : smooth(rango(s, 0.04, 0.34)) * (1 - smooth(rango(s, 0.68, 0.96)));
    const lleno: Rect = { x: 0, y: c.fijo(op.pista, op.fijo).y, w: c.ancho, h: c.alto };
    const enVuelo: Rect = {
      x: mix(rM.x, rP.x, t),
      y: mix(rM.y, rP.y, t),
      w: mix(rM.w, rP.w, t),
      h: mix(rM.h, rP.h, t),
    };
    const r: Rect = {
      x: mix(enVuelo.x, lleno.x, f),
      y: mix(enVuelo.y, lleno.y, f),
      w: mix(enVuelo.w, lleno.w, f),
      h: mix(enVuelo.h, lleno.h, f),
    };
    return { r, t, f };
  }

  return {
    ancla: op.seccion,
    orden: 20,
    margen: 300,
    async iniciar(c) {
      gl = c.gl;
      lamina = await crearLamina(gl);
      for (let i = 0; i < 2; i++) {
        const video = document.createElement("video");
        video.muted = true;
        video.playsInline = true;
        video.loop = true;
        video.preload = "auto";
        video.setAttribute("aria-hidden", "true");
        ranuras.push({ video, tv: texturaVideo(gl), listo: false });
      }
    },
    actualizar(c, visible) {
      if (!pedido && op.mini) {
        const mini = c.rect(op.mini);
        const fin = op.seccion ? c.rect(op.seccion) : mini;
        if (mini.y < c.alto * 1.25 && fin.y + fin.h > -c.alto) {
          pedido = true;
          void preparar();
        }
      }
      const vivo = visible && op.clips.length > 0;
      if (vivo !== reproduciendo) {
        reproduciendo = vivo;
        for (const r of ranuras) {
          if (!r.video.src) continue;
          if (vivo) void r.video.play().catch(() => {});
          else r.video.pause();
        }
      }
      if (!vivo) return;
      const r0 = ranuras[actual]!;
      const r1 = ranuras[1 - actual]!;
      if (r0.listo) r0.tv.subir(r0.video);
      if (mezcla >= 0 && r1.listo) r1.tv.subir(r1.video);

      reloj += c.dt;
      if (op.clips.length > 1 && mezcla < 0 && reloj > POR_PIEZA) {
        // Prepara la siguiente pieza en la otra ranura; la transición empieza cuando tenga imagen.
        cargar(r1, pieza + 1);
        mezcla = 0;
      }
      if (mezcla >= 0 && r1.listo && r1.tv.w) {
        mezcla += c.dt / FUNDIDO;
        if (mezcla >= 1) {
          r0.video.pause();
          actual = 1 - actual;
          pieza = (pieza + 1) % op.clips.length;
          mezcla = -1;
          reloj = 0;
        }
      }
      // La lámina se abomba con la velocidad del scroll (como una tela).
      onda = damp(onda, clamp(-c.velocidad * 0.05, -70, 70), 6, c.dt);
      const g = rects(c);
      if (op.pantalla && g) op.pantalla.style.setProperty("--llegada", g.t.toFixed(3));
    },
    dibujar(c) {
      if (!lamina) return;
      const g = rects(c);
      if (!g) return;
      const a = fuente(ranuras[actual]!) ?? poster;
      if (!a) return;
      const b = mezcla >= 0 ? fuente(ranuras[1 - actual]!) : null;
      const vuelo = Math.sin(g.t * Math.PI);
      lamina.dibujar(c, {
        rect: g.r,
        a,
        b,
        mezcla: smooth(clamp(mezcla)),
        radio: mix(mix(12, 20, g.t), 0, g.f),
        curva: -vuelo * 160,
        giro: [vuelo * 0.42, -vuelo * 0.16],
        alza: vuelo * 60,
        onda: onda * (1 - g.f * 0.6),
        aberracion: Math.min(0.012, Math.abs(c.velocidad) / 160000),
        // Con «Ver ▶ Bobina» encima, la imagen se apaga lo justo para que el texto blanco se lea.
        velo: 0.62 * smooth(rango(g.t, 0.5, 1)),
      });
    },
    liberar(gl) {
      liberado = true;
      for (const r of ranuras) {
        r.video.pause();
        r.video.removeAttribute("src");
        r.video.load();
        gl.deleteTexture(r.tv.tex);
      }
      if (poster) gl.deleteTexture(poster.tex);
      lamina?.liberar();
      for (const el of [op.mini, op.pantalla]) el?.removeAttribute("data-gl");
      op.pantalla?.style.removeProperty("--llegada");
    },
  };
}
