// Estado central do Cidade 3D (Zustand — mesmo padrão do WareTrack:
// simulação → store única → HUD + cena 3D leem do mesmo lugar).
import { create } from "zustand";
import type { BuildingType } from "./data";
import { normalizeHour } from "./model";

export type EncodingMode = "consumo" | "ocupacao";
// Altura codifica o modo escolhido; a cor codifica sempre o outro.
export type NightMode = "auto" | "dia" | "noite";
export type CameraPreset = "aerea" | "rua" | "topo";

interface CityState {
  hour: number;
  playing: boolean;
  encoding: EncodingMode;
  nightMode: NightMode;
  selectedId: string | null;
  typeFilter: ReadonlySet<BuildingType>;
  query: string;
  onlyAboveMean: boolean;
  showTable: boolean;
  cameraPreset: CameraPreset;
  cameraPresetNonce: number;
  setHour: (hour: number) => void;
  togglePlaying: () => void;
  setEncoding: (mode: EncodingMode) => void;
  setNightMode: (mode: NightMode) => void;
  select: (id: string | null) => void;
  toggleType: (type: BuildingType) => void;
  clearTypeFilter: () => void;
  setQuery: (query: string) => void;
  setOnlyAboveMean: (value: boolean) => void;
  toggleTable: () => void;
  setCameraPreset: (preset: CameraPreset) => void;
}

export const useCityStore = create<CityState>()((set) => ({
  hour: 12,
  playing: false,
  encoding: "consumo",
  nightMode: "auto",
  selectedId: null,
  typeFilter: new Set(),
  query: "",
  onlyAboveMean: false,
  showTable: false,
  cameraPreset: "aerea",
  cameraPresetNonce: 0,
  setHour: (hour) => set({ hour: normalizeHour(hour) }),
  togglePlaying: () => set((s) => ({ playing: !s.playing })),
  setEncoding: (encoding) => set({ encoding }),
  setNightMode: (nightMode) => set({ nightMode }),
  select: (selectedId) => set({ selectedId }),
  toggleType: (type) =>
    set((s) => {
      const next = new Set(s.typeFilter);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return { typeFilter: next };
    }),
  clearTypeFilter: () => set({ typeFilter: new Set() }),
  setQuery: (query) => set({ query: query.slice(0, 80) }),
  setOnlyAboveMean: (onlyAboveMean) => set({ onlyAboveMean }),
  toggleTable: () => set((s) => ({ showTable: !s.showTable })),
  setCameraPreset: (cameraPreset) =>
    set((s) => ({ cameraPreset, cameraPresetNonce: s.cameraPresetNonce + 1 })),
}));
