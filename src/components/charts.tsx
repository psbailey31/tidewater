/* Dependency-free SVG charts. All colours come from CSS variables. */
const W = 480, H = 200, P = { l: 28, r: 8, t: 10, b: 22 };

const scale = (data: number[], h = H - P.t - P.b) => {
  const max = Math.max(...data, 1);
  return data.map((v) => (v / max) * h);
};
const x = (i: number, n: number) => P.l + (i / Math.max(n - 1, 1)) * (W - P.l - P.r);

function Axes({ n, labels }: { n: number; labels?: string[] }) {
  return (
    <g>
      {[0, 0.5, 1].map((f) => {
        const y = P.t + (1 - f) * (H - P.t - P.b);
        return <line key={f} className="tw-grid" x1={P.l} x2={W - P.r} y1={y} y2={y} />;
      })}
      {labels?.map((l, i) => (
        <text key={i} x={x(i * Math.floor(n / (labels.length - 1 || 1)), n)} y={H - 6} textAnchor="middle">{l}</text>
      ))}
    </g>
  );
}

const linePath = (data: number[]) => {
  const ys = scale(data).map((v) => H - P.b - v);
  return ys.map((y, i) => `${i ? "L" : "M"}${x(i, data.length).toFixed(1)},${y.toFixed(1)}`).join(" ");
};

export function LineChart({ data, labels }: { data: number[]; labels?: string[] }) {
  return (
    <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Line chart">
      <Axes n={data.length} labels={labels} />
      <path d={linePath(data)} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

export function AreaChart({ data, labels }: { data: number[]; labels?: string[] }) {
  const d = linePath(data);
  const last = x(data.length - 1, data.length), first = x(0, data.length);
  return (
    <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Area chart">
      <defs>
        <linearGradient id="tw-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".45" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <Axes n={data.length} labels={labels} />
      <path d={`${d} L${last},${H - P.b} L${first},${H - P.b} Z`} fill="url(#tw-area)" />
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth={2} />
    </svg>
  );
}

export function BarChart({ data, labels, highlight }: { data: number[]; labels?: string[]; highlight?: number }) {
  const hs = scale(data);
  const bw = ((W - P.l - P.r) / data.length) * 0.62;
  return (
    <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Bar chart">
      <Axes n={data.length} labels={labels} />
      {hs.map((h, i) => (
        <rect key={i} x={x(i, data.length) - bw / 2} y={H - P.b - h} width={bw} height={h} rx={3}
          fill="var(--accent)" opacity={highlight === undefined || highlight === i ? 1 : 0.35} />
      ))}
    </svg>
  );
}

/** "Tide" chart: dense columns with a mirrored faded reflection, my take on a skyline. */
export function TideChart({ data, labels }: { data: number[]; labels?: string[] }) {
  const base = P.t + (H - P.t - P.b) * 0.68;
  const hs = scale(data, (H - P.t - P.b) * 0.68);
  const bw = ((W - P.l - P.r) / data.length) * 0.7;
  return (
    <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Tide chart">
      <defs>
        <linearGradient id="tw-ref" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".35" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line className="tw-grid" x1={P.l} x2={W - P.r} y1={base} y2={base} />
      {hs.map((h, i) => (
        <g key={i}>
          <rect x={x(i, data.length) - bw / 2} y={base - h} width={bw} height={h} rx={bw / 2} fill="var(--accent)" />
          <rect x={x(i, data.length) - bw / 2} y={base + 3} width={bw} height={h * 0.45} rx={bw / 2} fill="url(#tw-ref)" />
        </g>
      ))}
      {labels?.map((l, i) => (
        <text key={i} x={x(i * Math.floor(data.length / (labels.length - 1 || 1)), data.length)} y={H - 6} textAnchor="middle">{l}</text>
      ))}
    </svg>
  );
}

export function Donut({ parts, size = 140 }: { parts: { label: string; value: number; color: string }[]; size?: number }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const r = 52, c = 2 * Math.PI * r;
  let off = 0;
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" role="img" aria-label="Donut chart">
      <g transform="rotate(-90 70 70)">
        {parts.map((p) => {
          const len = (p.value / total) * c;
          const el = (
            <circle key={p.label} cx="70" cy="70" r={r} fill="none" stroke={p.color} strokeWidth="16"
              strokeDasharray={`${Math.max(len - 2, 0)} ${c}`} strokeDashoffset={-off} />
          );
          off += len;
          return el;
        })}
      </g>
      <text x="70" y="74" textAnchor="middle" style={{ fontSize: 20, fill: "var(--text)", fontFamily: "var(--font)" }}>{total}</text>
    </svg>
  );
}

export function Sparkline({ data, width = 96, height = 28 }: { data: number[]; width?: number; height?: number }) {
  const max = Math.max(...data, 1), min = Math.min(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * width},${height - ((v - min) / (max - min || 1)) * (height - 4) - 2}`);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline points={pts.join(" ")} fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
