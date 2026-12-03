/**
 * Acto 3 · Destacados y acto 4 · marco (CASE-005 §6): cada imagen del DOM con `data-imagen` y
 * `data-profundidad` se pinta en GL encima de su sitio. Al entrar en pantalla llega inclinada desde abajo
 * y se asienta con un muelle de segundo orden; con el cursor encima se acerca, gana volumen (parallax con
 * su mapa de profundidad) y un brillo la recorre. El marco, además, respira despacio y sigue al cursor.
 * En reposo coincide al píxel con el elemento del DOM.
 *
 * Contenido primero (CASE-006): las imágenes y sus mapas de profundidad no se piden al arrancar, sino
 * cuando la tarjeta está a dos pantallas y media. Hasta entonces se ve la imagen del DOM.
 */
import { cargarImagen } from "./gl";
import { crearLamina, type Fuente, type Lamina } from "./lamina";
import { clamp, damp, SegundoOrden } from "./mates";
import type { Modulo } from "./motor";

type Tarjeta = {
  el: HTMLElement;
  img: Fuente | null;
  prof: WebGLTexture | null;
  entrada: SegundoOrden;
  visto: boolean;
  hover: number;
  mx: number;
  my: number;
  marco: boolean;
  /** Ya se han pedido sus imágenes. */
  pedida: boolean;
  /** Las imágenes acaban de llegar: el muelle de entrada arranca donde esté la tarjeta. */
  recien: boolean;
};

export function crearTarjetas(elementos: HTMLElement[], marco: HTMLElement | null): Modulo {
  let gl: WebGL2RenderingContext;
  let lamina: Lamina | null = null;
  const tarjetas: Tarjeta[] = [];
  let onda = 0;

  const nueva = (el: HTMLElement, esMarco: boolean): Tarjeta => ({
    el,
    img: null,
    prof: null,
    entrada: new SegundoOrden([0], 1.1, 0.72, 0),
    visto: false,
    hover: 0,
    mx: 0,
    my: 0,
    marco: esMarco,
    pedida: false,
    recien: false,
  });
  let liberado = false;

  async function cargar(t: Tarjeta) {
    const src = t.el.dataset.imagen;
    const prof = t.el.dataset.profundidad;
    if (!src) return;
    try {
      const [i, p] = await Promise.all([
        cargarImagen(gl, src),
        prof ? cargarImagen(gl, prof, false) : Promise.resolve(null),
      ]);
      if (liberado) {
        gl.deleteTexture(i.tex);
        if (p) gl.deleteTexture(p.tex);
        return;
      }
      t.img = i;
      t.prof = p?.tex ?? null;
      t.recien = true;
      t.el.setAttribute("data-gl", "");
    } catch {
      /* sin imagen: se queda la del DOM */
    }
  }

  return {
    orden: 30,
    async iniciar(c) {
      gl = c.gl;
      lamina = await crearLamina(gl);
      for (const el of elementos) tarjetas.push(nueva(el, false));
      if (marco) tarjetas.push(nueva(marco, true));
    },
    actualizar(c) {
      onda = damp(onda, clamp(-c.velocidad * 0.035, -42, 42), 7, c.dt);
      const p = c.puntero;
      for (const t of tarjetas) {
        const r = c.rect(t.el);
        if (!t.pedida && r.y < c.alto * 2.5 && r.y + r.h > -c.alto) {
          t.pedida = true;
          void cargar(t);
        }
        if (!t.img) continue;
        const visible = r.y < c.alto + 200 && r.y + r.h > -200;
        // Entrada: 0 mientras está bajo el pliegue, 1 cuando ha subido un 35 % del alto de pantalla.
        const objetivo = clamp((c.alto - r.y) / (c.alto * 0.35));
        if (t.recien) {
          // Si llega con la tarjeta ya en pantalla, la GL aparece justo encima de la imagen del DOM.
          t.recien = false;
          t.entrada.reset([objetivo]);
        }
        if (!visible) {
          if (r.y > c.alto) t.entrada.reset([0]);
          t.visto = false;
          continue;
        }
        t.visto = true;
        t.entrada.update(Math.min(c.dt, 1 / 30), [objetivo]);
        const dentro = p.activo && !p.tactil && p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;
        t.hover = damp(t.hover, dentro ? 1 : 0, 7, c.dt);
        const nx = dentro ? ((p.x - r.x) / r.w) * 2 - 1 : 0;
        const ny = dentro ? ((p.y - r.y) / r.h) * 2 - 1 : 0;
        t.mx = damp(t.mx, t.marco && p.activo ? clamp((p.x / c.ancho) * 2 - 1, -1, 1) : nx, 5, c.dt);
        t.my = damp(t.my, t.marco && p.activo ? clamp((p.y / c.alto) * 2 - 1, -1, 1) : ny, 5, c.dt);
      }
    },
    dibujar(c) {
      if (!lamina) return;
      for (const t of tarjetas) {
        if (!t.img || !t.visto) continue;
        const r = c.rect(t.el);
        const e = clamp(t.entrada.y[0] ?? 0, -0.2, 1.2);
        const falta = 1 - e;
        // Llega inclinada hacia atrás, más abajo y un poco más pequeña; el muelle la asienta.
        const caida = falta * 90;
        const giroX = falta * 0.55 + t.my * 0.05 * (t.marco ? 1.6 : t.hover);
        const giroY = -t.mx * 0.07 * (t.marco ? 1.4 : t.hover);
        const respiro = t.marco ? 1.04 + Math.sin(c.tiempo * 0.35) * 0.02 : 1;
        const fuerza = t.marco ? 0.05 : 0.018 + 0.03 * t.hover;
        lamina.dibujar(c, {
          rect: { x: r.x, y: r.y + caida, w: r.w, h: r.h },
          a: t.img,
          prof: t.prof,
          parallax: [-t.mx * fuerza, t.my * fuerza],
          radio: t.marco ? 20 : 12,
          zoom: respiro * (1 + 0.06 * t.hover),
          giro: [giroX, giroY],
          alza: -falta * 120 + t.hover * 18,
          curva: falta * -60,
          onda,
          luz: t.hover > 0.01 ? [(t.mx + 1) / 2, 1 - (t.my + 1) / 2] : null,
          brillo: 0.16 * t.hover,
          opacidad: clamp(e * 1.6),
        });
      }
    },
    liberar(gl) {
      liberado = true;
      for (const t of tarjetas) {
        if (t.img) gl.deleteTexture(t.img.tex);
        if (t.prof) gl.deleteTexture(t.prof);
        t.el.removeAttribute("data-gl");
      }
      lamina?.liberar();
    },
  };
}
