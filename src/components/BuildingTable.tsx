// Tabela acessível com os mesmos dados da cena 3D (alternativa em texto —
// WCAG: todo gráfico 3D precisa de equivalente legível).
import { CITY_DATA, BUILDING_TYPE_LABELS } from "../lib/data";
import {
  consumptionAt,
  filterBuildings,
  formatHour,
  formatKw,
  formatPct,
  occupancyAt,
} from "../lib/model";
import { useCityStore } from "../lib/store";

export default function BuildingTable() {
  const hour = useCityStore((s) => s.hour);
  const typeFilter = useCityStore((s) => s.typeFilter);
  const query = useCityStore((s) => s.query);
  const onlyAboveMean = useCityStore((s) => s.onlyAboveMean);
  const selectedId = useCityStore((s) => s.selectedId);
  const select = useCityStore((s) => s.select);

  const rows = filterBuildings(
    CITY_DATA.buildings,
    { types: typeFilter, query, onlyAboveMean },
    hour,
  );

  return (
    <section className="table-card" aria-label="Tabela de prédios">
      <div className="table-head">
        <h2>
          Prédios — {formatHour(hour)} ({rows.length} de {CITY_DATA.buildings.length})
        </h2>
        <span style={{ fontSize: 13, color: "var(--cidade-muted)" }}>
          Clique numa linha para ver o detalhe no painel lateral.
        </span>
      </div>
      <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <th scope="col">Prédio</th>
              <th scope="col">Tipo</th>
              <th scope="col">Andares</th>
              <th scope="col" className="num">
                Área (m²)
              </th>
              <th scope="col" className="num">
                Consumo {formatHour(hour)}
              </th>
              <th scope="col" className="num">
                Ocupação {formatHour(hour)}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr
                key={b.id}
                className={selectedId === b.id ? "selected" : ""}
                onClick={() => select(b.id)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    select(b.id);
                  }
                }}
              >
                <td>{b.name}</td>
                <td>{BUILDING_TYPE_LABELS[b.type]}</td>
                <td>{b.floors}</td>
                <td className="num">{b.areaM2.toLocaleString("pt-BR")}</td>
                <td className="num">{formatKw(consumptionAt(b, hour))}</td>
                <td className="num">{formatPct(occupancyAt(b, hour))}</td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", color: "var(--cidade-muted)" }}>
                  Nenhum prédio corresponde aos filtros. Limpe a busca ou os tipos.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
