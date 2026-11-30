"use client";

import { useEffect, useState } from "react";
import { WandSparkles } from "lucide-react";
import type { GalleryItem } from "@/components/catalog/types";
import { Button } from "@/components/ui/button";
import { ArchitectMark } from "@/components/site/architect-mark";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { fieldBase, focusRing } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { readAdaptation, type Adaptation } from "@/lib/creative-project";
import type { AssistantProposal } from "@/lib/creative-assistant";

export function CreativeAssistant({
  items,
  adaptation,
  onApply,
  onClear,
  active = true,
}: {
  items: GalleryItem[];
  adaptation: Adaptation;
  onApply: (proposal: AssistantProposal) => void;
  onClear: () => void;
  active?: boolean;
}) {
  const [request, setRequest] = useState("");
  const [connected, setConnected] = useState(false);
  const [mode, setMode] = useState("ia");
  const [state, setState] = useState<"idle" | "loading" | "review" | "error">("idle");
  const [proposal, setProposal] = useState<AssistantProposal>();
  const [message, setMessage] = useState("");
  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/asistente", { signal: abort.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setConnected(data.connected === true))
      .catch(() => {});
    return () => abort.abort();
  }, []);
  async function prepare() {
    if (!request.trim()) return;
    setState("loading");
    setMessage("");
    try {
      const response = await fetch("/api/asistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request, previous: adaptation, mode: connected ? mode : "guia" }),
        signal: AbortSignal.timeout(30000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo preparar la idea.");
      if (!data.adaptation || !items.some((i) => i.slug === data.adaptation.sourceSlug))
        throw new Error("No se encontró esa pieza en esta biblioteca.");
      setProposal({ ...data, adaptation: readAdaptation(data.adaptation) });
      setState("review");
      setMessage(data.message);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "No se pudo preparar la idea. Inténtalo de nuevo.");
    }
  }
  const update = (patch: Partial<Adaptation>) => {
    if (proposal)
      setProposal({ ...proposal, adaptation: readAdaptation({ ...proposal.adaptation, ...patch }) });
  };
  if (!active) return null;
  return (
    <section
      id="asistente"
      aria-labelledby="titulo-asistente"
      className="flex scroll-mt-(--builder-sticky-offset) flex-col gap-6 rounded-panel border border-border bg-surface p-4 md:p-6"
      aria-busy={state === "loading"}
    >
      <header className="flex flex-col gap-2">
        <span className="text-12 font-medium text-accent">DE TU IDEA A UNA COMPOSICIÓN</span>
        <h2 id="titulo-asistente" className="flex items-center gap-3 text-28">
          <ArchitectMark className="size-16 shrink-0" />
          <span className="flex flex-col gap-1">
            <span className="text-12 font-medium tracking-normal text-accent">
              KINETIC · LA ÚLTIMA CAPA DE TU IDEA
            </span>
            Arquitecto final
          </span>
        </h2>
        <p className="text-14 text-text-muted">
          Dinos qué quieres crear y qué movimiento te gusta. Revisa la propuesta, adáptala y llévala a la
          Pizarra.
        </p>
      </header>
      <label className="flex flex-col gap-2 text-14 font-medium">
        Tu idea y los cambios que quieres
        <textarea
          value={request}
          maxLength={2000}
          rows={4}
          onChange={(e) => setRequest(e.target.value)}
          placeholder="Me gusta el anillo escultórico 3D, pero quiero el mismo giro con unas zapatillas blancas de piel. Quiero el texto a la izquierda y el producto a la derecha."
          className={cn(fieldBase, focusRing, "min-h-24 w-full resize-y py-3 font-normal")}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="fantasma"
          onClick={() =>
            setRequest(
              "Me gusta el anillo escultórico 3D pero quiero el mismo movimiento con las zapatillas blancas de piel. Portada de producto con texto a la izquierda.",
            )
          }
        >
          Probar ejemplo de producto
        </Button>
        <Button
          variant="fantasma"
          onClick={() =>
            setRequest(
              "Quiero una web editorial centrada para mi proyecto, conservando el movimiento elegido.",
            )
          }
        >
          Probar estructura editorial
        </Button>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-12 text-text-muted">
            {connected
              ? "IA conectada · La petición y la selección se envían al proveedor configurado al preparar la propuesta."
              : "Guía local disponible · La IA todavía no está conectada. Puedes adaptar y revisar las piezas sin servicio externo."}
          </p>
          {connected ? (
            <Select
              label="Preparar con"
              value={mode}
              onValueChange={setMode}
              options={[
                { value: "ia", label: "IA conectada" },
                { value: "guia", label: "Guía local" },
              ]}
            />
          ) : null}
        </div>
        <Button icon={WandSparkles} disabled={!request.trim() || state === "loading"} onClick={prepare}>
          {state === "loading" ? "Preparando propuesta…" : "Preparar propuesta"}
        </Button>
      </div>
      <p role="status" className={cn("text-14", state === "error" ? "text-danger" : "text-text-muted")}>
        {message}
      </p>
      {proposal ? (
        <div className="flex flex-col gap-4 rounded-card border border-border bg-surface-2 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-20">Revisa tu propuesta</h3>
            <span className="text-12 text-text-muted">
              {proposal.mode === "ia" ? "Preparada con IA" : "Preparada con guía local"}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Movimiento de referencia"
              value={proposal.adaptation.sourceSlug}
              onValueChange={(sourceSlug) => update({ sourceSlug })}
              options={items
                .filter((i) => i.category !== "tipografia")
                .map((i) => ({ value: i.slug, label: i.title }))}
            />
            <Input
              label="Objeto o contenido que quieres"
              value={proposal.adaptation.subject}
              maxLength={160}
              onChange={(e) => update({ subject: e.target.value })}
            />
            <Select
              label="Estructura propuesta"
              value={proposal.layout}
              onValueChange={(layout) =>
                setProposal({ ...proposal, layout: layout as AssistantProposal["layout"] })
              }
              options={[
                { value: "conservar", label: "Conservar mi estructura" },
                { value: "producto", label: "Texto y producto a los lados" },
                { value: "centrado", label: "Composición centrada" },
                { value: "editorial", label: "Portada editorial" },
              ]}
            />
            <Input
              label="Ruta o referencia del recurso (opcional)"
              value={proposal.adaptation.resource}
              maxLength={500}
              onChange={(e) => update({ resource: e.target.value })}
              placeholder="Modelo GLB propio, imágenes del producto…"
            />
            <Select
              label="Ritmo del movimiento"
              value={proposal.speed || "conservar"}
              onValueChange={(speed) =>
                setProposal({ ...proposal, speed: speed as AssistantProposal["speed"] })
              }
              options={[
                { value: "conservar", label: "Conservar el ritmo" },
                { value: "lento", label: "Más lento" },
                { value: "rapido", label: "Más rápido" },
              ]}
            />
          </div>
          <label className="flex flex-col gap-2 text-14">
            Cambios y condiciones
            <textarea
              rows={4}
              value={proposal.adaptation.instructions}
              maxLength={1600}
              onChange={(e) => update({ instructions: e.target.value })}
              className={cn(fieldBase, focusRing, "w-full resize-y py-3")}
            />
          </label>
          <p className="text-12 text-text-muted">
            Se conserva el movimiento y se sustituye el recurso en el prompt. La vista muestra la referencia
            hasta implementar el recurso real; una imagen no permite ver todas las caras de un objeto 3D.
          </p>
          <Button
            disabled={!proposal.adaptation.subject.trim() || !proposal.adaptation.sourceSlug}
            onClick={() => {
              onApply(proposal);
              setMessage(
                "Idea aplicada al prompt y la composición. Puedes seguir cambiándola en la Pizarra.",
              );
            }}
          >
            Aplicar idea y estructura
          </Button>
        </div>
      ) : null}
      {adaptation.subject ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-14">
            Adaptación actual: <strong>{adaptation.subject}</strong>
          </p>
          <Button variant="fantasma" onClick={onClear}>
            Retirar adaptación
          </Button>
        </div>
      ) : null}
    </section>
  );
}
