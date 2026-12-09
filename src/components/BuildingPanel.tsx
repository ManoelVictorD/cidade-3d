// Painel lateral: detalhe do prédio selecionado (ou instrução de uso).
import { CITY_DATA, BUILDING_TYPE_LABELS } from "../lib/data";
import {
  consumptionAt,
  consumptionClass,
  formatHour,
  formatKw,
  formatKwh,
  formatPct,
  occupancyAt,
} from "../lib/model";
import { useCityStore } from "../lib/store";
import HourlyChart from "./HourlyChart";

const CLASS_TEXT: Record<string, string> = {
  baixo: "Consumo bem abaixo da média da cidade nesta hora.",
  "na média": "Consumo próximo da média da cidade nesta hora.",
  alto: "Consumo acima da média da cidade nesta hora — vale investigar.",
  "crítico": "Consumo muito acima da média da cidade nesta hora — prioridade de investigação.",
};

export default function BuildingPanel() {
  const hour = useCityStore((s) => s.hour);
  const selectedId = useCityStore((s) => s.selectedId);
  const select = useCityStore((s) => s.select);
  const encoding = useCityStore((s) => s.encoding);

  const building = CITY_DATA.buildings.find((b) => b.id === selectedId) ?? null;

  if (!building) {
    return (
      <section className="panel" aria-label="Detalhe do prédio">
        <h2>Nenhum prédio selecionado</h2>
        <p className="panel-sub">
          Clique num prédio da cidade 3D (ou numa linha da tabela) para ver o consumo e a
          ocupação dele, hora a hora.
        </p>
        <p className="detail-empty">
          Altura = {encoding === "consumo" ? "consumo de energia" : "ocupação"}; cor ={" "}
          {encoding === "consumo" ? "ocupação" : "consumo de energia"}. Use o controle acima da
          cena para trocar o que a altura mostra.
        </p>
      </section>
    );
  }

  const kw = consumptionAt(building, hour);
  const occ = occupancyAt(building, hour);
  const meanKw =
    CITY_DATA.buildings.reduce((a, b) => a + consumptionAt(b, hour), 0) /
    CITY_DATA.buildings.length;
  const cls = consumptionClass(kw, meanKw);
  const dailyKwh = building.consumptionKwh.reduce((a, v) => a + v, 0);
  const peakHour = building.consumptionKwh.indexOf(Math.max(...building.consumptionKwh));

  return (
    <section className="panel" aria-label={`Detalhe de ${building.name}`}>
      <h2>{building.name}</h2>
      <p className="panel-sub">
        {BUILDING_TYPE_LABELS[building.type]} · {building.floors} andares ·{" "}
        {building.areaM2.toLocaleString("pt-BR")} m²
      </p>
      <p className={`verdict ${cls}`} role="status">
        Às {formatHour(hour)}: {formatKw(kw)} — {cls}. {CLASS_TEXT[cls]}
      </p>
      <dl className="detail-rows">
        <div>
          <dt>Consumo às {formatHour(hour)}</dt>
          <dd>{formatKw(kw)}</dd>
        </div>
        <div>
          <dt>Ocupação às {formatHour(hour)}</dt>
          <dd>{formatPct(occ)}</dd>
        </div>
        <div>
          <dt>Consumo no dia</dt>
          <dd>{formatKwh(dailyKwh)}</dd>
        </div>
        <div>
          <dt>Pico do dia</dt>
          <dd>
            {formatKw(Math.max(...building.consumptionKwh))} às {formatHour(peakHour)}
          </dd>
        </div>
        <div>
          <dt>Média da cidade às {formatHour(hour)}</dt>
          <dd>{formatKw(meanKw)}</dd>
        </div>
        <div>
          <dt>Consumo por m² (dia)</dt>
          <dd>{(dailyKwh / building.areaM2).toFixed(2)} kWh/m²</dd>
        </div>
      </dl>
      <h3 className="chart-title">Consumo e ocupação ao longo do dia</h3>
      <div className="chart-wrap">
        <HourlyChart building={building} hour={hour} />
      </div>
      <button type="button" className="btn" style={{ marginTop: 12 }} onClick={() => select(null)}>
        Limpar seleção
      </button>
    </section>
  );
}
