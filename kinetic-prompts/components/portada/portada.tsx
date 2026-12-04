"use client";

import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/icon";
import { KineticMark } from "@/components/site/kinetic-mark";
import { Lineas as LineasMov } from "@/components/site/lineas";
import { mov } from "@/components/site/movimiento";
import { Ancla, Paso } from "@/components/site/paso";
import type { ReelClip } from "@/lib/portada";

import { Cabecera } from "./cabecera";
import { Precarga } from "./precarga";

export type Destacado = {
  slug: string;
  titulo: string;
  etiquetas: string[];
  href: string;
  externo?: boolean;
  imagen: string;
  profundidad: string;
};

export type ApartadoPortada = { id: string; label: string; count: number };

export type DatosPortada = {
  piezas: number;
  destacados: Destacado[];
  bobina: ReelClip[];
  apartados: ApartadoPortada[];
  tunel: { atlas: string; columnas: number; filas: number; total: number };
  builderHref?: string;
};

type Estado = "estatica" | "cargando" | "viva";

/** Líneas de texto que se revelan desde abajo cuando la sección entra en pantalla. */
function Lineas({ lineas, retardo = 0 }: { lineas: string[]; retardo?: number }) {
  return (
    <>
      {lineas.map((l, i) => (
        <span key={i} className="kp-p-linea">
          <span style={{ "--i": i + retardo } as CSSProperties}>{l}</span>
          {i < lineas.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

/** Fila de cruces «+» alineadas a la rejilla, con un texto en el centro. */
function Cruces({ texto, n = 4 }: { texto: string; n?: number }) {
  return (
    <div className="kp-p-cruces" style={{ "--n": n } as CSSProperties}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="kp-p-cruz" aria-hidden="true" />
      ))}
      <span className="kp-p-cruces-texto">{texto}</span>
    </div>
  );
}

/**
 * Enlace de una tarjeta de «Lo más destacado». Las webs premium (`externo`) son archivos estáticos de
 * `public/contenido` y se abren en otra pestaña: van con un `<a>` normal, porque `<Link>` los tomaría por rutas
 * de la app y los precargaría como RSC (peticiones inútiles que devuelven un HTML que el router no puede usar).
 * Las piezas de la biblioteca sí son rutas de la app y siguen con `<Link>`. Las dos ramas pintan el mismo `<a>`
 * con la misma clase, así que la tarjeta no cambia de aspecto ni de movimiento.
 */
function EnlaceTarjeta({
  href,
  externo,
  children,
}: {
  href: string;
  externo?: boolean;
  children: ReactNode;
}) {
  if (externo) {
    return (
      <a href={href} target="_blank" rel="noopener" className="kp-p-tarjeta-enlace">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className="kp-p-tarjeta-enlace">
      {children}
    </Link>
  );
}

/** Capítulos del acto «Equilibrio» (CASE-006): uno por fotograma clave de la cámara. */
const CAPITULOS = [
  {
    titulo: "La idea",
    texto: "Empiezas con una idea, no con una plantilla. Primero, un plano: qué tiene que contar tu web.",
  },
  {
    titulo: "Piezas con fuentes",
    texto:
      "Cada pieza nace de una ficha de conocimiento con fuentes reales: cómo se hace, cuánto pesa y qué puede fallar.",
  },
  {
    titulo: "Verificación",
    texto:
      "Antes de publicarse, cada pieza pasa por un validador: consola limpia, movimiento reducido y rendimiento.",
  },
  {
    titulo: "Tu tono",
    texto:
      "Tú eliges letra, colores y ritmo. Las mismas piezas cambian de material sin perder el equilibrio.",
  },
  {
    titulo: "Tu web",
    texto: "La app monta una web coherente que copias como prompt o descargas terminada.",
  },
];

const PALABRAS_TUNEL = [
  ["ENTRA", "EN", "LA", "BIBLIOTECA"],
  ["Y", "DEJA", "QUE", "TU"],
  ["WEB", "SE", "MUEVA", "SOLA"],
];

/**
 * Portada estrella (docs/PORTADA_ESTRELLA.md). Todo el contenido es DOM real y legible sin la escena;
 * la escena WebGL (lib/escena) se monta detrás, se ancla a los marcadores `data-escena` y, cuando está
 * viva, los respaldos (imágenes quietas) se apartan. Con movimiento reducido o sin WebGL2 se queda la
 * versión quieta, completa.
 */
/** La precarga se ve una vez por visita: al volver a la portada (atrás o desde otro apartado) ya no sale. */
let precargaVista = false;

/** ¿Este clic lleva a otro apartado de la app? (enlace interno, mismo documento, sin teclas ni pestaña nueva). */
function vaAOtroApartado(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
  if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return false;
  const destino = new URL(a.href, window.location.href);
  return destino.origin === window.location.origin && destino.pathname !== window.location.pathname;
}

export function Portada({ datos }: { datos: DatosPortada }) {
  const builderHref = datos.builderHref ?? "/crear";
  const raiz = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [estado, setEstado] = useState<Estado>("estatica");
  // El avance de la escena va en una ref: la precarga lo lee en cada fotograma sin volver a pintar la portada.
  const progreso = useRef(0);
  const [precarga, setPrecarga] = useState(false);
  const [sonido, setSonido] = useState(false);
  const sonidoRef = useRef<{ activar: (on: boolean) => void; toque: (t: "hover" | "clic") => void } | null>(
    null,
  );

  // Montaje de la escena.
  useEffect(() => {
    const el = raiz.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const probar = document.createElement("canvas").getContext("webgl2");
    if (reducido || !probar) return;
    probar.getExtension("WEBGL_lose_context")?.loseContext();

    // Si se llega desde otro apartado (el paso entre rutas sigue en marcha), la precarga no tapa la página: el
    // contenido entra con el paso y la escena aparece al estar lista. La precarga queda para la primera carga.
    let enPaso = false;
    try {
      enPaso = document.documentElement.matches(":active-view-transition");
    } catch {
      /* navegador sin esa pseudoclase */
    }
    const conPrecarga = !enPaso && !precargaVista;

    let destruir: (() => void) | null = null;
    let suspender: ((si: boolean) => void) | null = null;
    let cancelado = false;

    // Al pulsar un enlace a otro apartado, la escena deja de pintar (o no empieza, si aún carga): en un equipo
    // lento, sus fotogramas retrasarían la página nueva (React la aplaza hasta 5 s). Si la navegación no llega,
    // vuelve a pintar.
    let navegando = false;
    let reanudar = 0;
    const alPulsar = (e: MouseEvent) => {
      if (!vaAOtroApartado(e)) return;
      navegando = true;
      suspender?.(true);
      window.clearTimeout(reanudar);
      reanudar = window.setTimeout(() => {
        navegando = false;
        suspender?.(false);
      }, 3000);
    };
    document.addEventListener("click", alPulsar, true);
    (async () => {
      try {
        // El cambio de estado va después de un await: así no se encadena otro render dentro del efecto.
        await Promise.resolve();
        if (cancelado) return;
        setEstado("cargando");
        if (conPrecarga) {
          precargaVista = true;
          setPrecarga(true);
        }
        const { montarEscena } = await import("@/lib/escena/portada");
        if (cancelado) return;
        const motor = await montarEscena({
          raiz: el,
          canvas: cv,
          tunel: datos.tunel,
          bobina: datos.bobina,
          onProgreso: (p) => {
            progreso.current = p;
          },
          onError: (e) => {
            console.warn("Escena de la portada desactivada:", e);
            setEstado("estatica");
            setPrecarga(false);
          },
        });
        if (cancelado) {
          motor.destruir();
          return;
        }
        destruir = motor.destruir;
        suspender = motor.suspender;
        if (navegando) motor.suspender(true);
        progreso.current = 1;
        setEstado("viva");
      } catch (e) {
        console.warn("Escena de la portada desactivada:", e);
        if (!cancelado) {
          setEstado("estatica");
          setPrecarga(false);
        }
      }
    })();
    return () => {
      cancelado = true;
      document.removeEventListener("click", alPulsar, true);
      window.clearTimeout(reanudar);
      destruir?.();
    };
  }, [datos.tunel, datos.bobina]);

  // Revelado de líneas y tono de la cabecera según la sección que está debajo.
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const revelables = el.querySelectorAll<HTMLElement>("[data-revelar]");
    if (typeof IntersectionObserver === "undefined") {
      revelables.forEach((n) => (n.dataset.visto = "1"));
      return;
    }
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) (e.target as HTMLElement).dataset.visto = "1";
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    );
    revelables.forEach((n) => io.observe(n));
    // Las secciones con tono (algunas lo cambian con la escena, como el túnel o «Equilibrio»).
    const oscuras = [...el.querySelectorAll<HTMLElement>("[data-tono]")];
    const tono = () => {
      const y = 36;
      const sobre = oscuras.some((s) => {
        if (s.dataset.tono !== "oscuro") return false;
        const r = s.getBoundingClientRect();
        return r.top <= y && r.bottom >= y;
      });
      if (sobre) document.documentElement.dataset.tono = "oscuro";
      else delete document.documentElement.dataset.tono;
    };
    tono();
    window.addEventListener("scroll", tono, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", tono);
      delete document.documentElement.dataset.tono;
    };
  }, []);

  // Sonido: apagado por defecto; la preferencia se recuerda en este navegador.
  useEffect(() => {
    let vivo = true;
    void Promise.resolve().then(() => {
      try {
        if (vivo && localStorage.getItem("kp-sonido") === "1") setSonido(true);
      } catch {
        /* sin almacenamiento: queda apagado */
      }
    });
    return () => {
      vivo = false;
    };
  }, []);
  useEffect(() => {
    let vivo = true;
    if (!sonido && !sonidoRef.current) return;
    (async () => {
      if (!sonidoRef.current) {
        const { crearSonido } = await import("@/lib/escena/sonido");
        if (!vivo) return;
        sonidoRef.current = crearSonido();
      }
      sonidoRef.current.activar(sonido);
    })();
    return () => {
      vivo = false;
    };
  }, [sonido]);
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const sobre = (e: Event) => {
      if ((e.target as Element).closest?.("a, button")) sonidoRef.current?.toque("hover");
    };
    const clic = (e: Event) => {
      if ((e.target as Element).closest?.("a, button")) sonidoRef.current?.toque("clic");
    };
    el.addEventListener("pointerover", sobre);
    el.addEventListener("click", clic);
    return () => {
      el.removeEventListener("pointerover", sobre);
      el.removeEventListener("click", clic);
    };
  }, []);

  const alternarSonido = useCallback(() => {
    setSonido((s) => {
      try {
        localStorage.setItem("kp-sonido", s ? "0" : "1");
      } catch {
        /* sin almacenamiento */
      }
      return !s;
    });
  }, []);

  return (
    <div ref={raiz} className="kp-p" data-escena-estado={estado}>
      <canvas ref={canvas} className="kp-p-canvas" aria-hidden="true" />
      {precarga ? <Precarga progreso={progreso} onFin={() => setPrecarga(false)} /> : null}
      <Ancla>
        <Cabecera actual="inicio" builderHref={builderHref} sonido={sonido} onSonido={alternarSonido} />
      </Ancla>

      <Paso>
        <main id="contenido" className="kp-p-main">
          {/* ── Acto 1 · Héroe ─────────────────────────────────────────────────────── */}
          <section className="kp-p-heroe" aria-labelledby="portada">
            <h1 id="portada" className="kp-p-frase" data-revelar>
              <Lineas
                lineas={[
                  "Webs que se mueven como cine.",
                  "Elige piezas verificadas",
                  "y móntalas sin código.",
                ]}
              />
            </h1>
            <div className="kp-p-panel" data-escena="heroe">
              {/* Respaldo quieto (sin WebGL2 o con movimiento reducido). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/app/portada/heroe.webp" alt="" width={1600} height={800} className="kp-p-respaldo" />
            </div>
            <Cruces texto="Desliza para explorar" />
          </section>

          {/* ── Acto 2 · Bobina ────────────────────────────────────────────────────── */}
          <section className="kp-p-bobina" aria-labelledby="bobina-t">
            <div className="kp-p-cinta" data-escena="cinta-bobina" aria-hidden="true" />
            <h2 id="bobina-t" className="kp-p-titular" data-revelar>
              <Lineas lineas={["Ideas en movimiento,", "listas para usar"]} />
            </h2>
            <div className="kp-p-bobina-cuerpo">
              <div className="kp-p-miniatura" data-escena="bobina-mini">
                {datos.bobina[0]?.poster ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={datos.bobina[0].poster}
                    alt=""
                    width={1280}
                    height={800}
                    className="kp-p-respaldo"
                  />
                ) : null}
              </div>
              <div className="kp-p-bobina-texto" data-revelar>
                <p>
                  Unimos diseño, movimiento y 3D en piezas que ya funcionan: fondos, transiciones, letras y
                  escenas verificadas una a una. Elige, ajusta y llévatelas a tu web con su prompt, o sin
                  tocar código.
                </p>
                <Link href="/animaciones" className="kp-p-pildora">
                  <span className="kp-p-pildora-punto" aria-hidden="true" />
                  Ver la biblioteca
                  <Icon icon={ArrowRight} className="size-4" />
                </Link>
              </div>
            </div>
            <div className="kp-p-escenario">
              <div className="kp-p-escenario-fijo">
                <div className="kp-p-pantalla" data-escena="bobina">
                  {datos.bobina[1]?.poster ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={datos.bobina[1].poster}
                      alt=""
                      width={1280}
                      height={800}
                      className="kp-p-respaldo"
                    />
                  ) : null}
                  <Link href="/animaciones" className="kp-p-ver">
                    <span>Ver</span>
                    <span className="kp-p-ver-boton" aria-hidden="true">
                      <Icon icon={Play} className="size-5" />
                    </span>
                    <span>Bobina</span>
                    <span className="sr-only">: todas las piezas en movimiento en la biblioteca</span>
                  </Link>
                </div>
                <Cruces texto={`${datos.piezas} piezas verificadas`} />
              </div>
            </div>
          </section>

          {/* ── Acto 3 · Destacados ────────────────────────────────────────────────── */}
          <section className="kp-p-destacados" aria-labelledby="destacados-t">
            <div className="kp-p-destacados-cabeza">
              <h2 id="destacados-t" className="kp-p-titulo" data-revelar>
                <Lineas lineas={["Lo más destacado"]} />
              </h2>
              <p className="kp-p-aviso">Webs premium y piezas verificadas, listas para tu proyecto.</p>
            </div>
            <ul className="kp-p-rejilla">
              {datos.destacados.map((d) => (
                <li key={d.slug} className="kp-p-tarjeta" data-revelar>
                  <EnlaceTarjeta href={d.href} externo={d.externo}>
                    <span
                      className="kp-p-tarjeta-imagen"
                      data-escena="tarjeta"
                      data-imagen={d.imagen}
                      data-profundidad={d.profundidad}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={d.imagen}
                        alt=""
                        width={1200}
                        height={780}
                        loading="lazy"
                        decoding="async"
                        className="kp-p-respaldo"
                      />
                    </span>
                    <span className="kp-p-tarjeta-etiquetas">{d.etiquetas.join(" • ")}</span>
                    <span className="kp-p-tarjeta-nombre">
                      <Icon icon={ArrowRight} className="kp-p-tarjeta-flecha" />
                      <span>{d.titulo}</span>
                      {d.externo ? <span className="sr-only">(se abre en una pestaña nueva)</span> : null}
                    </span>
                  </EnlaceTarjeta>
                </li>
              ))}
            </ul>
            <Link href="/animaciones" className="kp-p-pildora kp-p-pildora-centro">
              <span className="kp-p-pildora-punto" aria-hidden="true" />
              Ver toda la biblioteca
              <Icon icon={ArrowRight} className="size-4" />
            </Link>
          </section>

          {/* ── Acto 4 · Objetivo y túnel ──────────────────────────────────────────── */}
          <section className="kp-p-objetivo" aria-labelledby="objetivo-t">
            <div className="kp-p-cinta kp-p-cinta-2" data-escena="cinta-objetivo" aria-hidden="true" />
            <h2 id="objetivo-t" className="kp-p-titulo kp-p-objetivo-titulo" data-revelar>
              <Lineas lineas={["Donde una idea", "se convierte en una", "web que se mueve"]} />
            </h2>
            {/* Equilibrio (CASE-006): la cámara recorre una escultura hecha en código; cada capítulo es
              texto real y el fotograma clave más cercano decide cuál se ve. */}
            <div className="kp-p-equilibrio" data-tono="claro">
              <div className="kp-p-equilibrio-fijo" data-escena="equilibrio">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/app/portada/equilibrio.webp"
                  alt=""
                  width={1600}
                  height={1000}
                  loading="lazy"
                  decoding="async"
                  className="kp-p-respaldo kp-p-equilibrio-respaldo"
                />
                <div className="kp-p-capitulos">
                  <ol className="kp-p-capitulos-lista">
                    {CAPITULOS.map((c, i) => (
                      <li
                        key={c.titulo}
                        className="kp-p-capitulo"
                        data-capitulo={i}
                        data-activo={i === 0 ? "" : undefined}
                      >
                        <span className="kp-p-capitulo-n">
                          {String(i + 1).padStart(2, "0")} / {String(CAPITULOS.length).padStart(2, "0")}
                        </span>
                        <h3 className="kp-p-capitulo-titulo">{c.titulo}</h3>
                        <p className="kp-p-capitulo-texto">{c.texto}</p>
                      </li>
                    ))}
                  </ol>
                  <span className="kp-p-capitulos-puntos" aria-hidden="true">
                    {CAPITULOS.map((c, i) => (
                      <span
                        key={c.titulo}
                        className="kp-p-capitulos-punto"
                        data-punto={i}
                        data-activo={i === 0 ? "" : undefined}
                      />
                    ))}
                  </span>
                </div>
              </div>
            </div>
            <div className="kp-p-tunel" data-tono="oscuro">
              <div className="kp-p-tunel-fijo" data-escena="tunel">
                <p className="kp-p-tunel-texto">
                  {PALABRAS_TUNEL.map((fila, f) => (
                    <span key={f} className="kp-p-tunel-fila">
                      {fila.map((p, i) => (
                        <span key={p + i} className="kp-p-palabra" data-palabra={`${f}-${i}`}>
                          {p}{" "}
                        </span>
                      ))}
                    </span>
                  ))}
                </p>
              </div>
            </div>
          </section>

          {/* ── Acto 5 · Cierre ────────────────────────────────────────────────────── */}
          <section className="kp-p-cierre" aria-labelledby="cierre-t">
            <div className="kp-p-cierre-caja">
              <span className="kp-p-cierre-cruces" aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i} className="kp-p-cruz" />
                ))}
              </span>
              <p className="kp-p-cierre-sub" {...mov("sube")}>
                ¿Tienes una idea a punto?
              </p>
              <h2 id="cierre-t" className="kp-p-cierre-titulo" {...mov("lineas", 1)}>
                <Link href={builderHref}>
                  <LineasMov lineas={["Creemos", "tu web."]} />
                </Link>
              </h2>
            </div>
            <div className="kp-p-sigue" aria-hidden="true" {...mov("sube", 3)}>
              <span className="kp-p-sigue-flecha" />
              <span>Sigue bajando</span>
              <span className="kp-p-sigue-flecha" />
            </div>
          </section>
        </main>
      </Paso>

      <footer className="kp-p-pie" data-tono="oscuro">
        <div className="kp-p-pie-marca" {...mov("sube")}>
          <KineticMark className="kp-p-pie-k" />
          <p>
            Kinetic Prompts
            <br />
            <span>{datos.piezas} piezas verificadas, cada una con su prompt.</span>
          </p>
        </div>
        <nav aria-label="Destinos" className="kp-p-pie-col" {...mov("sube", 1)}>
          <p className="kp-p-pie-titulo">Destinos</p>
          <ul>
            <li>
              <Link href="/animaciones">Biblioteca</Link>
            </li>
            <li>
              <Link href={builderHref}>Crear web</Link>
            </li>
            <li>
              <Link href="/premium">Premium</Link>
            </li>
            <li>
              <Link href={`${builderHref}#asistente`}>
                Arquitecto final <Icon icon={ArrowUpRight} className="size-4" />
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Apartados de la biblioteca" className="kp-p-pie-col" {...mov("sube", 2)}>
          <p className="kp-p-pie-titulo">Apartados</p>
          <ul className="kp-p-pie-apartados">
            {datos.apartados.map((a) => (
              <li key={a.id}>
                <Link href={`/animaciones#${a.id}`}>
                  {a.label} <span className="kp-p-pie-n">{a.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </footer>
    </div>
  );
}
