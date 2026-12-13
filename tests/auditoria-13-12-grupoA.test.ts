// Regressão auditoria 13/12 (grupo A): consumptionKwh sem teto (1e308
// passava e viraria KPI Infinity) e note sem tamanho máximo.
import { describe, expect, it } from "vitest";
import { BuildingSchema, CITY_DATA, CityDataSchema } from "../src/lib/data";

describe("tetos do schema (13/12)", () => {
  it("consumptionKwh absurdo é rejeitado; dado real continua válido", () => {
    const base = CITY_DATA.buildings[0]!;
    const absurdo = { ...base, consumptionKwh: Array.from({ length: 24 }, () => 1e308) };
    expect(BuildingSchema.safeParse(absurdo).success).toBe(false);
    const noTeto = { ...base, consumptionKwh: Array.from({ length: 24 }, () => 6000) };
    expect(BuildingSchema.safeParse(noTeto).success).toBe(true);
    expect(CityDataSchema.safeParse(CITY_DATA).success).toBe(true);
  });
  it("note gigante é rejeitada", () => {
    expect(CityDataSchema.safeParse({ ...CITY_DATA, note: "x".repeat(501) }).success).toBe(false);
    expect(CityDataSchema.safeParse({ ...CITY_DATA, note: "x".repeat(500) }).success).toBe(true);
  });
});
