// Testes do conjunto de dados — o dado é a base de tudo: se ele estiver
// quebrado, a cidade mente. Nenhum número aqui é "esperado por acaso": cada
// asserção vem da metodologia documentada em src/lib/data.ts.
import { describe, expect, it } from "vitest";
import { BuildingSchema, CITY_DATA, CityDataSchema, mulberry32 } from "../src/lib/data";

describe("CITY_DATA", () => {
  it("passa no schema Zod (dados válidos por construção)", () => {
    expect(() => CityDataSchema.parse(CITY_DATA)).not.toThrow();
  });

  it("tem 24 prédios, com ids únicos", () => {
    expect(CITY_DATA.buildings).toHaveLength(24);
    const ids = CITY_DATA.buildings.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("cada prédio tem 24 valores de consumo e 24 de ocupação", () => {
    for (const b of CITY_DATA.buildings) {
      expect(b.consumptionKwh).toHaveLength(24);
      expect(b.occupancyPct).toHaveLength(24);
    }
  });

  it("consumo nunca é negativo e ocupação fica entre 0 e 100", () => {
    for (const b of CITY_DATA.buildings) {
      expect(b.consumptionKwh.every((v) => v >= 0)).toBe(true);
      expect(b.occupancyPct.every((v) => v >= 0 && v <= 100)).toBe(true);
    }
  });

  it("todo prédio tem pico, área e andares compatíveis com o tipo", () => {
    for (const b of CITY_DATA.buildings) {
      expect(b.peakKw).toBeGreaterThan(0);
      expect(b.areaM2).toBeGreaterThan(0);
      expect(b.floors).toBeGreaterThanOrEqual(1);
      // O consumo horário nunca passa do pico com folga de 10% (jitter).
      expect(Math.max(...b.consumptionKwh)).toBeLessThanOrEqual(b.peakKw * 1.1);
    }
  });

  it("as coordenadas cabem no distrito de 400 × 400 m", () => {
    for (const b of CITY_DATA.buildings) {
      expect(b.x).toBeGreaterThanOrEqual(-200);
      expect(b.x).toBeLessThanOrEqual(200);
      expect(b.z).toBeGreaterThanOrEqual(-200);
      expect(b.z).toBeLessThanOrEqual(200);
    }
  });

  it("o dado é determinístico: regenerar com a mesma semente dá o mesmo valor", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect(a()).toBe(b());
    expect(a()).toBe(b());
  });

  it("hospital tem consumo alto e plano o dia todo (curva-tipo)", () => {
    const hospital = CITY_DATA.buildings.find((b) => b.type === "hospital");
    expect(hospital).toBeDefined();
    const min = Math.min(...hospital!.consumptionKwh);
    const max = Math.max(...hospital!.consumptionKwh);
    expect(min / max).toBeGreaterThan(0.7);
  });

  it("escola tem consumo quase zero de madrugada (curva-tipo)", () => {
    const escola = CITY_DATA.buildings.find((b) => b.type === "escola");
    expect(escola).toBeDefined();
    expect(escola!.consumptionKwh[2]).toBeLessThan(escola!.peakKw * 0.1);
    expect(escola!.occupancyPct[2]).toBe(0);
  });

  it("escritório tem ocupação baixa de madrugada e alta de dia (curva-tipo)", () => {
    const esc = CITY_DATA.buildings.find((b) => b.type === "escritório");
    expect(esc).toBeDefined();
    expect(esc!.occupancyPct[3]).toBeLessThan(10);
    expect(esc!.occupancyPct[10]).toBeGreaterThan(80);
  });

  it("residencial tem ocupação maior à noite que de dia (curva-tipo)", () => {
    const res = CITY_DATA.buildings.find((b) => b.type === "residencial");
    expect(res).toBeDefined();
    expect(res!.occupancyPct[21]).toBeGreaterThan(res!.occupancyPct[11]);
  });
});

describe("BuildingSchema — rejeição de dado inválido", () => {
  const base = CITY_DATA.buildings[0];

  it("rejeita consumo negativo", () => {
    const bad = { ...base, consumptionKwh: base.consumptionKwh.map((v, i) => (i === 0 ? -5 : v)) };
    expect(BuildingSchema.safeParse(bad).success).toBe(false);
  });

  it("rejeita ocupação acima de 100", () => {
    const bad = { ...base, occupancyPct: base.occupancyPct.map((v, i) => (i === 0 ? 101 : v)) };
    expect(BuildingSchema.safeParse(bad).success).toBe(false);
  });

  it("rejeita série com menos de 24 horas", () => {
    const bad = { ...base, consumptionKwh: base.consumptionKwh.slice(0, 23) };
    expect(BuildingSchema.safeParse(bad).success).toBe(false);
  });

  it("rejeita NaN e Infinity", () => {
    const bad = { ...base, peakKw: Number.NaN };
    expect(BuildingSchema.safeParse(bad).success).toBe(false);
    const bad2 = { ...base, peakKw: Number.POSITIVE_INFINITY };
    expect(BuildingSchema.safeParse(bad2).success).toBe(false);
  });

  it("rejeita tipo fora da lista fechada", () => {
    const bad = { ...base, type: "usina nuclear" };
    expect(BuildingSchema.safeParse(bad).success).toBe(false);
  });

  it("rejeita campo extra (strict)", () => {
    const bad = { ...base, segredo: "abc" };
    expect(BuildingSchema.safeParse(bad).success).toBe(false);
  });

  it("rejeita coordenada fora do distrito", () => {
    const bad = { ...base, x: 9999 };
    expect(BuildingSchema.safeParse(bad).success).toBe(false);
  });
});
