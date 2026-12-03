/**
 * Sonido de la portada, sintetizado con WebAudio (0 KB de archivos; CASE-005 usa 19 OGG).
 * Apagado por defecto. Al activarlo: un lecho de ambiente muy bajo (dos osciladores desafinados con un
 * filtro que respira) y toques cortos al pasar por enlaces y al pulsar. Si el navegador no tiene
 * WebAudio, no hace nada.
 */
export function crearSonido() {
  const AC: typeof AudioContext | undefined =
    typeof window !== "undefined"
      ? (window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
      : undefined;
  let ctx: AudioContext | null = null;
  let maestro: GainNode | null = null;
  let lecho: { osc: OscillatorNode[]; lfo: OscillatorNode; gain: GainNode } | null = null;
  let activo = false;
  let ultimoToque = 0;

  function asegurar() {
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      maestro = ctx.createGain();
      maestro.gain.value = 0;
      maestro.connect(ctx.destination);
    }
    return ctx;
  }

  function crearLecho(c: AudioContext) {
    const gain = c.createGain();
    gain.gain.value = 0.05;
    const filtro = c.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 520;
    filtro.Q.value = 0.7;
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain).connect(filtro.frequency);
    const osc = [110, 164.81, 220.5].map((f, i) => {
      const o = c.createOscillator();
      o.type = i === 1 ? "triangle" : "sine";
      o.frequency.value = f;
      o.detune.value = (i - 1) * 6;
      o.connect(filtro);
      o.start();
      return o;
    });
    filtro.connect(gain).connect(maestro!);
    lfo.start();
    return { osc, lfo, gain };
  }

  return {
    activar(on: boolean) {
      activo = on;
      const c = asegurar();
      if (!c || !maestro) return;
      if (on) {
        void c.resume();
        if (!lecho) lecho = crearLecho(c);
      }
      const t = c.currentTime;
      maestro.gain.cancelScheduledValues(t);
      maestro.gain.setTargetAtTime(on ? 0.9 : 0, t, on ? 0.6 : 0.15);
    },
    toque(tipo: "hover" | "clic") {
      if (!activo || !ctx || !maestro) return;
      const ahora = ctx.currentTime;
      if (tipo === "hover" && ahora - ultimoToque < 0.06) return;
      ultimoToque = ahora;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      const f = tipo === "clic" ? 880 : 1320 + Math.random() * 160;
      o.frequency.setValueAtTime(f, ahora);
      o.frequency.exponentialRampToValueAtTime(f * (tipo === "clic" ? 0.5 : 0.92), ahora + 0.12);
      g.gain.setValueAtTime(0.0001, ahora);
      g.gain.exponentialRampToValueAtTime(tipo === "clic" ? 0.08 : 0.025, ahora + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, ahora + (tipo === "clic" ? 0.22 : 0.12));
      o.connect(g).connect(maestro);
      o.start(ahora);
      o.stop(ahora + 0.25);
    },
  };
}
