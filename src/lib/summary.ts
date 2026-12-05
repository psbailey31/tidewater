/* Plain-English chart summaries, worked out from the numbers. No AI, no network:
   the same data always gives the same sentence. */

export type SummaryOptions = {
  /** What the numbers are, such as "Runs per hour". Starts the sentence. */
  name?: string;
  /** Name of each point, such as dates or hours. */
  pointLabels?: string[];
  format?: (v: number) => string;
  locale?: string;
};

const GENERIC = /^(line|area|bar|tide|stacked bar|chart)( chart)?$/i;
const fmtDefault = (v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1));
const pct = (r: number) => `${Math.abs(r * 100) >= 10 ? Math.round(Math.abs(r * 100)) : Math.abs(r * 100).toFixed(1).replace(/\.0$/, "")}%`;

function subject(name?: string) {
  return !name || GENERIC.test(name.trim()) ? "The values" : name.trim();
}
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** The facts behind a summary, for building your own sentence. */
export function seriesStats(data: number[]) {
  const n = data.length;
  const first = data[0] ?? 0, last = data[n - 1] ?? 0;
  let maxI = 0, minI = 0;
  data.forEach((v, i) => { if (v > data[maxI]) maxI = i; if (v < data[minI]) minI = i; });
  const mean = n ? data.reduce((a, b) => a + b, 0) / n : 0;
  // Least-squares slope, as the change it implies over the whole series.
  const mx = (n - 1) / 2;
  let num = 0, den = 0;
  data.forEach((v, i) => { num += (i - mx) * (v - mean); den += (i - mx) ** 2; });
  const fitted = den ? (num / den) * (n - 1) : 0;
  const trend = mean ? fitted / Math.abs(mean) : 0;
  const change = first ? (last - first) / Math.abs(first) : last ? Infinity : 0;
  // Outliers by median absolute deviation, robust to the spike itself.
  const med = median(data);
  const mad = median(data.map((v) => Math.abs(v - med))) || 0;
  const outliers = mad ? data.map((v, i) => ({ i, z: (0.6745 * (v - med)) / mad })).filter((o) => Math.abs(o.z) > 3.5) : [];
  // How many points at the end moved the same way.
  let streak = 0;
  const dir = Math.sign(last - (data[n - 2] ?? last));
  for (let i = n - 1; i > 0 && dir && Math.sign(data[i] - data[i - 1]) === dir; i--) streak++;
  return { n, first, last, min: data[minI], minI, max: data[maxI], maxI, mean, trend, change, outliers, streak, streakDir: dir };
}

/**
 * One or two sentences on a series: overall direction, the peak and low, unusual points and a recent run.
 * "Runs per hour rose 18% from 212 to 250, peaking at 412 on Tue. Unusual: a spike on Thu (980)."
 */
export function describeSeries(data: number[], { name, pointLabels, format = fmtDefault }: SummaryOptions = {}) {
  const at = (i: number) => pointLabels?.[i] ?? `point ${i + 1}`;
  const who = subject(name);
  if (!data.length) return `${who}: no data.`;
  if (data.length === 1) return `${who}: ${format(data[0])} (${at(0)}).`;
  const s = seriesStats(data);
  const flat = Math.abs(s.trend) < 0.05 && (s.max - s.min) <= Math.abs(s.mean) * 0.15;
  const parts: string[] = [];
  if (flat) parts.push(`${who} held steady around ${format(Math.abs(s.mean) >= 100 ? Math.round(s.mean) : Math.round(s.mean * 10) / 10)}`);
  else if (!Number.isFinite(s.change)) parts.push(`${who} rose from 0 to ${format(s.last)}`);
  else if (Math.abs(s.change) < 0.02 && Math.abs(s.trend) >= 0.05) parts.push(`${who} ended where it started, at ${format(s.last)}, after ${s.trend > 0 ? "rising" : "falling"} in between`);
  else if (Math.abs(s.change) < 0.02) parts.push(`${who} ended level at ${format(s.last)}`);
  else parts.push(`${who} ${s.change > 0 ? "rose" : "fell"} ${pct(s.change)} from ${format(s.first)} to ${format(s.last)}`);
  if (!flat) {
    // Skip an extreme the first clause already names: a rise starts at its low and ends at its peak.
    const rising = s.last > s.first, falling = s.last < s.first;
    const peakNamed = (rising && s.maxI === s.n - 1) || (falling && s.maxI === 0) || s.max === (rising ? s.last : s.first);
    const lowNamed = (rising && s.minI === 0) || (falling && s.minI === s.n - 1) || s.min === (rising ? s.first : s.last);
    const extra: string[] = [];
    if (!peakNamed) extra.push(`peaking at ${format(s.max)} on ${at(s.maxI)}`);
    if (!lowNamed) extra.push(`lowest at ${format(s.min)} on ${at(s.minI)}`);
    if (extra.length) parts[0] += `, ${extra.slice(0, 2).join(" and ")}`;
  }
  let text = `${parts[0]}.`;
  const odd = s.outliers.slice(0, 2).map((o) => `a ${o.z > 0 ? "spike" : "dip"} on ${at(o.i)} (${format(data[o.i])})`);
  if (odd.length) text += ` Unusual: ${odd.join(" and ")}.`;
  if (s.streak >= 3 && s.n >= 6) text += ` It has ${s.streakDir > 0 ? "risen" : "fallen"} for the last ${s.streak} points.`;
  return text;
}

/** Summary for several series on one chart: which is highest, and how each moved. */
export function describeSeriesGroup(series: { label: string; data: number[] }[], { name, format = fmtDefault }: SummaryOptions = {}) {
  if (!series.length) return `${subject(name)}: no data.`;
  const totals = series.map((s) => s.data.reduce((a, b) => a + b, 0));
  const lead = totals.indexOf(Math.max(...totals));
  const moves = series.map((s) => {
    const st = seriesStats(s.data);
    if (s.data.length < 2) return `${s.label} ${format(st.last)}`;
    if (Math.abs(st.change) < 0.02 || !Number.isFinite(st.change)) return `${s.label} level at ${format(st.last)}`;
    return `${s.label} ${st.change > 0 ? "up" : "down"} ${pct(st.change)} to ${format(st.last)}`;
  });
  const head = series.length > 1 ? `${subject(name)}: ${series[lead].label} is highest overall. ` : `${subject(name)}: `;
  return `${head}${moves.join("; ")}.`;
}

/** Summary for parts of a whole (Donut, stacked bars): the largest share and how many parts. */
export function describeParts(parts: { label: string; value: number }[], { name, format = fmtDefault }: SummaryOptions = {}) {
  const total = parts.reduce((a, p) => a + p.value, 0);
  if (!total) return `${subject(name)}: nothing to show.`;
  const sorted = [...parts].sort((a, b) => b.value - a.value);
  const share = (p: { value: number }) => pct(p.value / total);
  const second = sorted[1] ? `, then ${sorted[1].label} at ${share(sorted[1])}` : "";
  return `${subject(name)}: ${sorted[0].label} is the largest share at ${share(sorted[0])} (${format(sorted[0].value)} of ${format(total)})${second}.`;
}
