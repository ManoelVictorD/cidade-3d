// A46 — fuzzing das funções puras de src/lib/model.ts (fast-check).
//
// O alvo é a camada de modelo do Cidade 3D — funções totais que recebem
// valores vindos do slider de 24h, da busca e dos dados de exemplo. O
// fuzzer gera entradas arbitrárias (NaN, Infinity, negativos, strings,
// objetos) e exige que NENHUMA função lance exceção e que todo resultado
// fique dentro do intervalo documentado. Um prédio válido tem que
// produzir KPIs finitos e consistentes.
//
// O harness fica em fuzz/fuzz-model.ts (sem sufixo .test — o `npm test`
// padrão não o pega) e roda só no job fuzz, via
// fuzz/vitest.fuzz.config.ts. FUZZ_RUNS escala as execuções
// (padrão 1000; o job usa 5000).
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  BUILDING_TYPES,
  type Building,
} from "../src/lib/data.js";
import {
  MAX_HEIGHT_M,
  MIN_HEIGHT_M,
  colorForConsumption,
  colorForOccupancy,
  computeKpis,
  consumptionAt,
  consumptionClass,
  filterBuildings,
  formatHour,
  heightForConsumption,
  heightForOccupancy,
  isNight,
  normalizeHour,
  normalizeSearchText,
  occupancyAt,
  periodLabel,
} from "../src/lib/model.js";

const RUNS = Number(process.env.FUZZ_RUNS ?? 1000);
const RGB = /^rgb\((\d+), (\d+), (\d+)\)$/;

const arbBuilding: fc.Arbitrary<Building> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 40 }),
  name: fc.string({ minLength: 1, maxLength: 80 }),
  type: fc.constantFrom(...BUILDING_TYPES),
  x: fc.double({ min: -200, max: 200, noNaN: true }),
  z: fc.double({ min: -200, max: 200, noNaN: true }),
  width: fc.double({ min: 8, max: 80, noNaN: true }),
  depth: fc.double({ min: 8, max: 80, noNaN: true }),
  floors: fc.integer({ min: 1, max: 40 }),
  areaM2: fc.double({ min: 100, max: 60000, noNaN: true }),
  peakKw: fc.double({ min: 1, max: 5000, noNaN: true }),
  consumptionKwh: fc.array(fc.double({ min: 0, max: 5000, noNaN: true }), {
    minLength: 24,
    maxLength: 24,
  }),
  occupancyPct: fc.array(fc.double({ min: 0, max: 100, noNaN: true }), {
    minLength: 24,
    maxLength: 24,
  }),
});

describe("fuzz — model.ts nunca quebra com entrada arbitrária", () => {
  it("normalizeHour sempre devolve inteiro em 0–23", () => {
    fc.assert(
      fc.property(fc.anything(), (v) => {
        const h = normalizeHour(v);
        expect(Number.isInteger(h)).toBe(true);
        expect(h).toBeGreaterThanOrEqual(0);
        expect(h).toBeLessThanOrEqual(23);
      }),
      { numRuns: RUNS },
    );
  });

  it("formatHour/isNight/periodLabel são coerentes com normalizeHour", () => {
    fc.assert(
      fc.property(fc.anything(), (v) => {
        const h = normalizeHour(v);
        expect(formatHour(v)).toBe(`${String(h).padStart(2, "0")}:00`);
        expect(isNight(v)).toBe(h < 6 || h >= 18);
        expect(["Madrugada", "Manhã", "Tarde", "Noite"]).toContain(periodLabel(v));
      }),
      { numRuns: RUNS },
    );
  });

  it("alturas ficam em [4, 88] m e são finitas, para qualquer kW", () => {
    fc.assert(
      fc.property(
        fc.double({ noNaN: false }),
        fc.double({ noNaN: false }),
        (kw, maxKw) => {
          const a = heightForConsumption(kw, maxKw);
          const b = heightForOccupancy(kw);
          for (const h of [a, b]) {
            expect(Number.isFinite(h)).toBe(true);
            expect(h).toBeGreaterThanOrEqual(MIN_HEIGHT_M);
            expect(h).toBeLessThanOrEqual(MAX_HEIGHT_M);
          }
        },
      ),
      { numRuns: RUNS },
    );
  });

  it("cores são rgb() válidas (0–255 por componente), para qualquer entrada", () => {
    fc.assert(
      fc.property(
        fc.double({ noNaN: false }),
        fc.double({ noNaN: false }),
        (pct, kw) => {
          for (const c of [colorForOccupancy(pct), colorForConsumption(kw, pct)]) {
            const m = RGB.exec(c);
            expect(m).not.toBeNull();
            for (const comp of m!.slice(1)) {
              expect(Number(comp)).toBeGreaterThanOrEqual(0);
              expect(Number(comp)).toBeLessThanOrEqual(255);
            }
          }
        },
      ),
      { numRuns: RUNS },
    );
  });

  it("consumptionClass só devolve um dos 4 rótulos", () => {
    fc.assert(
      fc.property(
        fc.double({ noNaN: false }),
        fc.double({ noNaN: false }),
        (kw, mean) => {
          expect(["baixo", "na média", "alto", "crítico"]).toContain(
            consumptionClass(kw, mean),
          );
        },
      ),
      { numRuns: RUNS },
    );
  });

  it("computeKpis com prédios válidos: números finitos e pico coerente", () => {
    fc.assert(
      fc.property(fc.array(arbBuilding, { maxLength: 8 }), fc.anything(), (bs, hour) => {
        const k = computeKpis(bs, hour);
        for (const v of [
          k.totalKw,
          k.meanKw,
          k.maxKw,
          k.meanOccupancy,
          k.peakHourTotalKw,
          k.totalDailyKwh,
        ]) {
          expect(Number.isFinite(v)).toBe(true);
        }
        expect(k.peakHour).toBeGreaterThanOrEqual(0);
        expect(k.peakHour).toBeLessThanOrEqual(23);
        expect(k.aboveMeanCount).toBeLessThanOrEqual(bs.length);
        expect(k.peakBuilding === null).toBe(bs.length === 0);
      }),
      { numRuns: RUNS },
    );
  });

  it("consumptionAt/occupancyAt nunca lançam e devolvem o valor da hora", () => {
    fc.assert(
      fc.property(arbBuilding, fc.anything(), (b, hour) => {
        const h = normalizeHour(hour);
        expect(consumptionAt(b, hour)).toBe(b.consumptionKwh[h]);
        expect(occupancyAt(b, hour)).toBe(b.occupancyPct[h]);
      }),
      { numRuns: RUNS },
    );
  });

  it("normalizeSearchText + filterBuildings nunca lançam com texto arbitrário", () => {
    fc.assert(
      fc.property(
        fc.array(arbBuilding, { maxLength: 6 }),
        fc.string(),
        fc.anything(),
        (bs, query, hour) => {
          const norm = normalizeSearchText(query);
          expect(norm).toBe(norm.toLowerCase());
          const out = filterBuildings(
            bs,
            { types: new Set(), query, onlyAboveMean: false },
            hour,
          );
          expect(out.length).toBeLessThanOrEqual(bs.length);
        },
      ),
      { numRuns: RUNS },
    );
  });
});
