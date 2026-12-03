/**
 * Estela del cursor y pase final (CASE-005 §5, «ScreenPaint»; implementación propia).
 *
 * Campo de pintura a baja resolución (1/6 de pantalla) en ping-pong:
 *   rg = velocidad del trazo (px CSS por fotograma, en el espacio de la pantalla), b = peso.
 * Cada fotograma el campo se advecta un poco con su propia velocidad, se disipa y recibe el segmento
 * que recorrió el puntero (radio según la velocidad). El pase final:
 *   - desplaza las UV de la escena con ese campo (la escena se deforma bajo el cursor),
 *   - separa los canales R, G y B (dispersión) y añade un brillo irisado de lámina fina en los bordes
 *     del trazo, como un cristal húmedo que pasa por encima,
 *   - y termina con una viñeta muy suave y un ruido de 1/255 contra las bandas.
 * Sin flotantes en el dispositivo, el campo se guarda en 8 bits centrado en 0,5 (menos precisión).
 */
import { compilarAsync, destino, type Destino, liberarDestino, type Programa, usar, VS_PANTALLA } from "./gl";
import type { Compositor, Contexto } from "./motor";

const FS_PINTAR = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;
uniform sampler2D uPrev;
uniform vec2 uTam;        // tamaño del campo en texeles
uniform vec2 uPantalla;   // px CSS
uniform vec2 uA;          // puntero anterior (px CSS, origen arriba)
uniform vec2 uB;          // puntero actual
uniform vec2 uVel;        // velocidad del puntero (px CSS / fotograma)
uniform float uRadio;     // px CSS
uniform float uFuerza;
uniform float uDisVel;
uniform float uDisPeso;
uniform float uCodificado;

vec4 leer(vec2 uv) {
  vec4 v = texture(uPrev, uv);
  if (uCodificado > 0.5) v.rg = (v.rg - 0.5) * 64.0;
  return v;
}

