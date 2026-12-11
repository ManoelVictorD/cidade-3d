// Testes da lógica pura (model.ts): mapeamento dado → visual, KPIs, filtros,
// validação de hora. Tudo sem DOM e sem Three.js.
import { describe, expect, it } from "vitest";
import { CITY_DATA } from "../src/lib/data";
import {
  colorForConsumption,
  colorForOccupancy,
  computeKpis,
  consumptionAt,
  consumptionClass,
  filterBuildings,
  formatHour,
  formatKw,
  heightForConsumption,
  heightForOccupancy,
  isNight,
  normalizeHour,
  normalizeSearchText,
  occupancyAt,
  periodLabel,
} from "../src/lib/model";

describe("normalizeHour", () => {
  it("aceita 0–23 como está", () => {
    expect(normalizeHour(0)).toBe(0);
    expect(normalizeHour(23)).toBe(23);
    expect(normalizeHour(12)).toBe(12);
  });

  it("trunca fração e limita ao intervalo", () => {
    expect(normalizeHour(12.9)).toBe(12);
    expect(normalizeHour(-5)).toBe(0);
    expect(normalizeHour(99)).toBe(23);
  });

  it("aceita string numérica e rejeita o resto com fallback 12", () => {
    expect(normalizeHour("18")).toBe(18);
    expect(normalizeHour("abc")).toBe(12);
    expect(normalizeHour(undefined)).toBe(12);
    expect(normalizeHour(null)).toBe(12);
    expect(normalizeHour(Number.NaN)).toBe(12);
  });
});

describe("formatHour / isNight / periodLabel", () => {
  it("formata com zero à esquerda", () => {
    expect(formatHour(0)).toBe("00:00");
    expect(formatHour(9)).toBe("09:00");
    expect(formatHour(23)).toBe("23:00");
  });

  it("noite é antes das 6h e a partir das 18h", () => {
    expect(isNight(0)).toBe(true);
    expect(isNight(5)).toBe(true);
    expect(isNight(6)).toBe(false);
    expect(isNight(12)).toBe(false);
    expect(isNight(17)).toBe(false);
    expect(isNight(18)).toBe(true);
    expect(isNight(23)).toBe(true);
  });

  it("períodos cobrem o dia inteiro", () => {
    expect(periodLabel(2)).toBe("Madrugada");
    expect(periodLabel(8)).toBe("Manhã");
    expect(periodLabel(15)).toBe("Tarde");
    expect(periodLabel(21)).toBe("Noite");
  });
});

describe("altura e cor", () => {
  it("altura cresce com o consumo e fica nos limites", () => {
    expect(heightForConsumption(0, 1000)).toBe(4);
    expect(heightForConsumption(1000, 1000)).toBe(88);
    const mid = heightForConsumption(250, 1000);
    expect(mid).toBeGreaterThan(4);
    expect(mid).toBeLessThan(88);
    // Escala raiz: 25% do pico dá 50% da altura variável.
    expect(mid).toBeCloseTo(4 + 84 * 0.5, 5);
  });

  it("altura com dado inválido vira o mínimo, nunca NaN", () => {
    expect(heightForConsumption(Number.NaN, 1000)).toBe(4);
    expect(heightForConsumption(100, 0)).toBe(4);
    expect(heightForConsumption(-50, 1000)).toBe(4);
    expect(heightForOccupancy(Number.NaN)).toBe(4);
    expect(heightForOccupancy(150)).toBe(88);
  });

  it("cor da ocupação vai do ardósia ao vermelho", () => {
    expect(colorForOccupancy(0)).toBe("rgb(148, 163, 184)");
    expect(colorForOccupancy(100)).toBe("rgb(220, 38, 38)");
    expect(colorForOccupancy(35)).toBe("rgb(250, 204, 21)");
    expect(colorForOccupancy(50)).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
  });

  it("cor do consumo com dado inválido vira ardósia", () => {
    expect(colorForConsumption(Number.NaN, 1000)).toBe("rgb(148, 163, 184)");
    expect(colorForConsumption(100, 0)).toBe("rgb(148, 163, 184)");
  });
});

describe("consumptionClass", () => {
  it("classifica em relação à média", () => {
    expect(consumptionClass(10, 100)).toBe("baixo");
    expect(consumptionClass(100, 100)).toBe("na média");
    expect(consumptionClass(150, 100)).toBe("alto");
    expect(consumptionClass(250, 100)).toBe("crítico");
    expect(consumptionClass(Number.NaN, 100)).toBe("na média");
    expect(consumptionClass(100, 0)).toBe("na média");
  });
});

