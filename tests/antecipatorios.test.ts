// Testes antecipatórios (A109): metamórfico + golden + combinatorial.
import { describe, expect, it } from "vitest";
import { CITY_DATA } from "../src/lib/data";
import { computeKpis, filterBuildings } from "../src/lib/model";

describe("antecipatórios cidade", () => {
  it("metamórfico: filtrar nunca aumenta o conjunto", () => {
    const todos = filterBuildings(CITY_DATA.buildings, { types: new Set(), query: "", onlyAboveMean: false }, 12);
    const filtrados = filterBuildings(CITY_DATA.buildings, { types: new Set(), query: "a", onlyAboveMean: true }, 12);
    expect(filtrados.length).toBeLessThanOrEqual(todos.length);
  });
  it("golden: KPIs do meio-dia são finitos e positivos", () => {
    const kpis = computeKpis(CITY_DATA.buildings, 12);
    expect(kpis.totalKw).toBeGreaterThan(0);
    expect(Number.isFinite(kpis.meanOccupancy)).toBe(true);
  });
  it("combinatorial: 24 horas × filtros sempre devolvem subconjunto válido", () => {
    for (let hora = 0; hora < 24; hora++) {
      const rows = filterBuildings(CITY_DATA.buildings, { types: new Set(), query: "", onlyAboveMean: hora % 2 === 0 }, hora);
      expect(rows.length).toBeLessThanOrEqual(CITY_DATA.buildings.length);
    }
  });
});
