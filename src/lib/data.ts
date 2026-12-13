// Dados de exemplo do Cidade 3D — DADOS FICTÍCIOS, gerados por curvas-tipo
// documentadas. NÃO são medições reais de nenhum prédio, bairro ou cidade.
//
// Metodologia (reproduzível e auditável):
// - Cada tipo de prédio tem uma curva-tipo horária de consumo e de ocupação
//   (24 fatores, 0–1), desenhada a partir do comportamento conhecido do tipo:
//   escritório concentra consumo em horário comercial, residencial concentra
//   à noite, hospital é alto e plano o dia todo, escola só funciona de dia.
// - Cada prédio tem um pico (kW) e uma área (m²) compatíveis com o seu tipo
//   e porte; o consumo de cada hora é pico × fator da curva × jitter
//   determinístico (0,92–1,08) gerado por PRNG com semente fixa por prédio.
// - A ocupação de cada hora é fator da curva × jitter, limitada a 0–100%.
// - Nenhum número aqui veio de medição real; a fonte de cada curva-tipo
//   está documentada no README ("Fontes e limites honestos").
// - O conjunto é validado em tempo de execução por um schema Zod
//   (src/lib/data.ts): dado fora de faixa é rejeitado, nunca renderizado.

import { z } from "zod";

export const HOURS = 24 as const;

export const BUILDING_TYPES = [
  "residencial",
  "escritório",
  "comercial",
  "shopping",
  "hospital",
  "escola",
  "hotel",
  "indústria",
] as const;

export type BuildingType = (typeof BUILDING_TYPES)[number];

export const BUILDING_TYPE_LABELS: Record<BuildingType, string> = {
  residencial: "Residencial",
  "escritório": "Escritório",
  comercial: "Comercial",
  shopping: "Shopping",
  hospital: "Hospital",
  escola: "Escola",
  hotel: "Hotel",
  "indústria": "Indústria",
};

const HourSeries = z
  .array(z.number().finite())
  .length(HOURS)
  .readonly();

export const BuildingSchema = z
  .object({
    id: z.string().min(1).max(40),
    name: z.string().min(1).max(80),
    type: z.enum(BUILDING_TYPES),
    // Posição do centro do prédio no terreno, em metros. O distrito tem
    // 400 × 400 m; coordenadas válidas: -200 a 200 em cada eixo.
    x: z.number().finite().min(-200).max(200),
    z: z.number().finite().min(-200).max(200),
    width: z.number().finite().min(8).max(80),
    depth: z.number().finite().min(8).max(80),
    floors: z.number().int().min(1).max(40),
    areaM2: z.number().finite().min(100).max(60000),
    peakKw: z.number().finite().min(1).max(5000),
    // kWh consumidos em cada hora (0–23). Valores 0..6000: o pico máximo
    // é 5000 kW e o jitter vai a 1,08 (5400) — teto com folga que barra
    // valor absurdo (1e308) virando KPI Infinity numa importação futura
    // (auditoria 13/12).
    consumptionKwh: HourSeries.refine((s) => s.every((v) => v >= 0 && v <= 6000), {
      message: "consumptionKwh deve estar entre 0 e 6000",
    }),
    // Ocupação em % em cada hora (0–23). Valores 0–100.
    occupancyPct: HourSeries.refine((s) => s.every((v) => v >= 0 && v <= 100), {
      message: "occupancyPct deve estar entre 0 e 100",
    }),
  })
  .strict();

export type Building = z.infer<typeof BuildingSchema>;

export const CityDataSchema = z
  .object({
    district: z.string().min(1).max(120),
    city: z.string().min(1).max(120),
    note: z.string().min(1).max(500),
    buildings: z.array(BuildingSchema).min(1).max(200),
  })
  .strict()
  // Gap 5.2: id duplicado quebra seleção/chave React em silêncio.
  .refine(
    (data) => new Set(data.buildings.map((b) => b.id)).size === data.buildings.length,
    { message: "ids de prédio duplicados" },
  );

export type CityData = z.infer<typeof CityDataSchema>;

