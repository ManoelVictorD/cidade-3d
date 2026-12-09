// Gráfico horário em SVG puro (sem dependência de chart lib): consumo e
// ocupação do prédio ao longo das 24h, com marcador na hora atual.
import { formatHour, formatKw, formatPct } from "../lib/model";
import type { Building } from "../lib/data";

interface Props {
  building: Building;
  hour: number;
}

const W = 300;
const H = 120;
const PAD = { l: 8, r: 8, t: 10, b: 18 };

function points(values: readonly number[], max: number): string {
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  return values
    .map((v, i) => {
      const x = PAD.l + (i / 23) * iw;
      const y = PAD.t + ih - (Math.min(max, Math.max(0, v)) / max) * ih;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export default function HourlyChart({ building, hour }: Props) {
  const maxKw = Math.max(...building.consumptionKwh, 1);
  const consPath = points(building.consumptionKwh, maxKw);
  const occPath = points(building.occupancyPct, 100);
  const markerX = PAD.l + (hour / 23) * (W - PAD.l - PAD.r);
  const kwNow = building.consumptionKwh[hour] ?? 0;
  const occNow = building.occupancyPct[hour] ?? 0;
  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={`Consumo e ocupação de ${building.name} ao longo do dia. Às ${formatHour(hour)}: ${formatKw(kwNow)}, ocupação ${formatPct(occNow)}.`}
      >
        {[0, 6, 12, 18, 23].map((h) => (
          <g key={h}>
            <line
              x1={PAD.l + (h / 23) * (W - PAD.l - PAD.r)}
              y1={PAD.t}
              x2={PAD.l + (h / 23) * (W - PAD.l - PAD.r)}
              y2={H - PAD.b}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
            <text
              x={PAD.l + (h / 23) * (W - PAD.l - PAD.r)}
              y={H - 4}
              fontSize="9"
              fill="#64748b"
              textAnchor="middle"
            >
              {String(h).padStart(2, "0")}h
            </text>
          </g>
        ))}
        <path d={occPath} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d={consPath} fill="none" stroke="#111827" strokeWidth="2" />
        <line x1={markerX} y1={PAD.t} x2={markerX} y2={H - PAD.b} stroke="#facc15" strokeWidth="2" />
        <circle
          cx={markerX}
          cy={PAD.t + (H - PAD.t - PAD.b) - (Math.min(maxKw, kwNow) / maxKw) * (H - PAD.t - PAD.b)}
          r="4"
          fill="#facc15"
          stroke="#111827"
          strokeWidth="1.5"
        />
      </svg>
      <div className="chart-legend">
        <span>
          <span className="swatch-line" style={{ background: "#111827" }} />
          Consumo (kW)
        </span>
        <span>
          <span className="swatch-line" style={{ background: "#94a3b8" }} />
          Ocupação (%)
        </span>
        <span>
          <span className="swatch-line" style={{ background: "#facc15" }} />
          Hora atual
        </span>
      </div>
    </div>
  );
}
