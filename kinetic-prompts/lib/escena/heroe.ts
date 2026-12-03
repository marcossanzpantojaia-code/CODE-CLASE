/**
 * Acto 1 · Héroe: la marca K en 3D, en laca negra, cerámica marfil y latón, dentro de un panel de escena
 * redondeado (CASE-005 §5: física propia con nubes de esferas, atracción al centro, cámara de 25°).
 *
 * Física (escrita desde cero): cada K es un sólido con posición, velocidad, orientación y velocidad
 * angular; inercia de esfera (0,4·m·R²). Fuerza elástica hacia el centro (elíptica, para llenar el panel),
 * choques entre esferas de cuerpos distintos con impulso, restitución y fricción, y el cursor como un rayo
 * que aparta lo que toca y lo hace girar. Se simula con subpasos fijos.
 *
 * Luz: entorno de estudio analítico (ventana grande arriba a la izquierda, recorte a la derecha y rebote
 * cálido abajo), sin texturas. Cada material reacciona a él a su manera (laca con capa transparente,
 * cerámica difusa con brillo, latón metálico).
 */
import { marcaK } from "./geometria";
import { compilarAsync, liberarMalla, malla, type Malla, type Programa, tijera } from "./gl";
import {
  add,
  clamp,
  compose,
  cross,
  dot,
  len,
  lookAt,
  m4,
  multiply,
  perspective,
  type Q,
  qIntegrate,
  qRandom,
  qRot,
  scale,
  semilla,
  sub,
  type V3,
} from "./mates";
import type { Modulo } from "./motor";

const VS = /* glsl */ `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
layout(location=2) in mat4 aModelo;
layout(location=6) in vec2 aDatos; // x: material, y: oclusión por vecinos
uniform mat4 uVP;
out vec3 vNor;
out vec3 vPos;
flat out float vMat;
out float vOcl;
void main() {
  vec4 w = aModelo * vec4(aPos, 1.0);
  vPos = w.xyz;
  vNor = mat3(aModelo) * aNor;
  vMat = aDatos.x;
  vOcl = aDatos.y;
  gl_Position = uVP * w;
}`;

const FS = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNor;
in vec3 vPos;
flat in float vMat;
in float vOcl;
out vec4 o;
uniform vec3 uCam;
uniform vec3 uLaca;
uniform vec3 uMarfil;
uniform vec3 uLaton;
uniform vec3 uFondo;
uniform vec4 uPanel;   // x, y, w, h en px de canvas (origen abajo)
uniform float uRadio;  // radio de esquina en px de canvas
uniform float uNiebla;

// Entorno de estudio: devuelve la luz que llega desde la dirección d.
vec3 entorno(vec3 d, float rugosidad) {
  float k = mix(1.0, 0.25, rugosidad);
  // Ventana grande arriba a la izquierda.
  vec3 v = normalize(vec3(-0.55, 0.7, 0.45));
  float ventana = smoothstep(0.55 * k + 0.25, 0.98, dot(d, v));
  // Recorte estrecho a la derecha.
  vec3 r = normalize(vec3(0.9, 0.15, 0.2));
  float recorte = smoothstep(0.82 * k + 0.12, 0.995, dot(d, r));
  // Cielo y suelo del estudio.
  float cielo = smoothstep(-0.2, 0.9, d.y);
  vec3 base = mix(uFondo * 0.6 + 0.02, uFondo * 1.4 + 0.05, cielo);
  vec3 calido = vec3(1.0, 0.86, 0.7) * smoothstep(0.1, -0.9, d.y) * 0.18;
  return base + calido + vec3(1.0, 0.98, 0.95) * ventana * 2.4 + vec3(0.85, 0.9, 1.0) * recorte * 1.1;
}

