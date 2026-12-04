/**
 * Utilidades WebGL2 de la escena: programas, render targets (con antialias por muestreo múltiple),
 * texturas de imagen y de vídeo, y el triángulo que cubre la pantalla. Sin dependencias.
 */

export type Programa = {
  id: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null>;
};

function empezar(gl: WebGL2RenderingContext, vs: string, fs: string, salidas?: string[]) {
  const sh = (tipo: number, src: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const p = gl.createProgram()!;
  const v = sh(gl.VERTEX_SHADER, vs);
  const f = sh(gl.FRAGMENT_SHADER, fs);
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  // Programa de cálculo (transform feedback): las salidas del vértice se guardan en un búfer, entrelazadas.
  if (salidas) gl.transformFeedbackVaryings(p, salidas, gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(p);
  return { p, v, f };
}

function terminar(gl: WebGL2RenderingContext, { p, v, f }: ReturnType<typeof empezar>): Programa {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
    const detalle =
      (!gl.getShaderParameter(v, gl.COMPILE_STATUS) && gl.getShaderInfoLog(v)) ||
      (!gl.getShaderParameter(f, gl.COMPILE_STATUS) && gl.getShaderInfoLog(f)) ||
      gl.getProgramInfoLog(p) ||
      "error";
    throw new Error(`programa: ${detalle}`);
  }
  gl.deleteShader(v);
  gl.deleteShader(f);
  const u: Programa["u"] = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    if (!info) continue;
    const nombre = info.name.replace(/\[0\]$/, "");
    u[nombre] = gl.getUniformLocation(p, info.name);
  }
  return { id: p, u };
}

export function compilar(gl: WebGL2RenderingContext, vs: string, fs: string): Programa {
  return terminar(gl, empezar(gl, vs, fs));
}

const COMPLETION_STATUS_KHR = 0x91b1;

/**
 * Compila sin bloquear el hilo principal cuando el navegador lo permite (KHR_parallel_shader_compile,
 * CASE-006: la compilación de shaders es lo que dispara el INP de una escena 3D). Sin la extensión,
 * compila como `compilar`. Lee el estado solo cuando el driver dice que ha terminado.
 */
export async function compilarAsync(
  gl: WebGL2RenderingContext,
  vs: string,
  fs: string,
  salidas?: string[],
): Promise<Programa> {
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  const partes = empezar(gl, vs, fs, salidas);
  if (ext) {
    const inicio = performance.now();
    while (
      !gl.isContextLost() &&
      !gl.getProgramParameter(partes.p, COMPLETION_STATUS_KHR) &&
      performance.now() - inicio < 8000
    ) {
      await new Promise((r) => requestAnimationFrame(() => r(null)));
    }
  }
  return terminar(gl, partes);
}

