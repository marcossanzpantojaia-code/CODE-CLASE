# REF-BALANCE-001 — Balance Studio: escena 3D y narrativa cinematográfica

Fecha: 2026-12-03 | Estado: INVESTIGACIÓN DOCUMENTAL — NO VALIDADO EN RUNTIME
Referencia: https://thebalancestudio.es/
Destino sugerido (no instalado): knowledge/references/REF-BALANCE-001.md, sujeto a las convenciones del repositorio.

## 1. Evidencia y límites

- El estudio identifica Three.js y una escena 3D propia con Tierra, costas modeladas, órbita, astronauta, texto geométrico y sombras reales [1].
- Stack general declarado: Next.js, React, Three.js y Blender [2]. No confirma que todas esas herramientas se empleen en la portada.
- Estrategia declarada: generar geometría cuando sea viable, reducir texturas, cargar la escena después del contenido y detener el renderizado fuera de vista [1,3,4]. No se ha inspeccionado su código para confirmar cada implementación.
- Datos publicados por el estudio: JS 630 KB sin comprimir / 186 KB comprimidos en seis archivos; HTML 33 KB / 6,9 KB comprimidos; fuentes locales 252 KB. Referencia Three.js: 87 KB comprimidos. No son mediciones propias ni un presupuesto total de transferencia [1].
- Vértice: tres escenas WebGL personalizadas; Democratik: cuatro modelos propios y uso selectivo del 3D [5,6].
- NO verificado: versión efectiva de Three.js, uso de GSAP/Lenis/R3F, WebGL1/2, canvas persistente, cámara, scroll, fondo, shaders propios, formato de assets, transiciones de rutas, FPS, métricas reales, aspecto y comportamiento exactos en navegador.
- Corrección crítica: un canvas por sí solo no es candidato estándar de LCP. Medir también el primer frame 3D significativo; comprobar candidatos de LCP de forma independiente [7].

## 2. Patrones propuestos, no atribuidos a la referencia

| ID provisional | Patrón | Implementación sugerida |
|---|---|---|
| BAL-P01 | Escena persistente por recorrido | Canvas sticky/fixed, una escena, HTML semántico superpuesto; sin reconstruir el renderer al cambiar de capítulo |
| BAL-P02 | Cámara narrativa | Progreso normalizado 0..1; keyframes de posición, target, FOV; interpolación de orientaciones con quaternion cuando sea necesario |
| BAL-P03 | Geometría procedural | BufferGeometry, curvas, instancias, semillas deterministas; usar GLB solo donde aporte detalle real |
| BAL-P04 | Atmósfera continua | Uniforms para color, niebla, luz, ruido discreto y mezcla de estados; CSS para efectos que no necesitan GPU 3D |
| BAL-P05 | Reconfiguración de objetos | Morph targets con correspondencia de vértices o instancias con transforms interpolados; evitar saltos y destrucción de escena |
| BAL-P06 | Tipografía volumétrica | TextGeometry/ExtrudeGeometry para elementos artísticos; duplicado HTML accesible cuando sea informativo |
| BAL-P07 | Transición de capítulos | Continuidad por composición, cámara y objeto; máscaras HTML y cambios de fondo coordinados por la misma timeline |
| BAL-P08 | Presupuesto adaptativo | DPR limitado, sombras calibradas, pausa en pestañas ocultas y fuera de vista, fallback estático y reduced-motion |

## 3. Arquitectura de implementación propuesta

Entrada de scroll nativo -> progreso normalizado -> director de estados/timeline -> pose de cámara, geometría, materiales, luz, atmósfera y UI -> renderer.

Usar GSAP ScrollTrigger si la timeline requiere scrubbing o pinning; Lenis es opcional, no requisito. Evitar doble suavizado y múltiples loops RAF para render. Three.js directo como baseline; React/R3F solo si se justifica por la aplicación. Mantener el DOM accesible independiente del canvas. El renderer se activa tras el contenido inicial y se pausa cuando no hay visibilidad. Destruir listeners, animaciones, geometrías, materiales y texturas al desmontar. Precalentar shaders con compileAsync cuando esté disponible y resulte útil.

## 4. Concepto propio recomendado — EQUILIBRIUM / Matter in Motion

Escultura abstracta modular de travertino, vidrio esmerilado y latón, sin replicar planeta, astronauta, textos ni identidad de Balance Studio. Una forma representa el paso de una idea a una experiencia digital.

| Progreso orientativo | Escena |
|---|---|
| 0–15% | Objeto suspendido, fondo marfil cálido, titular editorial HTML |
| 15–35% | Cámara se aproxima, las piezas se separan manteniendo composición |
| 35–55% | Piezas se reorganizan en una retícula escultórica, iluminación más marcada |
| 55–75% | Retícula revela proyectos mediante máscaras y tarjetas HTML |
| 75–90% | Reensamblaje con transición a carbón y reflejos metálicos |
| 90–100% | Composición final estable y CTA accesible |

Alternativas: arquitectura (maqueta procedural que se transforma en edificio); producto (despiece y ensamblaje); portfolio (bloques visuales convertidos en proyectos). Usar recursos originales o con licencia.

## 5. Criterios de aceptación para prototipo (objetivos, no resultados)

- Scroll reversible, sin cortes visibles ni bloqueos; no secuestrar la navegación.
- Un renderer activo por escena; pausar fuera de vista o en pestaña oculta; no fuga de memoria tras navegación repetida.
- Contenido y CTA utilizables sin WebGL y con prefers-reduced-motion; fallback estático para GPU/dispositivo insuficiente.
- Medir frames y primer frame útil 3D, tiempos de carga y transferencia en frío, draw calls, DPR, uso de GPU, interacciones y rendimiento en móvil real.
- Objetivo orientativo: 60 FPS en escritorio de referencia, 30 FPS estables como mínimo en móvil objetivo; p75 LCP <=2,5 s, INP <=200 ms, CLS <=0,1 si hay datos reales.
- Presupuesto inicial propuesto para demo procedural: <=250 KB JS comprimido (sin contar fuentes ni assets), revisar con build real; no prometer equivalencia visual ni rendimiento sin pruebas.

## 6. Auditoría runtime pendiente

En Chrome DevTools: Network (Disable cache, recarga, exportar HAR sin información sensible), Elements (canvas y capas), Sources (buscar firmas de Three.js/GSAP/Lenis/GLSL y assets), Performance (grabar inicio y scroll, frames, tareas largas), captura de recorrido de escritorio y móvil. Verificar si hay un canvas persistente, si el scroll mueve cámara o geometría, y cómo se coordinan fondo y HTML. No inferir una librería únicamente por un efecto visual. No marcar ficha VALIDADA hasta comprobar implementación propia.

## 7. Fuentes

[1] https://thebalancestudio.es/en/blog/does-3d-slow-your-website-down/
[2] https://thebalancestudio.es/servicios/
[3] https://thebalancestudio.es/blog/que-aporta-el-3d-a-una-web/
[4] https://thebalancestudio.es/en/blog/why-your-website-is-slow/
[5] https://thebalancestudio.es/casos/vertice/
[6] https://thebalancestudio.es/casos/democratik/
[7] https://web.dev/articles/lcp
Documentación de implementación: https://gsap.com/docs/v3/Plugins/ScrollTrigger/ ; https://threejs.org/docs/pages/WebGLRenderer
