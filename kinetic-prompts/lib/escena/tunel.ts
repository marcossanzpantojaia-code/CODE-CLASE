/**
 * Acto 4 · Túnel (CASE-005 §7, con nuestra biblioteca): al bajar, la cámara entra en un pasillo cuyas
 * cuatro paredes están forradas con los pósters de todas las piezas publicadas (atlas de
 * scripts/portada-recursos.mjs). Las losetas que pasan junto a la cámara se abren un poco; al fondo brilla
 * el latón. Tres frases vuelan hacia quien mira (palabras del DOM movidas con transform) y, al final, todo
 * se funde en el papel de la sección siguiente.
 */
import {
  cargarImagen,
  compilarAsync,
  liberarMalla,
  malla,
  type Malla,
  type Programa,
  tijera,
  VS_PANTALLA,
} from "./gl";
import { clamp, damp, lookAt, m4, multiply, perspective, rango, smooth, type V3 } from "./mates";
import type { Contexto, Modulo, Rect } from "./motor";

const VS = /* glsl */ `#version 300 es
layout(location=0) in vec2 aQ;
layout(location=1) in vec3 aCentro;
layout(location=2) in vec3 aU;
layout(location=3) in vec3 aV;
layout(location=4) in vec4 aNormalTesela; // xyz: normal hacia fuera, w: tesela del atlas
uniform mat4 uVP;
uniform vec3 uCam;
uniform float uApertura;
out vec2 vUv;
out vec3 vPos;
flat out float vTesela;
out float vCerca;
void main() {
  float dz = abs(aCentro.z - uCam.z);
  float cerca = 1.0 - smoothstep(0.0, 3.2, dz);
  vec3 p = aCentro + aU * aQ.x + aV * aQ.y + aNormalTesela.xyz * cerca * uApertura;
  vUv = aQ * 0.5 + 0.5;
  vPos = p;
  vTesela = aNormalTesela.w;
  vCerca = cerca;
  gl_Position = uVP * vec4(p, 1.0);
}`;

const FS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vPos;
flat in float vTesela;
in float vCerca;
out vec4 o;
uniform sampler2D uAtlas;
uniform vec2 uRejilla;
uniform vec3 uCam;
uniform vec3 uNoche;
uniform vec3 uLaton;
uniform vec3 uPapel;
uniform float uNiebla;
uniform float uBlanco;
uniform float uColor;
uniform vec4 uRect;
void main() {
  vec2 celda = vec2(mod(vTesela, uRejilla.x), floor(vTesela / uRejilla.x));
  vec2 uv = vec2((celda.x + vUv.x) / uRejilla.x, 1.0 - (celda.y + 1.0 - vUv.y) / uRejilla.y);
  vec3 col = texture(uAtlas, uv).rgb;
  // Al principio el pasillo está casi en blanco y negro; el color llega a medida que se avanza.
  float g = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(g) * 0.9, col, uColor);
  // Marco fino de latón y la loseta que pasa al lado se ilumina.
  vec2 b = min(vUv, 1.0 - vUv);
  float marco = 1.0 - smoothstep(0.0, 0.025, min(b.x, b.y * 1.6));
  col = mix(col, uLaton, marco * 0.85);
  col *= 0.6 + 0.32 * vCerca;
  // Un hueco oscuro en el centro de la pantalla, donde pasan las frases.
  vec2 sp = (gl_FragCoord.xy - uRect.xy) / uRect.zw - 0.5;
  col *= 1.0 - 0.42 * exp(-dot(sp * vec2(1.6, 2.6), sp * vec2(1.6, 2.6)) * 3.0);
  float d = length(vPos - uCam);
  float niebla = 1.0 - exp(-d * uNiebla);
  col = mix(col, uNoche, clamp(niebla, 0.0, 1.0));
  col = mix(col, uPapel, uBlanco);
  o = vec4(col, 1.0);
}`;

const FS_FONDO = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;
uniform vec4 uRect;   // en px de canvas
uniform vec2 uFuga;   // punto de fuga en uv del rect
uniform vec3 uNoche;
uniform vec3 uLaton;
uniform vec3 uPapel;
uniform float uBrillo;
uniform float uNucleo;  // la luz del final: se enciende cuando ya han pasado las frases
uniform float uBlanco;
void main() {
  vec2 uv = (gl_FragCoord.xy - uRect.xy) / uRect.zw;
  vec2 d = (uv - uFuga) * vec2(uRect.z / uRect.w, 1.0);
  float r = length(d);
  float halo = exp(-r * r * 9.0) * uBrillo;
  float nucleo = exp(-r * r * 140.0) * uNucleo;
  vec3 col = uNoche + uLaton * halo * 0.55 + vec3(1.0, 0.95, 0.86) * nucleo * 0.9;
  o = vec4(mix(col, uPapel, uBlanco), 1.0);
}`;

const LARGO = 64;

