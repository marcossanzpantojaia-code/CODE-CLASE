# Consulta de biblioteca · Vuelta al mundo en avión

## 1. Encargo

Pedido del dueño (2026-12-02): «transiciones 3D originales… también de un avión recorriendo el mundo… nivel ultraprofesional». Es la transición del acto 2 («Cruzar») de la web premium Altura (`docs/PREMIUM_PROPUESTA.md`). Como pieza suelta del catálogo sirve para cualquier web de viajes, logística o empresas con sedes.

## 2. Necesidades y fichas

- `knowledge/threejs/CAM-003-camara-virtual-cinematografica.md`: la cámara se mueve (dolly) y el objeto sigue su trayectoria; vocabulario de planos.
- `knowledge/animations/MOT-002-movimiento-de-producto-cinematografico.md`: despegue y aterrizaje con velocidad continua (C1), arco con peso y cámara frente a objeto.
- `knowledge/animations/EDIT-001-edicion-de-transiciones-de-motion-design-a-la-web.md`: regla 8, pistas desfasadas (la cámara se aleja con su propio ritmo); regla 6, secundarios que no arrancan a la vez (luces de ciudad, sombra).
- `knowledge/threejs/INST-001-instancedmesh.md`: miles de elementos en una sola llamada (aquí, `POINTS` con un atributo int16).
- `knowledge/fondos/FONDO-003-olas-de-luz-shader-webgl.md` y `knowledge/threejs/TJ-001-dispose-recursos-gpu.md`: WebGL puro, contexto perdido y liberación.
- `knowledge/frontend/ASSET-001-origen-licencias-y-mascaras-de-recursos-visuales.md`: origen de los datos geográficos (Natural Earth, dominio público).

## 3. Aplicación

| Decisión | Motivo |
|---|---|
| Costas reales de Natural Earth en lugar de un mapa dibujado | Un globo con continentes aproximados delata el efecto. Dominio público y preprocesado una vez: la demo no lee GeoJSON |
| Rejilla por filas de latitud (no aleatoria) | Da el «tejido» de puntos ordenado de un globo editorial y conserva la densidad en todas las latitudes |
| Avión vectorial con funciones de distancia | Nítido a cualquier tamaño, sin textura ni recorte. Si llega la imagen A1 del encargo, puede sustituirlo sin cambiar el motor |
| Sombra que se separa con la altura | Es lo que hace leer la altura sin cambiar de plano (MOT-002, profundidad) |
| Cámara con retraso y alejamiento desfasado | El avión «tira» de la cámara. El alejamiento llega antes de la mitad del vuelo y vuelve antes de aterrizar (EDIT-001, regla 8) |
| Estela más brillante en el último 35 % de la ruta | Dirección de lectura: la mirada sigue la punta, no la línea entera |
| Rutas que se apagan detrás del globo | Sin esto, los arcos del otro lado asomaban como anillos alrededor del limbo (corregido tras ver las capturas) |
| El viaje anterior se desvanece en el primer reposo | Cierre del bucle sin salto: la fase 0 y la 1 son idénticas |
| Rótulos de ciudad en HTML | Texto real y accesible, colocado con `transform` |

## 4. Opciones descartadas

- **three.js y su `InstancedMesh`:** no está autorizado.
- **Textura de mapa del mundo:** pesa más y pierde nitidez al acercarse.
- **Líneas de WebGL (`LINES`):** tienen 1 px de ancho fijo en casi todas las GPU.
- **Una pasada de *bloom*:** el halo de atmósfera va en CSS y el borde de Fresnel en el shader del océano.
- **Avión en una foto plana sobre el globo:** no gira con el rumbo ni proyecta sombra coherente.

## 5. Verificaciones

Validador general y comprobaciones propias en `validar.mjs`:
- bucle exacto;
- altura, pico y llegada de cada tramo;
- cámara desfasada;
- rótulo solo en tierra;
- seis llamadas por fotograma y ninguna textura;
- cambio de ruta que reconstruye un solo búfer;
- titular literal;
- pérdida de contexto;
- liberación al salir.

## 6. Propuestas para la biblioteca

Ninguna ficha nueva. Datos: `preview/tierra.js` (Natural Earth, dominio público) con su origen en `preview/recursos/RECURSOS.md`.