describe("computeKpis", () => {
  it("soma, média e pico batem com o cálculo manual às 12h", () => {
    const kpis = computeKpis(CITY_DATA.buildings, 12);
    const manualTotal = CITY_DATA.buildings.reduce((a, b) => a + b.consumptionKwh[12], 0);
    expect(kpis.totalKw).toBe(manualTotal);
    expect(kpis.meanKw).toBeCloseTo(manualTotal / 24, 10);
    expect(kpis.maxKw).toBe(Math.max(...CITY_DATA.buildings.map((b) => b.consumptionKwh[12])));
    expect(kpis.peakBuilding?.consumptionKwh[12]).toBe(kpis.maxKw);
    expect(kpis.aboveMeanCount).toBe(
      CITY_DATA.buildings.filter((b) => b.consumptionKwh[12] > kpis.meanKw).length,
    );
  });

  it("o pico do dia é a hora de maior soma", () => {
    const kpis = computeKpis(CITY_DATA.buildings, 12);
    const sums = Array.from({ length: 24 }, (_, h) =>
      CITY_DATA.buildings.reduce((a, b) => a + b.consumptionKwh[h], 0),
    );
    expect(kpis.peakHourTotalKw).toBe(Math.max(...sums));
    expect(sums[kpis.peakHour]).toBe(kpis.peakHourTotalKw);
  });

  it("lista vazia não quebra (fail-closed com zeros)", () => {
    const kpis = computeKpis([], 12);
    expect(kpis.totalKw).toBe(0);
    expect(kpis.peakBuilding).toBeNull();
    expect(kpis.totalDailyKwh).toBe(0);
  });

  it("consumo todo zero ainda tem prédio de pico (regressão do fuzz A46, 11/12/2026)", () => {
    const zeroed = {
      ...CITY_DATA.buildings[0],
      consumptionKwh: Array(24).fill(0),
    };
    const kpis = computeKpis([zeroed], 12);
    expect(kpis.maxKw).toBe(0);
    expect(kpis.peakBuilding).not.toBeNull();
    expect(kpis.peakBuilding?.id).toBe(zeroed.id);
  });

  it("ocupação média fica entre 0 e 100", () => {
    for (let h = 0; h < 24; h++) {
      const kpis = computeKpis(CITY_DATA.buildings, h);
      expect(kpis.meanOccupancy).toBeGreaterThanOrEqual(0);
      expect(kpis.meanOccupancy).toBeLessThanOrEqual(100);
    }
  });
});

describe("filterBuildings", () => {
  const noFilter = { types: new Set<never>(), query: "", onlyAboveMean: false };

  it("sem filtro devolve todos", () => {
    expect(filterBuildings(CITY_DATA.buildings, noFilter, 12)).toHaveLength(24);
  });

  it("filtra por tipo", () => {
    const out = filterBuildings(
      CITY_DATA.buildings,
      { ...noFilter, types: new Set(["hospital" as const]) },
      12,
    );
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((b) => b.type === "hospital")).toBe(true);
  });

  it("busca ignora acento e caixa", () => {
    const out = filterBuildings(CITY_DATA.buildings, { ...noFilter, query: "ATLAS" }, 12);
    expect(out).toHaveLength(1);
    expect(out[0].name).toBe("Edifício Atlas");
    const out2 = filterBuildings(CITY_DATA.buildings, { ...noFilter, query: "ipe" }, 12);
    expect(out2.some((b) => b.id === "res-ipe")).toBe(true);
  });

  it("só acima da média devolve só quem passa da média naquela hora", () => {
    const out = filterBuildings(CITY_DATA.buildings, { ...noFilter, onlyAboveMean: true }, 12);
    const mean =
      CITY_DATA.buildings.reduce((a, b) => a + b.consumptionKwh[12], 0) / 24;
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((b) => b.consumptionKwh[12] > mean)).toBe(true);
  });

  it("combinação de filtros é interseção", () => {
    const out = filterBuildings(
      CITY_DATA.buildings,
      { types: new Set(["residencial" as const]), query: "jardim", onlyAboveMean: false },
      12,
    );
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe("res-jardim");
  });

  it("busca sem resultado devolve lista vazia (não quebra)", () => {
    expect(
      filterBuildings(CITY_DATA.buildings, { ...noFilter, query: "zzzz" }, 12),
    ).toHaveLength(0);
  });
});

describe("normalizeSearchText", () => {
  it("remove acento, minúsculas e espaços", () => {
    expect(normalizeSearchText("  Edifício Ipê ")).toBe("edificio ipe");
    expect(normalizeSearchText("HOTEL")).toBe("hotel");
  });
});

describe("formatKw / acesso por hora", () => {
  it("consumptionAt e occupancyAt leem a hora certa", () => {
    const b = CITY_DATA.buildings[0];
    expect(consumptionAt(b, 5)).toBe(b.consumptionKwh[5]);
    expect(occupancyAt(b, 20)).toBe(b.occupancyPct[20]);
  });

  it("formatKw usa pt-BR", () => {
    expect(formatKw(1234)).toBe("1.234 kW");
    expect(formatKw(Number.NaN)).toBe("—");
  });
});
