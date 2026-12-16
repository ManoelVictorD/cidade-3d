// Frescor (onda 5, 16/12/2026): dados fictícios declarados, sem medição
// real (ver cabeçalho de src/lib/data.ts); o teto obriga reverificar.
import { describe, expect, it } from "vitest";
import { CITY_DATA } from "../src/lib/data";

const MAX_IDADE_DIAS = 365;
const COLETADO_EM = "2026-12-16";

describe("frescor dos dados", () => {
  it("dados presentes e dentro do teto de reverificação da declaração", () => {
    expect(CITY_DATA.buildings.length).toBeGreaterThan(0);
    const idade = (Date.now() - Date.parse(COLETADO_EM)) / 86400000;
    expect(idade).toBeLessThanOrEqual(MAX_IDADE_DIAS);
  });
});