float esquina(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  // Recorte por el panel redondeado.
  vec2 c = uPanel.xy + uPanel.zw * 0.5;
  if (esquina(gl_FragCoord.xy - c, uPanel.zw * 0.5, uRadio) > 0.0) discard;

  vec3 n = normalize(vNor);
  vec3 v = normalize(uCam - vPos);
  if (dot(n, v) < 0.0) n = -n;
  vec3 r = reflect(-v, n);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 5.0);
  vec3 col;
  if (vMat < 0.5) {
    // Laca negra: casi sin difuso; capa transparente que refleja el estudio.
    vec3 dif = uLaca * (0.5 + 0.9 * entorno(n, 1.0));
    vec3 spec = entorno(r, 0.04) * mix(0.09, 1.0, fres) * 1.15;
    col = dif + spec;
  } else if (vMat < 1.5) {
    // Cerámica marfil: difusa con luz envolvente y brillo.
    vec3 dif = uMarfil * entorno(n, 1.0) * 0.62;
    vec3 spec = entorno(r, 0.18) * mix(0.04, 0.9, fres) * 0.7;
    col = dif + spec;
  } else {
    // Latón: metal, el reflejo toma su color; un difuso cálido para que no se apague en las sombras.
    vec3 refl = entorno(r, 0.26);
    vec3 f0 = uLaton;
    vec3 f = f0 + (1.0 - f0) * fres;
    col = refl * f * 1.05 + uLaton * (0.12 + 0.22 * entorno(n, 1.0).r);
  }
  col *= mix(1.0, 0.55, vOcl);
  // Profundidad: lo del fondo se funde con la escena (falso desenfoque atmosférico).
  float fondo = clamp((-vPos.z - 0.5) * uNiebla, 0.0, 0.7);
  col = mix(col, uFondo, fondo);
  o = vec4(col, 1.0);
}`;

const VS_PANEL = /* glsl */ `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FS_PANEL = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;
uniform vec4 uPanel;
uniform float uRadio;
uniform vec3 uFondo;
uniform vec3 uPapel;
uniform vec3 uLaton;
float esquina(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void main() {
  vec2 c = uPanel.xy + uPanel.zw * 0.5;
  float d = esquina(gl_FragCoord.xy - c, uPanel.zw * 0.5, uRadio);
  vec2 uv = (gl_FragCoord.xy - uPanel.xy) / uPanel.zw;
  // Foco de estudio arriba y un halo cálido muy leve en el centro.
  float foco = 1.0 - smoothstep(0.0, 0.95, length((uv - vec2(0.42, 1.05)) * vec2(0.9, 1.4)));
  float halo = 1.0 - smoothstep(0.0, 0.7, length((uv - vec2(0.5, 0.45)) * vec2(1.0, 1.6)));
  vec3 col = uFondo * (0.78 + 0.5 * foco) + uLaton * halo * 0.035;
  float a = 1.0 - smoothstep(-1.0, 0.5, d);
  o = vec4(mix(uPapel, col, a), 1.0);
}`;

type Cuerpo = { p: V3; v: V3; q: Q; w: V3; mat: number; ocl: number; esc: number };

export function crearHeroe(ancla: Element | null, opciones: { cantidad: number }): Modulo {
  let gl: WebGL2RenderingContext;
  let prog: Programa;
  let progPanel: Programa;
  let k: Malla | null = null;
  let instancias: WebGLBuffer | null = null;
  let datos: WebGLBuffer | null = null;
  const vp = m4();
  const proj = m4();
  const view = m4();
  const cam: V3 = [0, 0, 13.5];
  const fov = (25 * Math.PI) / 180;
  const cuerpos: Cuerpo[] = [];
  let esferas: { c: V3; r: number }[] = [];
  let modelos = new Float32Array(0);
  let extra = new Float32Array(0);
  let aspecto = 2;
  let semiAlto = Math.tan(fov / 2) * cam[2];
  let acumulado = 0;
  let rayo: { o: V3; d: V3; activo: boolean; fuerza: number } = {
    o: cam,
    d: [0, 0, -1],
    activo: false,
    fuerza: 0,
  };
  const rand = semilla(20261202);

  const elipse = () => {
    const ax = Math.max(1, aspecto) * 0.95;
    const ay = Math.max(1, 1 / aspecto) * 0.66;
    return [ax, ay, 1.4] as V3;
  };

  function poblar() {
    cuerpos.length = 0;
    const [ax, ay] = elipse();
    for (let i = 0; i < opciones.cantidad; i++) {
      const ang = rand() * Math.PI * 2;
      const rr = Math.sqrt(rand()) * 4.2;
      cuerpos.push({
        p: [Math.cos(ang) * rr * ax, Math.sin(ang) * rr * ay, (rand() - 0.5) * 3],
        v: [0, 0, 0],
        q: qRandom(rand),
        w: [(rand() - 0.5) * 0.6, (rand() - 0.5) * 0.6, (rand() - 0.5) * 0.6],
        // Reparto de materiales: más laca y marfil, el latón como acento.
        mat: [1, 2, 0, 1, 2, 1, 0, 2, 1, 0][i % 10]!,
        ocl: 0,
        esc: 1.22 + rand() * 0.26,
      });
    }
    // Asentar la escena antes del primer fotograma.
    for (let i = 0; i < 240; i++) paso(1 / 60);
  }

  const MASA = 1;
  const R_INERCIA = 0.85;
  const INERCIA = 0.4 * MASA * R_INERCIA * R_INERCIA;

  function paso(dt: number) {
    const [ax, ay, az] = elipse();
    // Fuerzas: muelle elíptico hacia el centro, amortiguación y un leve giro perpetuo.
    for (const b of cuerpos) {
      const f: V3 = [(-b.p[0] / (ax * ax)) * 6, (-b.p[1] / (ay * ay)) * 6, (-b.p[2] / (az * az)) * 6];
      b.v = add(b.v, scale(f, dt / MASA));
      const amort = Math.exp(-1.6 * dt);
      b.v = scale(b.v, amort);
      b.w = scale(b.w, Math.exp(-0.9 * dt));
      if (rayo.activo) {
        const rel = sub(b.p, rayo.o);
        const t = dot(rel, rayo.d);
        const cerca = add(rayo.o, scale(rayo.d, t));
        const dif = sub(b.p, cerca);
        const d = len(dif);
        const R = 2.1 * b.esc;
        if (d < R && t > 0) {
          const k = (1 - d / R) ** 2 * rayo.fuerza;
          const dir = d > 1e-4 ? scale(dif, 1 / d) : ([0, 1, 0] as V3);
          b.v = add(b.v, scale(dir, k * 26 * dt));
          b.w = add(b.w, scale(cross(rayo.d, dir), k * 9 * dt));
        }
      }
    }
    // Choques entre nubes de esferas.
    const n = cuerpos.length;
    const mundo: V3[][] = cuerpos.map((b) => esferas.map((s) => add(b.p, qRot(b.q, scale(s.c, b.esc)))));
    for (const b of cuerpos) b.ocl = 0;
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const A = cuerpos[i]!;
        const B = cuerpos[j]!;
        const dc = len(sub(A.p, B.p));
        if (dc < 3.2) {
          A.ocl += (3.2 - dc) * 0.04;
          B.ocl += (3.2 - dc) * 0.04;
        }
        if (dc > 2.2 * Math.max(A.esc, B.esc)) continue;
        const ea = mundo[i]!;
        const eb = mundo[j]!;
        for (let s = 0; s < ea.length; s++)
          for (let t = 0; t < eb.length; t++) {
            const ra = esferas[s]!.r * A.esc;
            const rb = esferas[t]!.r * B.esc;
            const d = sub(eb[t]!, ea[s]!);
            const dist = len(d);
            const pen = ra + rb - dist;
            if (pen <= 0 || dist < 1e-5) continue;
            const nrm = scale(d, 1 / dist);
            const contacto = add(ea[s]!, scale(nrm, ra));
            const brA = sub(contacto, A.p);
            const brB = sub(contacto, B.p);
            // Corrección de posición (la mitad a cada uno).
            const corr = scale(nrm, pen * 0.5);
            A.p = sub(A.p, corr);
            B.p = add(B.p, corr);
            // Impulso con restitución y giro.
            const va = add(A.v, cross(A.w, brA));
            const vb = add(B.v, cross(B.w, brB));
            const vrel = sub(vb, va);
            const vn = dot(vrel, nrm);
            if (vn > 0) continue;
            const ca = cross(brA, nrm);
            const cb = cross(brB, nrm);
            const den = 2 / MASA + dot(ca, ca) / INERCIA + dot(cb, cb) / INERCIA;
            const j1 = (-(1 + 0.25) * vn) / den;
            const imp = scale(nrm, j1);
            A.v = sub(A.v, scale(imp, 1 / MASA));
            B.v = add(B.v, scale(imp, 1 / MASA));
            A.w = sub(A.w, scale(cross(brA, imp), 1 / INERCIA));
            B.w = add(B.w, scale(cross(brB, imp), 1 / INERCIA));
            // Fricción tangencial ligera.
            const tang = sub(vrel, scale(nrm, vn));
            const tl = len(tang);
            if (tl > 1e-4) {
              const ft = scale(tang, Math.min(j1 * 0.12, tl * 0.5) / tl / 2);
              A.v = add(A.v, ft);
              B.v = sub(B.v, ft);
            }
          }
      }
    for (const b of cuerpos) {
      b.ocl = clamp(b.ocl, 0, 0.6);
      b.p = add(b.p, scale(b.v, dt));
      b.q = qIntegrate(b.q, b.w, dt);
    }
  }

  function subir() {
    for (let i = 0; i < cuerpos.length; i++) {
      const b = cuerpos[i]!;
      compose(modelos, i * 16, b.q, b.p, [b.esc, b.esc, b.esc]);
      extra[i * 2] = b.mat;
      extra[i * 2 + 1] = b.ocl;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, instancias);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, modelos);
    gl.bindBuffer(gl.ARRAY_BUFFER, datos);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, extra);
  }

  return {
    ancla,
    orden: 10,
    margen: 80,
    async iniciar(c) {
      gl = c.gl;
      [prog, progPanel] = await Promise.all([
        compilarAsync(gl, VS, FS),
        compilarAsync(gl, VS_PANEL, FS_PANEL),
      ]);
      const { geo, esferas: es } = marcaK();
      esferas = es.map((e) => ({ c: e.c, r: e.r }));
      k = malla(
        gl,
        [
          { loc: 0, data: geo.pos, size: 3 },
          { loc: 1, data: geo.nor, size: 3 },
        ],
        geo.idx,
      );
      // Atributos por instancia en el mismo VAO.
      gl.bindVertexArray(k.vao);
      modelos = new Float32Array(opciones.cantidad * 16);
      extra = new Float32Array(opciones.cantidad * 2);
      instancias = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, instancias);
      gl.bufferData(gl.ARRAY_BUFFER, modelos.byteLength, gl.DYNAMIC_DRAW);
      for (let i = 0; i < 4; i++) {
        gl.enableVertexAttribArray(2 + i);
        gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, 64, i * 16);
        gl.vertexAttribDivisor(2 + i, 1);
      }
      datos = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, datos);
      gl.bufferData(gl.ARRAY_BUFFER, extra.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(6);
      gl.vertexAttribPointer(6, 2, gl.FLOAT, false, 8, 0);
      gl.vertexAttribDivisor(6, 1);
      gl.bindVertexArray(null);
      k.buffers.push(instancias!, datos!);
      if (ancla) {
        const r = c.rect(ancla);
        aspecto = r.w / Math.max(1, r.h);
      }
      poblar();
      ancla?.setAttribute("data-gl", "");
    },
    redimensionar(c) {
      if (!ancla) return;
      const r = c.rect(ancla);
      const nuevo = r.w / Math.max(1, r.h);
      if (Math.abs(nuevo - aspecto) > 0.01) aspecto = nuevo;
    },
    actualizar(c, visible) {
      if (!visible || !ancla) return;
      const r = c.rect(ancla);
      // Rayo del cursor (o de la inclinación del teléfono) en el espacio de la escena.
      const p = c.puntero;
      let nx = ((p.x - r.x) / r.w) * 2 - 1;
      let ny = 1 - ((p.y - r.y) / r.h) * 2;
      let dentro = p.activo && nx > -1.05 && nx < 1.05 && ny > -1.05 && ny < 1.05;
      if (c.inclinacion.activa) {
        nx = c.inclinacion.x * 0.9;
        ny = -c.inclinacion.y * 0.9;
        dentro = true;
      }
      semiAlto = Math.tan(fov / 2) * cam[2];
      const objetivo: V3 = [nx * semiAlto * aspecto, ny * semiAlto, 0];
      const dir = sub(objetivo, cam);
      const l = len(dir);
      const velocidad = Math.hypot(p.vx, p.vy);
      rayo = {
        o: cam,
        d: scale(dir, 1 / l),
        activo: dentro,
        fuerza: c.inclinacion.activa ? 0.5 : 0.45 + Math.min(1.6, velocidad / 900),
      };
      acumulado += Math.min(c.dt, 1 / 20);
      const h = 1 / 90;
      let pasos = 0;
      while (acumulado >= h && pasos < 4) {
        paso(h);
        acumulado -= h;
        pasos++;
      }
      if (pasos === 4) acumulado = 0;
    },
    dibujar(c) {
      if (!ancla || !k) return;
      const r = c.rect(ancla);
      const [x, y, w, h] = c.viewport(r);
      if (w <= 0 || h <= 0) return;
      const radio = 20 * c.escala;
      const col = c.colores;
      tijera(gl, x, y, w, h);
      // Panel de fondo (cubre también las esquinas con el papel).
      gl.viewport(0, 0, c.escena.w, c.escena.h);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(progPanel.id);
      gl.uniform4f(progPanel.u.uPanel!, x, y, w, h);
      gl.uniform1f(progPanel.u.uRadio!, radio);
      gl.uniform3fv(progPanel.u.uFondo!, col.noche!);
      gl.uniform3fv(progPanel.u.uPapel!, col.papel!);
      gl.uniform3fv(progPanel.u.uLaton!, col.laton!);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Las K.
      subir();
      gl.viewport(x, y, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.CULL_FACE);
      perspective(proj, fov, aspecto, 4, 40);
      lookAt(view, cam, [0, 0, 0]);
      multiply(vp, proj, view);
      gl.useProgram(prog.id);
      gl.uniformMatrix4fv(prog.u.uVP!, false, vp);
      gl.uniform3fv(prog.u.uCam!, cam);
      gl.uniform3fv(prog.u.uLaca!, col.laca!);
      gl.uniform3fv(prog.u.uMarfil!, col.marfil!);
      gl.uniform3fv(prog.u.uLaton!, col.laton!);
      gl.uniform3fv(prog.u.uFondo!, col.noche!);
      gl.uniform4f(prog.u.uPanel!, x, y, w, h);
      gl.uniform1f(prog.u.uRadio!, radio);
      gl.uniform1f(prog.u.uNiebla!, 0.16);
      gl.bindVertexArray(k.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, k.n, gl.UNSIGNED_INT, 0, cuerpos.length);
      gl.bindVertexArray(null);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0, 0, c.escena.w, c.escena.h);
    },
    liberar(g) {
      ancla?.removeAttribute("data-gl");
      liberarMalla(g, k);
      if (prog) g.deleteProgram(prog.id);
      if (progPanel) g.deleteProgram(progPanel.id);
    },
  };
}