/** PRNG determinístico (mulberry32): o mesmo seed gera sempre o mesmo dado. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Curvas-tipo horárias (fator 0–1 do pico), hora 0 a 23.
// Fonte do desenho: comportamento típico de cada uso (ver README).
const CONSUMPTION_SHAPE: Record<BuildingType, readonly number[]> = {
  residencial: [0.42, 0.34, 0.28, 0.25, 0.24, 0.3, 0.48, 0.62, 0.55, 0.42, 0.38, 0.36, 0.4, 0.38, 0.36, 0.4, 0.5, 0.66, 0.82, 0.95, 1.0, 0.92, 0.72, 0.55],
  "escritório": [0.12, 0.1, 0.1, 0.1, 0.12, 0.18, 0.35, 0.62, 0.85, 0.96, 1.0, 0.98, 0.9, 0.92, 0.97, 1.0, 0.94, 0.78, 0.45, 0.28, 0.2, 0.16, 0.14, 0.12],
  comercial: [0.08, 0.06, 0.05, 0.05, 0.06, 0.1, 0.22, 0.4, 0.58, 0.78, 0.9, 0.96, 0.94, 0.9, 0.92, 0.95, 0.98, 1.0, 0.97, 0.9, 0.72, 0.45, 0.22, 0.12],
  shopping: [0.1, 0.08, 0.07, 0.07, 0.08, 0.12, 0.25, 0.42, 0.6, 0.78, 0.9, 0.96, 0.98, 0.97, 0.97, 0.99, 1.0, 1.0, 0.98, 0.95, 0.88, 0.62, 0.3, 0.15],
  hospital: [0.82, 0.8, 0.78, 0.78, 0.8, 0.84, 0.88, 0.92, 0.96, 0.99, 1.0, 0.99, 0.97, 0.97, 0.98, 1.0, 0.99, 0.96, 0.93, 0.9, 0.88, 0.86, 0.84, 0.83],
  escola: [0.04, 0.03, 0.03, 0.03, 0.04, 0.08, 0.3, 0.72, 0.95, 1.0, 0.98, 0.9, 0.72, 0.78, 0.92, 0.98, 0.85, 0.5, 0.18, 0.1, 0.07, 0.05, 0.04, 0.04],
  hotel: [0.55, 0.5, 0.46, 0.44, 0.45, 0.52, 0.68, 0.82, 0.9, 0.88, 0.82, 0.78, 0.8, 0.78, 0.76, 0.78, 0.84, 0.92, 0.98, 1.0, 0.95, 0.85, 0.7, 0.62],
  "indústria": [0.35, 0.32, 0.3, 0.3, 0.34, 0.55, 0.82, 0.95, 1.0, 0.99, 0.97, 0.9, 0.82, 0.88, 0.96, 1.0, 0.98, 0.9, 0.72, 0.55, 0.48, 0.42, 0.38, 0.36],
};

const OCCUPANCY_SHAPE: Record<BuildingType, readonly number[]> = {
  residencial: [78, 82, 84, 85, 84, 80, 68, 52, 42, 34, 30, 28, 30, 30, 32, 36, 48, 62, 76, 86, 92, 90, 86, 82],
  "escritório": [2, 1, 1, 1, 2, 5, 18, 48, 78, 92, 97, 96, 88, 90, 95, 97, 90, 62, 28, 12, 6, 4, 3, 2],
  comercial: [0, 0, 0, 0, 0, 2, 8, 22, 42, 62, 76, 84, 82, 78, 80, 86, 92, 96, 94, 88, 66, 34, 10, 2],
  shopping: [0, 0, 0, 0, 0, 0, 4, 12, 28, 48, 64, 76, 82, 80, 82, 88, 94, 97, 96, 92, 84, 58, 22, 4],
  hospital: [62, 58, 55, 54, 56, 60, 66, 72, 80, 86, 90, 88, 84, 84, 86, 88, 86, 82, 78, 74, 70, 68, 65, 63],
  escola: [0, 0, 0, 0, 0, 0, 12, 58, 88, 96, 98, 95, 70, 74, 92, 97, 88, 42, 8, 2, 0, 0, 0, 0],
  hotel: [68, 66, 64, 62, 60, 58, 55, 52, 50, 48, 50, 54, 58, 56, 56, 60, 66, 72, 78, 82, 84, 80, 76, 72],
  "indústria": [18, 16, 15, 15, 18, 38, 68, 88, 96, 98, 97, 92, 82, 86, 94, 98, 96, 84, 58, 38, 30, 26, 22, 20],
};

type BuildingSpec = Omit<Building, "consumptionKwh" | "occupancyPct">;

const SPECS: readonly BuildingSpec[] = [
  { id: "torre-norte", name: "Torre Norte", type: "escritório", x: -140, z: -140, width: 34, depth: 30, floors: 22, areaM2: 22440, peakKw: 980 },
  { id: "ed-atlas", name: "Edifício Atlas", type: "escritório", x: -60, z: -140, width: 30, depth: 26, floors: 16, areaM2: 12480, peakKw: 640 },
  { id: "ed-vista", name: "Edifício Vista", type: "escritório", x: 20, z: -140, width: 26, depth: 24, floors: 12, areaM2: 7488, peakKw: 420 },
  { id: "centro-medico", name: "Centro Médico Carmo", type: "hospital", x: 110, z: -140, width: 52, depth: 40, floors: 8, areaM2: 16640, peakKw: 1450 },
  { id: "res-jardim", name: "Residencial Jardim", type: "residencial", x: -150, z: -60, width: 28, depth: 24, floors: 14, areaM2: 9408, peakKw: 380 },
  { id: "res-ipe", name: "Residencial Ipê", type: "residencial", x: -70, z: -60, width: 26, depth: 22, floors: 11, areaM2: 6292, peakKw: 290 },
  { id: "galeria-central", name: "Galeria Central", type: "comercial", x: 10, z: -60, width: 36, depth: 26, floors: 4, areaM2: 3744, peakKw: 310 },
  { id: "hotel-palacio", name: "Hotel Palácio", type: "hotel", x: 100, z: -60, width: 38, depth: 30, floors: 10, areaM2: 11400, peakKw: 520 },
  { id: "shopping-carmo", name: "Shopping Carmo", type: "shopping", x: 160, z: -55, width: 62, depth: 46, floors: 3, areaM2: 8556, peakKw: 1180 },
  { id: "escola-alvorada", name: "Escola Alvorada", type: "escola", x: -150, z: 20, width: 44, depth: 34, floors: 3, areaM2: 4488, peakKw: 210 },
  { id: "res-flores", name: "Residencial Flores", type: "residencial", x: -70, z: 20, width: 24, depth: 22, floors: 9, areaM2: 4752, peakKw: 240 },
  { id: "ed-meridiano", name: "Edifício Meridiano", type: "escritório", x: 10, z: 20, width: 28, depth: 24, floors: 18, areaM2: 12096, peakKw: 720 },
  { id: "lojas-praca", name: "Lojas da Praça", type: "comercial", x: 85, z: 25, width: 30, depth: 22, floors: 2, areaM2: 1320, peakKw: 150 },
  { id: "res-serra", name: "Residencial Serra", type: "residencial", x: 155, z: 30, width: 26, depth: 22, floors: 13, areaM2: 7436, peakKw: 330 },
  { id: "fabrica-leste", name: "Fábrica Leste", type: "indústria", x: -150, z: 100, width: 56, depth: 40, floors: 2, areaM2: 4480, peakKw: 890 },
  { id: "galpao-norte", name: "Galpão Norte", type: "indústria", x: -60, z: 100, width: 48, depth: 36, floors: 2, areaM2: 3456, peakKw: 640 },
  { id: "res-buritis", name: "Residencial Buritis", type: "residencial", x: 15, z: 100, width: 26, depth: 24, floors: 15, areaM2: 9360, peakKw: 410 },
  { id: "ed-horizonte", name: "Edifício Horizonte", type: "escritório", x: 95, z: 100, width: 30, depth: 26, floors: 20, areaM2: 15600, peakKw: 860 },
  { id: "hotel-estrela", name: "Hotel Estrela", type: "hotel", x: 160, z: 105, width: 30, depth: 24, floors: 7, areaM2: 5040, peakKw: 300 },
  { id: "res-cerrado", name: "Residencial Cerrado", type: "residencial", x: -150, z: 165, width: 24, depth: 22, floors: 8, areaM2: 4224, peakKw: 210 },
  { id: "escola-amanhecer", name: "Escola Amanhecer", type: "escola", x: -70, z: 165, width: 40, depth: 30, floors: 2, areaM2: 2400, peakKw: 140 },
  { id: "mercado-municipal", name: "Mercado Municipal", type: "comercial", x: 10, z: 165, width: 42, depth: 32, floors: 2, areaM2: 2688, peakKw: 260 },
  { id: "res-acacia", name: "Residencial Acácia", type: "residencial", x: 95, z: 165, width: 26, depth: 22, floors: 10, areaM2: 5720, peakKw: 260 },
  { id: "clinica-sul", name: "Clínica Sul", type: "hospital", x: 160, z: 165, width: 34, depth: 26, floors: 5, areaM2: 4420, peakKw: 480 },
];

function buildCityData(): CityData {
  const buildings: Building[] = SPECS.map((spec) => {
    const rng = mulberry32(hashSeed(spec.id));
    const consShape = CONSUMPTION_SHAPE[spec.type];
    const occShape = OCCUPANCY_SHAPE[spec.type];
    const consumptionKwh = consShape.map(
      (f) => Math.round(spec.peakKw * f * (0.92 + rng() * 0.16)),
    );
    const occupancyPct = occShape.map((p) =>
      Math.min(100, Math.max(0, Math.round(p * (0.94 + rng() * 0.12)))),
    );
    const building = { ...spec, consumptionKwh, occupancyPct };
    // Fail-closed: se a geração produzir dado inválido, o schema rejeita
    // e o app mostra estado de erro em vez de renderizar dado quebrado.
    return BuildingSchema.parse(building);
  });
  return CityDataSchema.parse({
    district: "Distrito do Carmo",
    city: "Cidade de Exemplo (fictícia)",
    note: "Dados de exemplo (fictícios) gerados por curvas-tipo documentadas — não são medições reais.",
    buildings,
  });
}

/** Conjunto de dados da cidade (validado por schema na carga). */
export const CITY_DATA: CityData = buildCityData();
