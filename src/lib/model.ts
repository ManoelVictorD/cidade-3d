// Lógica pura do Cidade 3D — sem dependência de React, Three.js ou DOM.
// Toda função é total: entrada inválida vira valor seguro (clamp/fallback),
// nunca exceção. Testada em tests/model.test.ts.

import type { Building, BuildingType } from "./data";

export const MIN_HOUR = 0;
export const MAX_HOUR = 23;

/** Normaliza a hora para o intervalo 0–23. Aceita número ou string numérica. */
export function normalizeHour(value: unknown): number {
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return normalizeHour(parsed);
    return 12;
  }
  if (typeof value !== "number" || !Number.isFinite(value)) return 12;
  const floored = Math.floor(value);
  if (floored < MIN_HOUR) return MIN_HOUR;
  if (floored > MAX_HOUR) return MAX_HOUR;
  return floored;
}

/** Formata a hora como "08:00". */
export function formatHour(hour: number): string {
  const h = normalizeHour(hour);
  return `${String(h).padStart(2, "0")}:00`;
}

/** Dia entre 06:00 e 17:59; noite no restante. */
export function isNight(hour: number): boolean {
  const h = normalizeHour(hour);
  return h < 6 || h >= 18;
}

/** Rótulo do período do dia (usado no HUD e na legenda). */
export function periodLabel(hour: number): string {
  const h = normalizeHour(hour);
  if (h < 6) return "Madrugada";
  if (h < 12) return "Manhã";
  if (h < 18) return "Tarde";
  return "Noite";
}

/** Valor seguro da série: não-finito/negativo vira 0 (gap 5.1 — a função
 *  promete ser total mesmo fora do schema, ex.: consumo NaN). */
function safeSeriesValue(value: number | undefined): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;
}

export function consumptionAt(building: Building, hour: number): number {
  return safeSeriesValue(building.consumptionKwh[normalizeHour(hour)]);
}

export function occupancyAt(building: Building, hour: number): number {
  return Math.min(100, safeSeriesValue(building.occupancyPct[normalizeHour(hour)]));
}

// Altura do prédio na cena 3D (metros). Escala raiz quadrada: um prédio que
// consome 4× mais não fica 4× mais alto (ficaria ilegível) — a altura
// cresce com a raiz, e a cor completa a codificação.
export const MIN_HEIGHT_M = 4;
export const MAX_HEIGHT_M = 88;

export function heightForConsumption(kw: number, maxKw: number): number {
  if (!Number.isFinite(kw) || !Number.isFinite(maxKw) || maxKw <= 0) {
    return MIN_HEIGHT_M;
  }
  const ratio = Math.min(1, Math.max(0, kw / maxKw));
  return MIN_HEIGHT_M + (MAX_HEIGHT_M - MIN_HEIGHT_M) * Math.sqrt(ratio);
}

export function heightForOccupancy(pct: number): number {
  if (!Number.isFinite(pct)) return MIN_HEIGHT_M;
  const ratio = Math.min(1, Math.max(0, pct / 100));
  return MIN_HEIGHT_M + (MAX_HEIGHT_M - MIN_HEIGHT_M) * Math.sqrt(ratio);
}

// Escala de cor da ocupação: ardósia (vazio) → amarelo elétrico (médio) →
// laranja → vermelho (cheio). Paleta própria do projeto; o amarelo é o
// #FACC15 da identidade, nunca o âmbar da Armadaine.
export function colorForOccupancy(pct: number): string {
  const p = Number.isFinite(pct) ? Math.min(100, Math.max(0, pct)) : 0;
  const stops: Array<[number, [number, number, number]]> = [
    [0, [148, 163, 184]], // #94A3B8 ardósia clara
    [35, [250, 204, 21]], // #FACC15 amarelo elétrico
    [65, [249, 115, 22]], // #F97316 laranja
    [100, [220, 38, 38]], // #DC2626 vermelho
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [p0, c0] = stops[i];
    const [p1, c1] = stops[i + 1];
    if (p >= p0 && p <= p1) {
      const t = p1 === p0 ? 0 : (p - p0) / (p1 - p0);
      const mix = (a: number, b: number) => Math.round(a + (b - a) * t);
      return `rgb(${mix(c0[0], c1[0])}, ${mix(c0[1], c1[1])}, ${mix(c0[2], c1[2])})`;
    }
  }
  return "rgb(220, 38, 38)";
}

