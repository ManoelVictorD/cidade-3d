/**
 * Regressão 14/12/2026 (A10): perda de contexto WebGL tratada —
 * preventDefault (permite restore), callbacks e remoção dos listeners.
 */
import { describe, expect, it, vi } from "vitest";
import { observarContextoWebgl } from "../src/lib/contexto-webgl";

describe("observarContextoWebgl", () => {
  it("preventDefault no lost, callbacks nos dois eventos, detach limpa", () => {
    const canvas = document.createElement("canvas");
    const aoPerder = vi.fn();
    const aoRestaurar = vi.fn();
    const parar = observarContextoWebgl(canvas, aoPerder, aoRestaurar);

    const lost = new Event("webglcontextlost", { cancelable: true });
    canvas.dispatchEvent(lost);
    expect(lost.defaultPrevented).toBe(true);
    expect(aoPerder).toHaveBeenCalledTimes(1);

    canvas.dispatchEvent(new Event("webglcontextrestored"));
    expect(aoRestaurar).toHaveBeenCalledTimes(1);

    parar();
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    canvas.dispatchEvent(new Event("webglcontextrestored"));
    expect(aoPerder).toHaveBeenCalledTimes(1);
    expect(aoRestaurar).toHaveBeenCalledTimes(1);
  });
});
