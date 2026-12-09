// Teste adversário (baseline A21): entradas hostis e dados inconsistentes
// têm que ser rejeitados ou absorvidos — nunca quebrar o app nem vazar nada.
import { describe, expect, it } from "vitest";
import { BuildingSchema, CITY_DATA, CityDataSchema } from "../src/lib/data";
import {
  computeKpis,
  filterBuildings,
  normalizeHour,
  normalizeSearchText,
} from "../src/lib/model";

describe("adversário — dados hostis", () => {
  const base = CITY_DATA.buildings[0];

  it("nome com payload de XSS é só texto: o schema aceita como string e o React escapa na renderização", () => {
    const xss = { ...base, name: "<script>alert(1)</script>" };
    // O dado em si é texto; a proteção é não usar innerHTML (o app nunca usa).
    expect(BuildingSchema.safeParse(xss).success).toBe(true);
    expect(typeof xss.name).toBe("string");
  });

  it("string gigante no nome é rejeitada (limite 80)", () => {
    const bad = { ...base, name: "A".repeat(5000) };
    expect(BuildingSchema.safeParse(bad).success).toBe(false);
  });

  it("consumo com valor absurdo (1e12) é rejeitado pelo teto do schema", () => {
    const bad = { ...base, peakKw: 1e12 };
    expect(BuildingSchema.safeParse(bad).success).toBe(false);
  });

  it("campo com tipo errado (string onde é número) é rejeitado", () => {
    const bad = { ...base, peakKw: "980" };
    expect(BuildingSchema.safeParse(bad).success).toBe(false);
  });

  it("array com null dentro é rejeitado", () => {
    const bad = { ...base, consumptionKwh: [...base.consumptionKwh.slice(0, 23), null] };
    expect(BuildingSchema.safeParse(bad).success).toBe(false);
  });

  it("cidade sem prédios é rejeitada (min 1)", () => {
    expect(
      CityDataSchema.safeParse({ district: "X", city: "Y", note: "n", buildings: [] }).success,
    ).toBe(false);
  });

  it("cidade com 201 prédios é rejeitada (teto 200)", () => {
    const many = Array.from({ length: 201 }, (_, i) => ({ ...base, id: `b-${i}` }));
    expect(
      CityDataSchema.safeParse({ district: "X", city: "Y", note: "n", buildings: many }).success,
    ).toBe(false);
  });
});

describe("adversário — entradas de usuário", () => {
  it("hora hostil (string, objeto, Infinity) vira fallback seguro", () => {
    expect(normalizeHour("12; DROP TABLE")).toBe(12);
    expect(normalizeHour({})).toBe(12);
    expect(normalizeHour(Number.POSITIVE_INFINITY)).toBe(12);
    expect(normalizeHour(-999)).toBe(0);
  });

  it("busca com 10 mil caracteres não quebra o filtro", () => {
    const out = filterBuildings(
      CITY_DATA.buildings,
      { types: new Set(), query: "x".repeat(10000), onlyAboveMean: false },
      12,
    );
    expect(out).toHaveLength(0);
  });

  it("busca com caracteres de controle não quebra a normalização", () => {
    expect(() => normalizeSearchText("a\u0000b\nc\td")).not.toThrow();
    expect(normalizeSearchText("a\u0000b")).toContain("a");
  });

  it("KPIs com lista vazia e hora inválida não lançam exceção", () => {
    expect(() => computeKpis([], "não-hora" as unknown as number)).not.toThrow();
    expect(computeKpis([], 99).totalKw).toBe(0);
  });
});