export function crearTunel(op: {
  pista: Element | null;
  fijo: HTMLElement | null;
  palabras: HTMLElement[];
  atlas: { url: string; columnas: number; filas: number; total: number };
}): Modulo {
  let gl: WebGL2RenderingContext;
  let prog: Programa;
  let progFondo: Programa;
  let quad: Malla | null = null;
  let atlas: WebGLTexture | null = null;
  let pedido = false;
  let liberado = false;

  /** El atlas (la imagen más pesada del túnel) se pide cuando el túnel está a tres pantallas. */
  async function cargarAtlas() {
    try {
      const a = await cargarImagen(gl, op.atlas.url);
      if (liberado) {
        gl.deleteTexture(a.tex);
        return;
      }
      atlas = a.tex;
      op.fijo?.setAttribute("data-gl", "");
    } catch {
      /* sin atlas: se queda el túnel del DOM */
    }
  }
  let instancias = 0;
  let aspectoMalla = 0;
  let progreso = 0;
  let mira = [0, 0];
  const vp = m4();
  const proj = m4();
  const view = m4();
  const cam: V3 = [0, 0, 2];
  let filas: number[][] = [];

  function construir(aspecto: number) {
    if (quad) liberarMalla(gl, quad);
    const W = Math.max(1.15, aspecto * 0.96);
    const H = 1;
    const datos: number[] = [];
    let t = 0;
    const tesela = () => t++ % op.atlas.total;
    const hueco = 0.06;
    // Suelo y techo: losetas a lo ancho.
    const nAncho = Math.max(3, Math.round((2 * W) / 1.05));
    const ancho = (2 * W) / nAncho;
    const hu = (ancho - hueco) / 2;
    const hv = hu / 1.6;
    for (let z = 0; z > -LARGO; z -= hv * 2 + hueco)
      for (let i = 0; i < nAncho; i++) {
        const x = -W + ancho * (i + 0.5);
        datos.push(x, -H, z - hv, hu, 0, 0, 0, 0, -hv, 0, -1, 0, tesela());
        datos.push(x, H, z - hv, hu, 0, 0, 0, 0, hv, 0, 1, 0, tesela());
      }
    // Paredes: dos losetas de alto.
    const altoT = (2 * H) / 2;
    const pv = (altoT - hueco) / 2;
    const pu = pv * 1.6;
    for (let z = 0; z > -LARGO; z -= pu * 2 + hueco)
      for (let j = 0; j < 2; j++) {
        const y = -H + altoT * (j + 0.5);
        datos.push(-W, y, z - pu, 0, 0, -pu, 0, pv, 0, -1, 0, 0, tesela());
        datos.push(W, y, z - pu, 0, 0, pu, 0, pv, 0, 1, 0, 0, tesela());
      }
    instancias = datos.length / 13;
    quad = malla(gl, [
      { loc: 0, data: new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), size: 2 },
    ]);
    gl.bindVertexArray(quad.vao);
    const buf = gl.createBuffer()!;
    quad.buffers.push(buf);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(datos), gl.STATIC_DRAW);
    const stride = 13 * 4;
    const attr = (loc: number, size: number, off: number) => {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off * 4);
      gl.vertexAttribDivisor(loc, 1);
    };
    attr(1, 3, 0);
    attr(2, 3, 3);
    attr(3, 3, 6);
    attr(4, 4, 9);
    gl.bindVertexArray(null);
    aspectoMalla = aspecto;
  }

  function rect(c: Contexto): Rect | null {
    if (!op.pista || !op.fijo) return null;
    return c.fijo(op.pista, op.fijo);
  }

  function moverPalabras() {
    // Tres frases, una tras otra; cada palabra viaja desde el fondo hasta pasar junto a quien mira.
    filas.forEach((fila, f) => {
      const inicio = 0.04 + f * 0.25;
      const l = rango(progreso, inicio, inicio + 0.32);
      fila.forEach((_, i) => {
        const el = op.palabras[fila[i]!];
        if (!el) return;
        const li = clamp(l * 1.3 - i * 0.07);
        const z = -2600 + 3100 * li * li;
        const a = smooth(rango(li, 0.02, 0.22)) * (1 - smooth(rango(li, 0.8, 0.96)));
        el.style.transform = `translate3d(0, 0, ${z.toFixed(1)}px)`;
        el.style.opacity = a.toFixed(3);
      });
    });
  }

  return {
    ancla: op.pista,
    orden: 40,
    margen: 0,
    async iniciar(c) {
      gl = c.gl;
      const [p1, p2] = await Promise.all([
        compilarAsync(gl, VS, FS),
        compilarAsync(gl, VS_PANTALLA, FS_FONDO),
      ]);
      prog = p1;
      progFondo = p2;
      construir(c.ancho / c.alto);
      // Agrupa las palabras por fila según su `data-palabra` («fila-índice»).
      const grupos = new Map<number, number[]>();
      op.palabras.forEach((el, i) => {
        const f = Number(el.dataset.palabra?.split("-")[0] ?? 0);
        grupos.set(f, [...(grupos.get(f) ?? []), i]);
      });
      filas = [...grupos.entries()].sort((x, y) => x[0] - y[0]).map(([, v]) => v);
      moverPalabras();
    },
    redimensionar(c) {
      if (!quad) return;
      const asp = c.ancho / c.alto;
      if (Math.abs(asp - aspectoMalla) > 0.05) construir(asp);
    },
    actualizar(c, visible) {
      if (!op.pista) return;
      const pista = c.rect(op.pista);
      if (!pedido && pista.y < c.alto * 3 && pista.y + pista.h > -c.alto) {
        pedido = true;
        void cargarAtlas();
      }
      const nuevo = clamp(-pista.y / Math.max(1, pista.h - c.alto));
      if (!visible && nuevo === progreso) return;
      progreso = nuevo;
      const p = c.puntero;
      const objetivoMira = p.activo && !p.tactil ? [(p.x / c.ancho) * 2 - 1, (p.y / c.alto) * 2 - 1] : [0, 0];
      if (c.inclinacion.activa) objetivoMira.splice(0, 2, c.inclinacion.x, c.inclinacion.y);
      mira = [damp(mira[0]!, objetivoMira[0]!, 3, c.dt), damp(mira[1]!, objetivoMira[1]!, 3, c.dt)];
      moverPalabras();
      // La cabecera vuelve a tinta cuando el túnel se funde en papel.
      if (op.pista instanceof HTMLElement) op.pista.dataset.tono = progreso > 0.88 ? "claro" : "oscuro";
    },
    dibujar(c) {
      const r = rect(c);
      if (!r || !atlas || !quad) return;
      const [x, y, w, h] = c.viewport(r);
      if (w <= 0 || h <= 0) return;
      const col = c.colores;
      // Se funde en papel justo antes de que el cierre suba por encima (--portada-tunel-solape).
      const blanco = smooth(rango(progreso, 0.8, 0.92));
      tijera(gl, x, y, w, h);
      gl.viewport(0, 0, c.escena.w, c.escena.h);
      gl.useProgram(progFondo.id);
      gl.uniform4f(progFondo.u.uRect!, x, y, w, h);
      gl.uniform2f(progFondo.u.uFuga!, 0.5 - mira[0]! * 0.06, 0.5 + mira[1]! * 0.06);
      gl.uniform3fv(progFondo.u.uNoche!, col.noche!);
      gl.uniform3fv(progFondo.u.uLaton!, col.laton!);
      gl.uniform3fv(progFondo.u.uPapel!, col.papel!);
      // Mientras vuelan las frases el fondo se queda oscuro para que se lean; luego se abre la luz.
      const luz = smooth(rango(progreso, 0.76, 0.9));
      gl.uniform1f(progFondo.u.uBrillo!, 0.22 + progreso * 0.2 + luz * 0.8);
      gl.uniform1f(progFondo.u.uNucleo!, 0.05 + 1.15 * luz);
      gl.uniform1f(progFondo.u.uBlanco!, blanco);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.viewport(x, y, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      cam[2] = 2 - progreso * (LARGO - 14);
      const balanceo = clamp(c.velocidad / 6000, -0.12, 0.12);
      perspective(proj, (62 * Math.PI) / 180, w / h, 0.05, 40);
      lookAt(
        view,
        [cam[0] + mira[0]! * 0.18, cam[1] - mira[1]! * 0.12, cam[2]],
        [mira[0]! * 0.5, -mira[1]! * 0.35, cam[2] - 6],
        [Math.sin(balanceo), Math.cos(balanceo), 0],
      );
      multiply(vp, proj, view);
      gl.useProgram(prog.id);
      gl.uniformMatrix4fv(prog.u.uVP!, false, vp);
      gl.uniform3fv(prog.u.uCam!, cam);
      gl.uniform1f(prog.u.uApertura!, 0.22);
      gl.uniform2f(prog.u.uRejilla!, op.atlas.columnas, op.atlas.filas);
      gl.uniform3fv(prog.u.uNoche!, col.noche!);
      gl.uniform3fv(prog.u.uLaton!, col.laton!);
      gl.uniform3fv(prog.u.uPapel!, col.papel!);
      gl.uniform1f(prog.u.uNiebla!, 0.11);
      gl.uniform1f(prog.u.uBlanco!, blanco);
      gl.uniform1f(prog.u.uColor!, smooth(rango(progreso, 0.04, 0.5)));
      gl.uniform4f(prog.u.uRect!, x, y, w, h);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.uniform1i(prog.u.uAtlas!, 0);
      gl.bindVertexArray(quad.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, instancias);
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0, 0, c.escena.w, c.escena.h);
    },
    liberar(gl) {
      liberado = true;
      liberarMalla(gl, quad);
      if (atlas) gl.deleteTexture(atlas);
      gl.deleteProgram(prog.id);
      gl.deleteProgram(progFondo.id);
      op.fijo?.removeAttribute("data-gl");
      for (const el of op.palabras) {
        el.style.removeProperty("transform");
        el.style.removeProperty("opacity");
      }
      if (op.pista instanceof HTMLElement) op.pista.dataset.tono = "oscuro";
    },
  };
}