/** Vértice del triángulo a pantalla completa (sin búferes: usa gl_VertexID). */
export const VS_PANTALLA = /* glsl */ `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export type Destino = {
  fb: WebGLFramebuffer;
  tex: WebGLTexture;
  w: number;
  h: number;
  /** Con muestreo múltiple: búfer donde se dibuja; luego se resuelve en `tex`. */
  msaa?: { fb: WebGLFramebuffer; color: WebGLRenderbuffer; depth: WebGLRenderbuffer };
  depth?: WebGLRenderbuffer;
};

export function textura(
  gl: WebGL2RenderingContext,
  w: number,
  h: number,
  flotante = false,
  filtro = gl.LINEAR,
) {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  if (flotante) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

export function destino(
  gl: WebGL2RenderingContext,
  w: number,
  h: number,
  opciones: { flotante?: boolean; profundidad?: boolean; muestras?: number } = {},
): Destino {
  const tex = textura(gl, w, h, opciones.flotante);
  const fb = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const d: Destino = { fb, tex, w, h };
  const muestras = opciones.muestras ?? 0;
  if (muestras > 1) {
    const mfb = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, mfb);
    const color = gl.createRenderbuffer()!;
    gl.bindRenderbuffer(gl.RENDERBUFFER, color);
    gl.renderbufferStorageMultisample(
      gl.RENDERBUFFER,
      muestras,
      opciones.flotante ? gl.RGBA16F : gl.RGBA8,
      w,
      h,
    );
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
    const depth = gl.createRenderbuffer()!;
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, muestras, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    d.msaa = { fb: mfb, color, depth };
  } else if (opciones.profundidad) {
    const depth = gl.createRenderbuffer()!;
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    d.depth = depth;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return d;
}

/** Mapa de sombras: textura de profundidad que se compara al leerla (PCF por hardware). */
export type MapaSombra = { fb: WebGLFramebuffer; tex: WebGLTexture; tam: number };

export function mapaSombra(gl: WebGL2RenderingContext, tam: number): MapaSombra {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, tam, tam);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const fb = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { fb, tex, tam };
}

export function liberarSombra(gl: WebGL2RenderingContext, s: MapaSombra | null | undefined) {
  if (!s) return;
  gl.deleteFramebuffer(s.fb);
  gl.deleteTexture(s.tex);
}

/** Empieza a dibujar en el destino (en el búfer con muestras si lo tiene). */
export function usar(gl: WebGL2RenderingContext, d: Destino | null, ancho?: number, alto?: number) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, d ? (d.msaa?.fb ?? d.fb) : null);
  gl.viewport(0, 0, d ? d.w : ancho!, d ? d.h : alto!);
}

/** Resuelve el muestreo múltiple en la textura del destino. */
export function resolver(gl: WebGL2RenderingContext, d: Destino) {
  if (!d.msaa) return;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, d.msaa.fb);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, d.fb);
  gl.blitFramebuffer(0, 0, d.w, d.h, 0, 0, d.w, d.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
}

export function liberarDestino(gl: WebGL2RenderingContext, d: Destino | null | undefined) {
  if (!d) return;
  gl.deleteFramebuffer(d.fb);
  gl.deleteTexture(d.tex);
  if (d.depth) gl.deleteRenderbuffer(d.depth);
  if (d.msaa) {
    gl.deleteFramebuffer(d.msaa.fb);
    gl.deleteRenderbuffer(d.msaa.color);
    gl.deleteRenderbuffer(d.msaa.depth);
  }
}

/** Carga una imagen como textura (sRGB → se guarda tal cual; el shader trabaja en el mismo espacio). */
export async function cargarImagen(gl: WebGL2RenderingContext, url: string, mipmaps = true) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`imagen ${url}: ${res.status}`);
  const bmp = await createImageBitmap(await res.blob(), {
    imageOrientation: "flipY",
    premultiplyAlpha: "none",
  });
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
  if (mipmaps) {
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const tam = { w: bmp.width, h: bmp.height };
  bmp.close();
  return { tex, ...tam };
}

/** Textura que se alimenta de un <video>; `subir()` copia el fotograma actual si hay uno nuevo. */
export function texturaVideo(gl: WebGL2RenderingContext) {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 2, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(16));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  let w = 0;
  let h = 0;
  return {
    tex,
    get w() {
      return w;
    },
    get h() {
      return h;
    },
    subir(video: HTMLVideoElement) {
      if (video.readyState < 2 || !video.videoWidth) return false;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      if (video.videoWidth !== w || video.videoHeight !== h) {
        w = video.videoWidth;
        h = video.videoHeight;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, video);
      } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, video);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      return true;
    },
  };
}

/** Recorta el dibujo a un rectángulo de viewport (x, y, w, h en px de canvas) que puede salirse del canvas. */
export function tijera(gl: WebGL2RenderingContext, x: number, y: number, w: number, h: number) {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(x0, y0, Math.max(0, x + w - x0), Math.max(0, y + h - y0));
}

/** Malla con atributos entrelazados por nombre; devuelve el VAO y el número de índices. */
export type Malla = { vao: WebGLVertexArrayObject; n: number; buffers: WebGLBuffer[] };

export function malla(
  gl: WebGL2RenderingContext,
  atributos: { loc: number; data: Float32Array; size: number }[],
  indices?: Uint16Array | Uint32Array,
): Malla {
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  const buffers: WebGLBuffer[] = [];
  for (const a of atributos) {
    const b = gl.createBuffer()!;
    buffers.push(b);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, a.data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(a.loc);
    gl.vertexAttribPointer(a.loc, a.size, gl.FLOAT, false, 0, 0);
  }
  let n = (atributos[0]?.data.length ?? 0) / (atributos[0]?.size ?? 1);
  if (indices) {
    const b = gl.createBuffer()!;
    buffers.push(b);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    n = indices.length;
  }
  gl.bindVertexArray(null);
  return { vao, n, buffers };
}

export function liberarMalla(gl: WebGL2RenderingContext, m: Malla | null | undefined) {
  if (!m) return;
  gl.deleteVertexArray(m.vao);
  m.buffers.forEach((b) => gl.deleteBuffer(b));
}

/** Convierte un color CSS resuelto («rgb(…)» o «color(srgb …)») en [r, g, b] de 0 a 1. */
export function colorCss(valor: string): [number, number, number] {
  const n = valor.match(/[\d.]+/g)?.map(Number) ?? [];
  if (valor.startsWith("color(")) return [n[0] ?? 0, n[1] ?? 0, n[2] ?? 0];
  return [(n[0] ?? 0) / 255, (n[1] ?? 0) / 255, (n[2] ?? 0) / 255];
}

/** Lee un token de color de styles/tokens.css ya resuelto por el navegador. */
export function token(nombre: string, el: HTMLElement = document.documentElement): [number, number, number] {
  const sonda = document.createElement("span");
  sonda.style.color = `var(${nombre})`;
  sonda.style.display = "none";
  el.appendChild(sonda);
  const c = colorCss(getComputedStyle(sonda).color);
  sonda.remove();
  return c;
}
