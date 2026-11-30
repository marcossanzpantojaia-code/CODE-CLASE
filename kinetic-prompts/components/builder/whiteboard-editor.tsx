"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  LayoutDashboard,
  Plus,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
} from "lucide-react";
import type { GalleryItem } from "@/components/catalog/types";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Icon } from "@/components/ui/icon";
import {
  BOARD_LABELS,
  BOARD_LIMIT,
  createBoard,
  readBoard,
  type Adaptation,
  type BoardDesign,
  type BoardKind,
  type BoardNode,
} from "@/lib/creative-project";
import type { ParamValue } from "@/lib/prompt-render";
import { BoardCanvas, changedNode, firstMotion } from "./board-canvas";

export function WhiteboardEditor({
  design,
  onChange,
  items,
  values,
  adaptation,
  title,
  active = true,
}: {
  design: BoardDesign;
  onChange: (next: BoardDesign) => void;
  items: GalleryItem[];
  values: Record<string, Record<string, ParamValue>>;
  adaptation: Adaptation;
  title: string;
  active?: boolean;
}) {
  const [selected, setSelected] = useState("titulo");
  const [past, setPast] = useState<BoardDesign[]>([]),
    [future, setFuture] = useState<BoardDesign[]>([]);
  const [message, setMessage] = useState("");
  const [grid, setGrid] = useState(true),
    [snap, setSnap] = useState(false),
    [live, setLive] = useState(false),
    [zoom, setZoom] = useState(100);
  const [movingId, setMovingId] = useState<string>();
  const frame = useRef(0);
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [active],
  );
  const drag = useRef<{
    id: string;
    before: BoardDesign;
    last: BoardDesign;
    node: BoardNode;
    x: number;
    y: number;
    width: number;
    height: number;
    resize: boolean;
    target: HTMLElement;
    pointerId: number;
  } | null>(null);
  const node = design.nodes.find((n) => n.id === selected) ?? design.nodes[0];
  const effects = items.filter((i) => !["tipografia", "transiciones"].includes(i.category));
  function commit(next: BoardDesign, before = design) {
    if (JSON.stringify(next) === JSON.stringify(before)) return;
    setPast((history) => [...history.slice(-29), before]);
    setFuture([]);
    onChange(readBoard(next));
  }
  const patch = (update: Partial<BoardNode>) => {
    if (node) commit(changedNode(design, node.id, update));
  };
  function start(id: string, event: PointerEvent<HTMLElement>, resize: boolean) {
    if (event.button !== 0) return;
    const current = design.nodes.find((n) => n.id === id);
    if (!current) return;
    const stage = event.currentTarget.closest("[data-pizarra-lienzo]")?.getBoundingClientRect();
    if (!stage) return;
    event.preventDefault();
    setSelected(id);
    setMovingId(id);
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id,
      before: design,
      last: design,
      node: current,
      x: event.clientX,
      y: event.clientY,
      width: stage.width,
      height: stage.height,
      resize,
      target: event.currentTarget,
      pointerId: event.pointerId,
    };
  }
  function move(event: PointerEvent<HTMLElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = ((event.clientX - d.x) / d.width) * 100,
      dy = ((event.clientY - d.y) / d.height) * 100;
    const round = (n: number) => (snap ? Math.round(n / 2) * 2 : Math.round(n * 10) / 10);
    const update = d.resize
      ? {
          width: round(Math.max(8, Math.min(100 - d.node.x, d.node.width + dx))),
          height: round(Math.max(4, Math.min(100 - d.node.y, d.node.height + dy))),
        }
      : { x: round(d.node.x + dx), y: round(d.node.y + dy) };
    d.last = readBoard(changedNode(d.before, d.id, update));
    if (!frame.current)
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        if (drag.current) onChange(drag.current.last);
      });
  }
  function finish(cancel = false) {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    setMovingId(undefined);
    if (cancel) onChange(d.before);
    else commit(d.last, d.before);
    if (d.target.hasPointerCapture(d.pointerId)) d.target.releasePointerCapture(d.pointerId);
  }
  function key(id: string, event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      finish(true);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelected(id);
      return;
    }
    const direction: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    if (!direction[event.key]) return;
    event.preventDefault();
    setSelected(id);
    const current = design.nodes.find((n) => n.id === id);
    if (!current) return;
    const [x, y] = direction[event.key],
      amount = event.shiftKey ? 5 : 1;
    commit(changedNode(design, id, { x: current.x + x * amount, y: current.y + y * amount }));
  }
  function add(kind: BoardKind) {
    if (design.nodes.length >= BOARD_LIMIT) return;
    const id = `n-${crypto.randomUUID()}`;
    const next: BoardNode = {
      ...createBoard().nodes[kind === "animation" ? 3 : kind === "button" ? 2 : kind === "text" ? 1 : 0],
      id,
      kind,
      x: 12,
      y: 12,
      text: kind === "text" ? "Escribe tu texto" : kind === "button" ? "Descubrir" : "",
      slug: kind === "animation" ? firstMotion(effects) : "",
    };
    commit({ ...design, enabled: true, nodes: [...design.nodes, next] });
    setSelected(id);
  }
  function undo() {
    const previous = past.at(-1);
    if (!previous) return;
    setPast(past.slice(0, -1));
    setFuture([design, ...future]);
    onChange(previous);
  }
  function redo() {
    const next = future[0];
    if (!next) return;
    setFuture(future.slice(1));
    setPast([...past, design]);
    onChange(next);
  }
  function reorder(direction: number) {
    if (!node) return;
    const nodes = [...design.nodes],
      index = nodes.findIndex((n) => n.id === node.id),
      target = index + direction;
    if (target < 0 || target >= nodes.length) return;
    [nodes[index], nodes[target]] = [nodes[target], nodes[index]];
    commit({ ...design, nodes });
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(design, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "mi-pizarra-kinetic.json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Diseño exportado. Puedes volver a importarlo aquí.");
  }
  if (!active) return null;
  return (
    <section
      id="pizarra"
      aria-labelledby="titulo-pizarra"
      className="flex scroll-mt-(--builder-sticky-offset) flex-col gap-6 rounded-panel border border-border bg-surface p-4 md:p-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-12 font-medium text-accent">DISEÑA LA ESTRUCTURA</span>
          <h2 id="titulo-pizarra" className="flex items-center gap-3 text-28">
            <Icon icon={LayoutDashboard} />
            Pizarra
          </h2>
          <p className="text-14 text-text-muted">
            Mueve textos, botones y animaciones. El prompt y la vista previa siguen tu composición.
          </p>
        </div>
        <Button
          variant={design.enabled ? "primario" : "secundario"}
          aria-pressed={design.enabled}
          onClick={() => {
            if (!design.enabled && design.nodes.length === 4 && !past.length) {
              const next = createBoard(title || undefined, firstMotion(effects));
              onChange({ ...next, enabled: true });
            } else onChange({ ...design, enabled: !design.enabled });
          }}
        >
          {design.enabled ? "Pizarra aplicada a mi web" : "Usar Pizarra en mi web"}
        </Button>
      </header>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secundario"
          icon={Plus}
          disabled={design.nodes.length >= BOARD_LIMIT}
          onClick={() => add("text")}
        >
          Texto
        </Button>
        <Button
          variant="secundario"
          icon={Plus}
          disabled={design.nodes.length >= BOARD_LIMIT}
          onClick={() => add("button")}
        >
          Botón
        </Button>
        <Button
          variant="secundario"
          icon={Plus}
          disabled={design.nodes.length >= BOARD_LIMIT || !effects.length}
          onClick={() => add("animation")}
        >
          Animación
        </Button>
        <Button variant="fantasma" icon={Undo2} disabled={!past.length} onClick={undo}>
          Deshacer
        </Button>
        <Button variant="fantasma" icon={Redo2} disabled={!future.length} onClick={redo}>
          Rehacer
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant={grid ? "secundario" : "fantasma"} aria-pressed={grid} onClick={() => setGrid(!grid)}>
          Rejilla
        </Button>
        <Button variant={snap ? "secundario" : "fantasma"} aria-pressed={snap} onClick={() => setSnap(!snap)}>
          Ajustar a rejilla
        </Button>
        <Button variant={live ? "primario" : "secundario"} aria-pressed={live} onClick={() => setLive(!live)}>
          {live ? "Movimiento en vivo" : "Vista ligera"}
        </Button>
        <Select
          label="Zoom del lienzo"
          value={String(zoom)}
          onValueChange={(value) => setZoom(Number(value))}
          options={[
            { value: "75", label: "75 %" },
            { value: "100", label: "Encajar" },
            { value: "125", label: "125 %" },
            { value: "150", label: "150 %" },
          ]}
        />
      </div>
      <div className="overflow-auto rounded-card border border-border">
        <div style={{ width: `${zoom}%` }}>
          <BoardCanvas
            design={design}
            items={items}
            values={values}
            adaptation={adaptation}
            editable
            selected={node?.id}
            onSelect={setSelected}
            onStart={start}
            onMove={move}
            onEnd={() => finish()}
            onCancel={() => finish(true)}
            onKey={key}
            grid={grid}
            playing={live}
            activeAnimation={
              node?.kind === "animation" ? node.id : design.nodes.find((n) => n.kind === "animation")?.id
            }
            movingId={movingId}
          />
        </div>
      </div>
      <p className="text-12 text-text-muted">
        Arrastra un elemento o selecciónalo y usa las flechas; Mayús mueve más. La esquina cambia su tamaño.
        También puedes usar los controles numéricos. Durante la edición se carga una sola vista de animación.
        En móvil, la web ordena los bloques de arriba abajo.
      </p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ColorPicker
          label="Fondo de la Pizarra"
          value={design.background}
          onValueChange={(background) => commit({ ...design, background, enabled: true })}
        />
        <Select
          label="Elemento seleccionado"
          value={node?.id ?? "ninguno"}
          onValueChange={setSelected}
          options={
            design.nodes.length
              ? design.nodes.map((n, i) => ({
                  value: n.id,
                  label: `${i + 1}. ${BOARD_LABELS[n.kind]} · ${n.text.slice(0, 30) || items.find((i) => i.slug === n.slug)?.title || "Sin pieza"}`,
                }))
              : [{ value: "ninguno", label: "Añade un elemento" }]
          }
        />
      </div>
      {node ? (
        <div className="flex flex-col gap-4 rounded-card border border-border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-16 font-medium">Editar {BOARD_LABELS[node.kind].toLowerCase()}</h3>
            <div className="flex gap-2">
              <Button
                variant="fantasma"
                icon={Copy}
                disabled={design.nodes.length >= BOARD_LIMIT}
                onClick={() => {
                  const id = `n-${crypto.randomUUID()}`;
                  commit({
                    ...design,
                    nodes: [
                      ...design.nodes,
                      {
                        ...node,
                        id,
                        x: Math.min(100 - node.width, node.x + 3),
                        y: Math.min(100 - node.height, node.y + 3),
                      },
                    ],
                  });
                  setSelected(id);
                }}
              >
                Duplicar
              </Button>
              <Button
                variant="fantasma"
                icon={ArrowUp}
                disabled={design.nodes[0].id === node.id}
                onClick={() => reorder(-1)}
                aria-label="Antes en capas y lectura"
              />
              <Button
                variant="fantasma"
                icon={ArrowDown}
                disabled={design.nodes.at(-1)?.id === node.id}
                onClick={() => reorder(1)}
                aria-label="Después en capas y lectura"
              />
              <Button
                variant="fantasma"
                icon={Trash2}
                onClick={() => commit({ ...design, nodes: design.nodes.filter((n) => n.id !== node.id) })}
              >
                Eliminar
              </Button>
            </div>
          </div>
          {node.kind === "animation" ? (
            <Select
              label="Animación del elemento"
              value={node.slug || "ninguna"}
              onValueChange={(slug) => patch({ slug: slug === "ninguna" ? "" : slug })}
              options={[
                { value: "ninguna", label: "Sin animación" },
                ...effects.map((i) => ({ value: i.slug, label: i.title })),
              ]}
            />
          ) : (
            <Input
              label={node.kind === "button" ? "Texto del botón" : "Texto del elemento"}
              value={node.text}
              maxLength={node.kind === "button" ? 64 : 180}
              onChange={(event) => patch({ text: event.target.value })}
            />
          )}
          {node.kind === "button" ? (
            <Input
              label="Destino del botón (ruta, #sección o https://…)"
              value={node.href}
              placeholder="/coleccion"
              onChange={(event) => {
                const raw = event.target.value;
                patch({ href: raw });
              }}
            />
          ) : null}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Slider
              label="Posición horizontal"
              value={node.x}
              min={0}
              max={100 - node.width}
              step={0.5}
              unit="%"
              onValueChange={(x) => patch({ x })}
            />
            <Slider
              label="Posición vertical"
              value={node.y}
              min={0}
              max={100 - node.height}
              step={0.5}
              unit="%"
              onValueChange={(y) => patch({ y })}
            />
            <Slider
              label="Ancho del elemento"
              value={node.width}
              min={8}
              max={100 - node.x}
              step={0.5}
              unit="%"
              onValueChange={(width) => patch({ width })}
            />
            <Slider
              label="Alto del elemento"
              value={node.height}
              min={4}
              max={100 - node.y}
              step={0.5}
              unit="%"
              onValueChange={(height) => patch({ height })}
            />
            {node.kind !== "animation" ? (
              <>
                <Select
                  label="Alineación del elemento"
                  value={node.align}
                  onValueChange={(align) => patch({ align: align as BoardNode["align"] })}
                  options={[
                    { value: "left", label: "Izquierda" },
                    { value: "center", label: "Centro" },
                    { value: "right", label: "Derecha" },
                  ]}
                />
                <Slider
                  label="Tamaño de letra"
                  value={node.font}
                  min={12}
                  max={144}
                  step={1}
                  unit="px de referencia"
                  onValueChange={(font) => patch({ font })}
                />
                <ColorPicker
                  label="Color del elemento"
                  value={node.color}
                  onValueChange={(color) => patch({ color })}
                />
              </>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secundario" icon={Download} onClick={download}>
          Exportar diseño
        </Button>
        <label className="flex flex-col gap-1 text-12 text-text-muted">
          Importar diseño
          <input
            type="file"
            accept="application/json,.json"
            className="max-w-full rounded-control border border-border p-2 text-12 text-text"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              try {
                if (file.size > 64000) throw new Error();
                const raw = JSON.parse(await file.text());
                if (!Array.isArray(raw.nodes) || !raw.nodes.length) throw new Error();
                commit({ ...readBoard(raw), enabled: true });
                setMessage("Diseño importado. Revisa las animaciones elegidas.");
              } catch {
                setMessage("No se pudo importar: usa un diseño JSON de Pizarra de hasta 64 KB.");
              }
              event.target.value = "";
            }}
          />
        </label>
        <Button
          variant="fantasma"
          icon={RotateCcw}
          onClick={() => commit({ ...createBoard(title || undefined, firstMotion(effects)), enabled: true })}
        >
          Composición inicial
        </Button>
      </div>
      <p role="status" className="text-12 text-text-muted">
        {message ||
          `${design.nodes.length} de ${BOARD_LIMIT} elementos · ${design.enabled ? "incluidos en el prompt y la vista previa" : "activa la Pizarra para aplicarla"}`}
      </p>
    </section>
  );
}
