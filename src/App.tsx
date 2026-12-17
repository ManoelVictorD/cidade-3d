// Cidade 3D — Gêmeo digital de energia e ocupação.
//
// Dor: gestor não entende consumo de energia e ocupação olhando tabela por
// prédio. Aqui a cidade É a interface: altura e cor de cada prédio mostram
// os dois indicadores, o slider de 24h mostra a cidade "respirando" e o
// ciclo dia/noite mostra quando cada prédio acende e apaga.

import { useEffect } from "react";
import CityScene from "./components/CityScene";
import BuildingPanel from "./components/BuildingPanel";
import BuildingTable from "./components/BuildingTable";
import { BUILDING_TYPES, BUILDING_TYPE_LABELS, CITY_DATA } from "./lib/data";
import {
  computeKpis,
  filterBuildings,
  formatHour,
  formatKw,
  formatKwh,
  formatPct,
  isNight,
  periodLabel,
} from "./lib/model";
import { useCityStore } from "./lib/store";

export default function App() {
  const hour = useCityStore((s) => s.hour);
  const setHour = useCityStore((s) => s.setHour);
  const playing = useCityStore((s) => s.playing);
  const togglePlaying = useCityStore((s) => s.togglePlaying);
  const encoding = useCityStore((s) => s.encoding);
  const setEncoding = useCityStore((s) => s.setEncoding);
  const nightMode = useCityStore((s) => s.nightMode);
  const setNightMode = useCityStore((s) => s.setNightMode);
  const typeFilter = useCityStore((s) => s.typeFilter);
  const toggleType = useCityStore((s) => s.toggleType);
  const clearTypeFilter = useCityStore((s) => s.clearTypeFilter);
  const query = useCityStore((s) => s.query);
  const setQuery = useCityStore((s) => s.setQuery);
  const onlyAboveMean = useCityStore((s) => s.onlyAboveMean);
  const setOnlyAboveMean = useCityStore((s) => s.setOnlyAboveMean);
  const showTable = useCityStore((s) => s.showTable);
  const toggleTable = useCityStore((s) => s.toggleTable);
  const setCameraPreset = useCityStore((s) => s.setCameraPreset);

  // Reprodução do dia: avança 1h a cada 1,4 s.
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      useCityStore.setState((s) => ({ hour: (s.hour + 1) % 24 }));
    }, 1400);
    return () => window.clearInterval(id);
  }, [playing]);

  const filtrados = filterBuildings(CITY_DATA.buildings, { types: typeFilter, query, onlyAboveMean }, hour);
  const night = nightMode === "auto" ? isNight(hour) : nightMode === "noite";
  const kpis = computeKpis(CITY_DATA.buildings, hour);

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="header-eyebrow">Gêmeo digital · Energia &amp; Ocupação</div>
          <h1>
            Cidade 3D <span className="accent">— o bairro que respira</span>
          </h1>
          <p className="header-sub">
            {CITY_DATA.district}: altura e cor de cada prédio mostram consumo de energia e
            ocupação. Arraste o slider de 24h e veja a cidade acordar, trabalhar e apagar as
            luzes — sem abrir uma planilha.
          </p>
          <div className="header-badges">
            <span className="badge">
              <span className="dot" aria-hidden="true" />
              Dados de exemplo (fictícios)
            </span>
            <span className="badge">{CITY_DATA.buildings.length} prédios</span>
            <span className="badge">
              {night ? "Noite" : "Dia"} · {periodLabel(hour)}
            </span>
          </div>
        </div>
      </header>

      <main className="main">
        <section className="kpis" aria-label="Indicadores da cidade">
          <div className="kpi">
            <div className="kpi-label">Consumo total · {formatHour(hour)}</div>
            <div className="kpi-value">
              {kpis.totalKw.toLocaleString("pt-BR")} <span className="unit">kW</span>
            </div>
            <div className="kpi-sub">soma dos {CITY_DATA.buildings.length} prédios</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Ocupação média</div>
            <div className="kpi-value">
              {formatPct(kpis.meanOccupancy)}
            </div>
            <div className="kpi-sub">média dos prédios às {formatHour(hour)}</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Maior consumo · {formatHour(hour)}</div>
            <div className="kpi-value" style={{ fontSize: 20 }}>
              {kpis.peakBuilding ? kpis.peakBuilding.name : "—"}
            </div>
            <div className="kpi-sub">
              {kpis.peakBuilding ? formatKw(kpis.peakBuilding.consumptionKwh[hour] ?? 0) : "—"}
            </div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Pico do dia</div>
            <div className="kpi-value">
              {formatHour(kpis.peakHour)} <span className="unit">· {formatKw(kpis.peakHourTotalKw)}</span>
            </div>
            <div className="kpi-sub">hora de maior consumo da cidade</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Energia no dia</div>
            <div className="kpi-value">
              {Math.round(kpis.totalDailyKwh).toLocaleString("pt-BR")}{" "}
              <span className="unit">kWh</span>
            </div>
            <div className="kpi-sub">{kpis.aboveMeanCount} prédios acima da média agora</div>
          </div>
        </section>

        <section className="filters" aria-label="Filtros">
          <label className="search">
            <span className="group-label" style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--cidade-muted)" }}>
              Buscar
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nome do prédio ou tipo…"
              aria-label="Buscar prédio por nome ou tipo"
              maxLength={80}
            />
          </label>
          <div className="type-chips" role="group" aria-label="Filtrar por tipo de prédio">
            {BUILDING_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                className="chip"
                aria-pressed={typeFilter.has(t)}
                onClick={() => toggleType(t)}
              >
                {BUILDING_TYPE_LABELS[t]}
              </button>
            ))}
            {typeFilter.size > 0 ? (
              <button type="button" className="chip" onClick={clearTypeFilter}>
                Limpar tipos ✕
              </button>
            ) : null}
          </div>
          <label className="checkline">
            <input
              type="checkbox"
              checked={onlyAboveMean}
              onChange={(e) => setOnlyAboveMean(e.target.checked)}
            />
            Só acima da média
          </label>
        </section>

        {filtrados.length === 0 ? (
          <section className="panel" data-estado="vazio" role="status" aria-label="Nenhum prédio no filtro">
            <h2>Nenhum prédio corresponde a esse filtro</h2>
            <p className="panel-sub">
              A cidade continua aqui — só o filtro escondeu todos os prédios. Limpe a busca ou os
              tipos para voltar a ver o bairro inteiro.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => { setQuery(""); clearTypeFilter(); setOnlyAboveMean(false); }}>
              Limpar filtros e ver a cidade
            </button>
          </section>
        ) : null}

        <div className="workspace">
          <section className="scene-card" aria-label="Cidade 3D">
            <div className="scene-toolbar">
              <div className="group">
                <span className="group-label">Altura mostra</span>
                <div className="seg" role="group" aria-label="O que a altura do prédio mostra">
                  <button
                    type="button"
                    aria-pressed={encoding === "consumo"}
                    onClick={() => setEncoding("consumo")}
                  >
                    Consumo
                  </button>
                  <button
                    type="button"
                    aria-pressed={encoding === "ocupacao"}
                    onClick={() => setEncoding("ocupacao")}
                  >
                    Ocupação
                  </button>
                </div>
              </div>
              <div className="group">
                <span className="group-label">Céu</span>
                <div className="seg" role="group" aria-label="Modo dia ou noite">
                  <button
                    type="button"
                    aria-pressed={nightMode === "auto"}
                    onClick={() => setNightMode("auto")}
                  >
                    Automático
                  </button>
                  <button
                    type="button"
                    aria-pressed={nightMode === "dia"}
                    onClick={() => setNightMode("dia")}
                  >
                    Dia
                  </button>
                  <button
                    type="button"
                    aria-pressed={nightMode === "noite"}
                    onClick={() => setNightMode("noite")}
                  >
                    Noite
                  </button>
                </div>
              </div>
              <div className="group">
                <span className="group-label">Câmera</span>
                <div className="seg" role="group" aria-label="Posição da câmera">
                  <button type="button" onClick={() => setCameraPreset("aerea")}>
                    Aérea
                  </button>
                  <button type="button" onClick={() => setCameraPreset("rua")}>
                    Rua
                  </button>
                  <button type="button" onClick={() => setCameraPreset("topo")}>
                    Topo
                  </button>
                </div>
              </div>
            </div>

            <div style={{ position: "relative" }}>
              <CityScene />
            </div>

            <div className="hour-bar">
              <div className="hour-row">
                <button
                  type="button"
                  className="play-btn"
                  onClick={togglePlaying}
                  aria-label={playing ? "Pausar o dia" : "Reproduzir o dia (avança 1 hora por vez)"}
                  aria-pressed={playing}
                >
                  {playing ? "❚❚" : "▶"}
                </button>
                <input
                  type="range"
                  min={0}
                  max={23}
                  step={1}
                  value={hour}
                  onChange={(e) => setHour(Number(e.target.value))}
                  aria-label="Hora do dia (0 a 23)"
                  aria-valuetext={`${formatHour(hour)} — ${periodLabel(hour)}`}
                />
                <span className="hour-display" aria-live="polite">
                  {formatHour(hour)}
                </span>
              </div>
              <div className="hour-ticks" aria-hidden="true">
                <span>00h</span>
                <span>06h</span>
                <span>12h</span>
                <span>18h</span>
                <span>23h</span>
              </div>
            </div>

            <div className="legend">
              <span className="legend-title">Como ler a cidade</span>
              <span className="legend-scale">
                <span>{encoding === "consumo" ? "Ocupação" : "Consumo"}:</span>
                <span className="legend-gradient" aria-hidden="true" />
                <span>baixa → alta</span>
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: "#94a3b8" }} /> vazio / baixo
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: "#facc15" }} /> médio
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: "#f97316" }} /> alto
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: "#dc2626" }} /> crítico
              </span>
              <span className="legend-item">
                Altura = {encoding === "consumo" ? "consumo (kW)" : "ocupação (%)"} · prédio
                esmaecido = fora do filtro
              </span>
            </div>
          </section>

          <aside className="side">
            <BuildingPanel />
            <section className="panel" aria-label="Como usar">
              <h2>Como usar</h2>
              <p className="panel-sub" style={{ marginBottom: 0 }}>
                1. Arraste o slider (ou aperte ▶) e observe a cidade respirar ao longo do dia.{" "}
                2. Um prédio alto e vermelho é um consumo anômalo naquela hora. 3. Clique nele
                para ver o detalhe hora a hora. 4. Troque o que a altura mostra no controle
                acima da cena. 5. A tabela abaixo tem os mesmos dados em texto.
              </p>
            </section>
          </aside>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button type="button" className="btn btn-primary" onClick={toggleTable} aria-expanded={showTable}>
            {showTable ? "Ocultar tabela de prédios" : "Ver tabela de prédios (mesmos dados, em texto)"}
          </button>
          <span style={{ fontSize: 13, color: "var(--cidade-muted)" }}>
            Consumo do dia: {formatKwh(kpis.totalDailyKwh)} · pico às {formatHour(kpis.peakHour)}
          </span>
        </div>

        {showTable ? <BuildingTable /> : null}
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <strong>Cidade 3D</strong> — gêmeo digital de energia e ocupação.{" "}
          <strong>Dados de exemplo (fictícios)</strong>, gerados por curvas-tipo documentadas no
          README e em <code>src/lib/data.ts</code> — não são medições reais de nenhum prédio. O
          projeto não coleta dado pessoal, não usa cookie e não chama nenhuma API externa: tudo
          roda no seu navegador. Veja os limites honestos no README.
        </div>
      </footer>
    </div>
  );
}