// Escala de cor do consumo (usada quando a altura codifica ocupação e a cor
// codifica consumo): do ardósia ao amarelo elétrico e ao vermelho.
export function colorForConsumption(kw: number, maxKw: number): string {
  if (!Number.isFinite(kw) || !Number.isFinite(maxKw) || maxKw <= 0) {
    return "rgb(148, 163, 184)";
  }
  const pct = Math.min(100, Math.max(0, (kw / maxKw) * 100));
  return colorForOccupancy(pct);
}

/** Classificação de consumo em relação à média da cidade na hora. */
export function consumptionClass(
  kw: number,
  meanKw: number,
): "baixo" | "na média" | "alto" | "crítico" {
  if (!Number.isFinite(kw) || !Number.isFinite(meanKw) || meanKw <= 0) {
    return "na média";
  }
  const ratio = kw / meanKw;
  if (ratio >= 2) return "crítico";
  if (ratio >= 1.25) return "alto";
  if (ratio <= 0.5) return "baixo";
  return "na média";
}

export interface CityKpis {
  totalKw: number;
  meanKw: number;
  maxKw: number;
  meanOccupancy: number;
  peakBuilding: Building | null;
  peakHour: number;
  peakHourTotalKw: number;
  aboveMeanCount: number;
  totalDailyKwh: number;
}

export function computeKpis(buildings: readonly Building[], hour: number): CityKpis {
  const h = normalizeHour(hour);
  if (buildings.length === 0) {
    return {
      totalKw: 0,
      meanKw: 0,
      maxKw: 0,
      meanOccupancy: 0,
      peakBuilding: null,
      peakHour: 0,
      peakHourTotalKw: 0,
      aboveMeanCount: 0,
      totalDailyKwh: 0,
    };
  }
  let totalKw = 0;
  let totalOcc = 0;
  // -Infinity (não 0): com consumo 0 em todos os prédios, o primeiro prédio
  // ainda é o pico — senão peakBuilding ficava null com prédios existentes
  // (achado do fuzz A46, 11/12/2026: 1 prédio, consumo todo 0).
  let maxKw = -Infinity;
  let peakBuilding: Building | null = null;
  let totalDailyKwh = 0;
  for (const b of buildings) {
    const kw = consumptionAt(b, h);
    totalKw += kw;
    totalOcc += occupancyAt(b, h);
    if (kw > maxKw) {
      maxKw = kw;
      peakBuilding = b;
    }
    totalDailyKwh += b.consumptionKwh.reduce((a, v) => a + safeSeriesValue(v), 0);
  }
  const meanKw = totalKw / buildings.length;
  const aboveMeanCount = buildings.filter((b) => consumptionAt(b, h) > meanKw).length;
  let peakHour = 0;
  let peakHourTotalKw = 0;
  for (let hh = 0; hh < 24; hh++) {
    const sum = buildings.reduce((a, b) => a + consumptionAt(b, hh), 0);
    if (sum > peakHourTotalKw) {
      peakHourTotalKw = sum;
      peakHour = hh;
    }
  }
  return {
    totalKw,
    meanKw,
    maxKw,
    meanOccupancy: totalOcc / buildings.length,
    peakBuilding,
    peakHour,
    peakHourTotalKw,
    aboveMeanCount,
    totalDailyKwh,
  };
}

export interface BuildingFilters {
  types: ReadonlySet<BuildingType>;
  query: string;
  onlyAboveMean: boolean;
}

/** Normaliza texto para busca (minúsculas, sem acento). */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function filterBuildings(
  buildings: readonly Building[],
  filters: BuildingFilters,
  hour: number,
): Building[] {
  const h = normalizeHour(hour);
  const q = normalizeSearchText(filters.query);
  const meanKw =
    buildings.length === 0
      ? 0
      : buildings.reduce((a, b) => a + consumptionAt(b, h), 0) / buildings.length;
  return buildings.filter((b) => {
    if (filters.types.size > 0 && !filters.types.has(b.type)) return false;
    if (q !== "") {
      const hay = normalizeSearchText(`${b.name} ${b.type}`);
      if (!hay.includes(q)) return false;
    }
    if (filters.onlyAboveMean && consumptionAt(b, h) <= meanKw) return false;
    return true;
  });
}

/** Formata kW/kWh com separador de milhar pt-BR. */
export function formatKw(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${Math.round(value).toLocaleString("pt-BR")} kW`;
}

export function formatKwh(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${Math.round(value).toLocaleString("pt-BR")} kWh`;
}

export function formatPct(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${Math.round(value)}%`;
}
