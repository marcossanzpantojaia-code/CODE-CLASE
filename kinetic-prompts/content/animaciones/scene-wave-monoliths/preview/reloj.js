// Control propio, incrustado por copia en cada demo autocontenida. Sin dependencias.
window.crearReloj = function ({ pintar, duracion, visual, disponible = () => true, liberar = () => {} }) {
  const auto = new URLSearchParams(location.search).get('loop') !== '0';
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const elemento = document.getElementById('reloj');
  const reproducir = document.getElementById('reproducir');
  const pausa = document.getElementById('pausa');
  const abortar = new AbortController();
  let animacion = null, fundido = null, raf = 0, visible = true, pausaUsuario = false;
  function dibujar() {
    // La pausa externa de WAAPI permite congelar la fase; la pausa de usuario sí detiene el RAF.
    if (!animacion || !visible || document.hidden || pausaUsuario) return;
    const progreso = Number(getComputedStyle(elemento).opacity);
    pintar(progreso >= 1 ? 0 : progreso);
    raf = requestAnimationFrame(dibujar);
  }
  function detener() {
    cancelAnimationFrame(raf); raf = 0;
    animacion?.cancel(); animacion = null;
    fundido?.cancel(); fundido = null;
    pausaUsuario = false; pausa.disabled = true; pausa.textContent = 'Pausar';
  }
  function iniciar(real = false) {
    detener(); pintar(0);
    if (!disponible()) { reproducir.disabled = true; return; }
    if (reducido.matches) {
      if (real) fundido = visual.animate([{ opacity: 1 }, { opacity: .2 }, { opacity: 1 }], { duration: 320 });
      return;
    }
    animacion = elemento.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duracion() * 1000, iterations: auto && !real ? Infinity : 1, easing: 'linear', fill: 'forwards' });
    const actual = animacion;
    pausa.disabled = false;
    if (!visible || document.hidden) animacion.pause(); else dibujar();
    actual.finished.then(() => { if (actual === animacion) { cancelAnimationFrame(raf); pintar(0); pausa.disabled = true; } }).catch(() => {});
  }
  function suspender() {
    if (!animacion) return;
    if (!visible || document.hidden || pausaUsuario) { animacion.pause(); cancelAnimationFrame(raf); }
    else if (animacion.playState === 'paused') { animacion.play(); dibujar(); }
  }
  function actualizar() { detener(); pintar(0); reproducir.disabled = !disponible(); if (auto && !reducido.matches && disponible()) iniciar(); }
  reproducir.addEventListener('click', () => iniciar(true), { signal: abortar.signal });
  pausa.addEventListener('click', () => { if (!animacion) return; pausaUsuario = !pausaUsuario; pausa.textContent = pausaUsuario ? 'Continuar' : 'Pausar'; suspender(); }, { signal: abortar.signal });
  reducido.addEventListener('change', actualizar, { signal: abortar.signal });
  document.addEventListener('visibilitychange', suspender, { signal: abortar.signal });
  const observador = new IntersectionObserver(([entrada]) => { visible = entrada.isIntersecting; suspender(); });
  observador.observe(visual);
  window.addEventListener('pagehide', () => { detener(); observador.disconnect(); abortar.abort(); liberar(); }, { once: true });
  return { actualizar, detener, replay: () => iniciar(false), signal: abortar.signal };
};



