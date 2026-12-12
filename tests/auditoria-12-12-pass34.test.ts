import { describe, expect, it } from "vitest";
import { CITY_DATA, CityDataSchema } from "../src/lib/data";
import { computeKpis, consumptionAt, occupancyAt } from "../src/lib/model";

// Regressões da auditoria 12/12, passadas 3/4 (melhorias 5.1 e 5.2).

describe("gap 5.1 — NaN não propaga nos KPIs", () => {
  it("prédio com consumo NaN vira 0, sem sentinela vazando", () => {
    const base = CITY_DATA.buildings[0]!;
    const nanBuilding = {
      ...base,
      consumptionKwh: Array.from({ length: 24 }, () => Number.NaN),
      occupancyPct: Array.from({ length: 24 }, () => Number.POSITIVE_INFINITY),
    };
    expect(consumptionAt(nanBuilding, 12)).toBe(0);
    expect(occupancyAt(nanBuilding, 12)).toBe(0);
    const kpis = computeKpis([nanBuilding], 12);
    expect(kpis.totalKw).toBe(0);
    expect(kpis.peakBuilding).not.toBeNull();
    expect(kpis.peakHourTotalKw).toBe(0);
    expect(kpis.totalDailyKwh).toBe(0);
    expect(Number.isFinite(kpis.meanOccupancy)).toBe(true);
  });
});

describe("gap 5.2 — ids duplicados rejeitados", () => {
  it("CityDataSchema recusa dois prédios com o mesmo id", () => {
    const [a, b] = CITY_DATA.buildings;
    const dup = {
      district: "X",
      city: "Y",
      note: "n",
      buildings: [a, { ...b, id: a!.id }],
    };
    expect(CityDataSchema.safeParse(dup).success).toBe(false);
    expect(CityDataSchema.safeParse(CITY_DATA).success).toBe(true);
  });
});
