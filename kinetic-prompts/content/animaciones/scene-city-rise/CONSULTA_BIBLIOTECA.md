# Consulta de biblioteca · La ciudad se levanta

## 1. Encargo

Pedido del dueño (2026-12-02): «transiciones 3D originales… de edificios… nivel ultraprofesional». Es la transición del acto 1 («Trazar») de la web premium Basalto (`docs/PREMIUM_PROPUESTA.md`). Como pieza suelta sirve para estudios de arquitectura, promotoras, urbanismo o constructoras.

## 2. Necesidades y fichas

- `knowledge/threejs/CAM-003-camara-virtual-cinematografica.md`: grúa de cámara (de la planta a la vista aérea), vocabulario de planos.
- `knowledge/animations/MOT-002-movimiento-de-producto-cinematografico.md`: curvas C1, peso y cámara frente a objeto.
- `knowledge/animations/EDIT-001-edicion-de-transiciones-de-motion-design-a-la-web.md`: pistas desfasadas (la cámara empieza después de la ola y vuelve antes) y secundarios escalonados (la ola).
- `knowledge/transitions/TRN-001-matriz-transformaciones-de-producto.md`: lote 32, progreso local desfasado por posición (Artiukh), aplicado a la distancia al solar.
- `knowledge/threejs/INST-001-instancedmesh.md`: cientos de objetos en una llamada. Aquí, un búfer horneado con los datos de cada edificio, que no depende de `ANGLE_instanced_arrays`.
- `knowledge/threejs/LIGHT-001-sombras-e-iluminacion-threejs.md`: coste de las sombras en tiempo real. Aquí las sombras son geometría proyectada y la plantilla evita el doble oscurecido; no hay mapa de sombras.
- `knowledge/threejs/TJ-001-dispose-recursos-gpu.md`: liberación de búferes y programas.

## 3. Aplicación

| Decisión | Motivo |
|---|---|
| La planta es la misma maqueta con altura cero | El paso de dibujo a volumen no tiene corte: es el mismo objeto («de la planta al volumen») |
| Ola desde el solar del proyecto | El proyecto es el protagonista. Sube primero, se retira el último y la ciudad responde a él |
| Estilo maqueta blanca con aristas dibujadas | Lenguaje de presentación de arquitectura; además, sin texturas ni recursos externos |
| Sombras proyectadas con plantilla | Leen la altura y la hora del día sin un mapa de sombras; donde se cruzan no se oscurece el doble |
| Cámara grúa desfasada | Empieza a inclinarse cuando ya ha empezado la ola y vuelve antes de que termine de retirarse: la cámara nunca va «pegada» al objeto |
| Más margen a la izquierda y mezcla de escalas | Tras ver las capturas: la ciudad tocaba la columna del texto y las alturas eran uniformes |

## 4. Opciones descartadas

- **Mapa de sombras (*shadow map*):** necesita un *render target* de profundidad y una pasada más, para unas sombras que en una maqueta deben ser nítidas y simples.
- **Instancias con extensión:** el búfer horneado funciona en cualquier WebGL 1 y la ciudad cabe de sobra.
- **Modelos 3D de edificios reales:** pesan, tienen licencia y no aportan a la idea de «trazar».

## 5. Verificaciones

Validador general y comprobaciones propias en `validar.mjs`:
- bucle exacto;
- orden de la ola (el proyecto primero al subir y el último al bajar);
- la planta y la maqueta como el mismo modelo;
- cámara desfasada;
- tres llamadas y ninguna textura;
- reconstrucción de tres búferes;
- titular literal y número impar de manzanas;
- pérdida de contexto;
- liberación al salir.

## 6. Propuestas para la biblioteca

Ninguna ficha nueva. Sin recursos externos: la ciudad es procedural con semilla fija.