void main() {
  // Advección: el trazo viaja un poco en su propia dirección.
  vec4 cur = leer(vUv);
  vec2 desp = cur.rg / uPantalla * 0.6;
  vec4 v = leer(vUv - vec2(desp.x, -desp.y));
  v.rg *= uDisVel;
  v.b *= uDisPeso;

  // Segmento del puntero (distancia del píxel al segmento A→B).
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uPantalla;
  vec2 ab = uB - uA;
  float t = clamp(dot(p - uA, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
  float d = length(p - (uA + ab * t));
  float k = smoothstep(uRadio, 0.0, d) * uFuerza;
  v.rg += uVel * k;
  v.b = min(1.0, v.b + k * 0.9);
  v.rg = clamp(v.rg, vec2(-30.0), vec2(30.0));

  if (uCodificado > 0.5) v.rg = v.rg / 64.0 + 0.5;
  o = vec4(v.rgb, 1.0);
}`;

const FS_FINAL = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;
uniform sampler2D uEscena;
uniform sampler2D uCampo;
uniform vec2 uPantalla;
uniform vec2 uTexel;     // 1 / tamaño del campo
uniform float uCodificado;
uniform float uTiempo;
uniform float uIntensidad;
uniform float uVineta;

vec4 campo(vec2 uv) {
  vec4 v = texture(uCampo, uv);
  if (uCodificado > 0.5) v.rg = (v.rg - 0.5) * 64.0;
  return v;
}

// Color de lámina fina: el tono cambia con el grosor aparente (aproximación espectral barata).
vec3 lamina(float x) {
  return 0.5 + 0.5 * cos(6.2831 * (x + vec3(0.0, 0.33, 0.67)));
}

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

void main() {
  vec4 f = campo(vUv);
  // Pendiente del peso: el «relieve» del trazo, para el brillo y la refracción.
  float pr = campo(vUv + vec2(uTexel.x, 0.0)).b;
  float pl = campo(vUv - vec2(uTexel.x, 0.0)).b;
  float pu = campo(vUv + vec2(0.0, uTexel.y)).b;
  float pd = campo(vUv - vec2(0.0, uTexel.y)).b;
  vec2 g = vec2(pr - pl, pu - pd);
  float peso = f.b * uIntensidad;

  vec2 vel = f.rg / uPantalla;
  vec2 off = (vec2(-vel.x, vel.y) * 2.2 + g * 0.018) * uIntensidad;
  float disp = (length(g) * 0.012 + peso * 0.004);
  vec3 col;
  col.r = texture(uEscena, vUv + off * 1.0 + g * disp).r;
  col.g = texture(uEscena, vUv + off * 1.08).g;
  col.b = texture(uEscena, vUv + off * 1.16 - g * disp).b;

  // Brillo de cristal: luz desde arriba a la izquierda sobre el relieve del trazo.
  vec3 n = normalize(vec3(-g * 9.0, 1.0));
  float spec = pow(max(dot(n, normalize(vec3(-0.45, 0.55, 0.7))), 0.0), 24.0);
  float borde = clamp(length(g) * 6.0, 0.0, 1.0);
  vec3 iris = lamina(peso * 1.6 + dot(g, vec2(3.0, -2.0)) + uTiempo * 0.05);
  col = mix(col, col * (0.82 + 0.36 * iris), borde * 0.55 * uIntensidad);
  col += spec * 0.22 * smoothstep(0.02, 0.2, peso);

  // Viñeta muy suave y ruido contra las bandas.
  vec2 q = vUv - 0.5;
  col *= 1.0 - uVineta * dot(q, q) * 1.4;
  col += (hash(gl_FragCoord.xy + fract(uTiempo) * 61.0) - 0.5) / 255.0;
  o = vec4(col, 1.0);
}`;

export function crearPintura(): Compositor & { pintar: boolean } {
  let gl: WebGL2RenderingContext;
  let pPintar: Programa;
  let pFinal: Programa;
  let a: Destino | null = null;
  let b: Destino | null = null;
  let codificado = 0;
  let iniciado = false;
  let ax = 0;
  let ay = 0;
  let hayAnterior = false;

  const api = {
    pintar: true,
    async iniciar(c: Contexto) {
      gl = c.gl;
      codificado = gl.getExtension("EXT_color_buffer_float") ? 0 : 1;
      [pPintar, pFinal] = await Promise.all([
        compilarAsync(gl, VS_PANTALLA, FS_PINTAR),
        compilarAsync(gl, VS_PANTALLA, FS_FINAL),
      ]);
      iniciado = true;
    },
    redimensionar(c: Contexto) {
      if (!iniciado) return;
      liberarDestino(gl, a);
      liberarDestino(gl, b);
      const w = Math.max(8, Math.round(c.ancho / 6));
      const h = Math.max(8, Math.round(c.alto / 6));
      a = destino(gl, w, h, { flotante: !codificado });
      b = destino(gl, w, h, { flotante: !codificado });
      for (const d of [a, b]) {
        usar(gl, d);
        gl.clearColor(codificado ? 0.5 : 0, codificado ? 0.5 : 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
    },
    actualizar(c: Contexto) {
      if (!a || !b) return;
      const p = c.puntero;
      const vx = p.x - p.px || 0;
      const vy = p.y - p.py || 0;
      const velocidad = Math.hypot(vx, vy);
      if (!hayAnterior) {
        ax = p.x;
        ay = p.y;
        hayAnterior = true;
      }
      usar(gl, b);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(pPintar.id);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, a.tex);
      gl.uniform1i(pPintar.u.uPrev!, 0);
      gl.uniform2f(pPintar.u.uTam!, a.w, a.h);
      gl.uniform2f(pPintar.u.uPantalla!, c.ancho, c.alto);
      gl.uniform2f(pPintar.u.uA!, ax, ay);
      gl.uniform2f(pPintar.u.uB!, p.x, p.y);
      gl.uniform2f(pPintar.u.uVel!, vx, vy);
      const radio = Math.min(110, 18 + velocidad * 2.2);
      gl.uniform1f(pPintar.u.uRadio!, radio);
      gl.uniform1f(
        pPintar.u.uFuerza!,
        api.pintar && p.activo && velocidad > 0.3 ? Math.min(1, velocidad / 30) : 0,
      );
      gl.uniform1f(pPintar.u.uDisVel!, Math.pow(0.9, c.dt * 60));
      gl.uniform1f(pPintar.u.uDisPeso!, Math.pow(0.955, c.dt * 60));
      gl.uniform1f(pPintar.u.uCodificado!, codificado);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      [a, b] = [b, a];
      ax = p.x;
      ay = p.y;
    },
    componer(c: Contexto, escena: WebGLTexture) {
      if (!a) return;
      usar(gl, null, c.canvas.width, c.canvas.height);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(pFinal.id);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, escena);
      gl.uniform1i(pFinal.u.uEscena!, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, a.tex);
      gl.uniform1i(pFinal.u.uCampo!, 1);
      gl.uniform2f(pFinal.u.uPantalla!, c.ancho, c.alto);
      gl.uniform2f(pFinal.u.uTexel!, 1 / a.w, 1 / a.h);
      gl.uniform1f(pFinal.u.uCodificado!, codificado);
      gl.uniform1f(pFinal.u.uTiempo!, c.tiempo);
      gl.uniform1f(pFinal.u.uIntensidad!, api.pintar ? 1 : 0);
      gl.uniform1f(pFinal.u.uVineta!, 0.12);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    liberar(g: WebGL2RenderingContext) {
      liberarDestino(g, a);
      liberarDestino(g, b);
      if (pPintar) g.deleteProgram(pPintar.id);
      if (pFinal) g.deleteProgram(pFinal.id);
    },
  };
  return api;
}
