/**
 * Perda de contexto WebGL (A10, auditoria 14/12/2026): se o navegador
 * derrubar o contexto (GPU fraca, aba longa, driver reiniciado), a cena
 * não pode congelar em silêncio. `preventDefault()` no evento
 * `webglcontextlost` é o que permite ao navegador disparar
 * `webglcontextrestored` depois; sem ele o contexto nunca volta.
 * O componente mostra aviso acessível enquanto perdido e retoma ao
 * restaurar (o Three.js reinicializa os recursos no restore).
 */
export function observarContextoWebgl(
  canvas: HTMLCanvasElement,
  aoPerder: () => void,
  aoRestaurar: () => void,
): () => void {
  const onLost = (event: Event) => {
    event.preventDefault();
    aoPerder();
  };
  const onRestored = () => {
    aoRestaurar();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  return () => {
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
  };
}
