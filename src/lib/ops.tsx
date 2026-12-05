import { useId, useMemo, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Badge, Button, Field, Input } from "./core";
import { Icon } from "./icons";
import { describeCron, nextCronRuns, parseCron } from "./cron";
import { formatDate, formatDuration } from "./format";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");

/* ---------- CronBuilder ---------- */

const CRON_FIELDS = ["Minute", "Hour", "Day of month", "Month", "Day of week"] as const;
/** Ready-made schedules shown as buttons above the fields. */
export const CRON_PRESETS: { label: string; value: string }[] = [
  { label: "Every 5 minutes", value: "*/5 * * * *" },
  { label: "Hourly", value: "0 * * * *" },
  { label: "Daily at 09:00", value: "0 9 * * *" },
  { label: "Weekdays at 09:00", value: "0 9 * * 1-5" },
  { label: "Weekly on Monday", value: "0 9 * * 1" },
  { label: "Monthly on the 1st", value: "0 9 1 * *" },
];

/**
 * Builds a five-field cron expression and reads it back in words ("At 09:00, on weekdays") with the next run times.
 * Controlled: `value` is the expression and `onChange` receives the new one. An invalid expression is still passed on
 * while the user types, so check it with `parseCron(value).ok` before saving.
 */
export function CronBuilder({ value, onChange, label = "Schedule", runs = 3, presets = CRON_PRESETS, now }: {
  /** The cron expression, for example `0 9 * * 1-5`. */
  value: string;
  onChange: (value: string) => void;
  label?: string;
  /** How many upcoming run times to list. 0 hides the list. */
  runs?: number;
  /** Buttons that fill in a whole expression. Pass `[]` for none. */
  presets?: { label: string; value: string }[];
  /** The time the upcoming runs are counted from. Defaults to the current time. */
  now?: Date;
}) {
  const id = useId();
  const parsed = useMemo(() => parseCron(value), [value]);
  const parts = value.trim().split(/\s+/);
  const five = parts.length === 5 && parts[0] !== "";
  const setPart = (i: number, text: string) => {
    const next = five ? [...parts] : ["*", "*", "*", "*", "*"];
    next[i] = text.replace(/\s+/g, "") || "*";
    onChange(next.join(" "));
  };
  const upcoming = useMemo(() => (parsed.ok && runs > 0 ? nextCronRuns(value, runs, now) : []), [parsed.ok, value, runs, now]);
  const words = describeCron(value);
  return (
    <div className="tw-cron" role="group" aria-label={label}>
      {presets.length > 0 && (
        <div className="tw-cron__presets">
          {presets.map((p) => (
            <Button key={p.value} size="sm" variant={p.value === value.trim().replace(/\s+/g, " ") ? "soft" : "default"} aria-pressed={p.value === value.trim().replace(/\s+/g, " ")}
              onClick={() => onChange(p.value)}>{p.label}</Button>
          ))}
        </div>
      )}
      <div className="tw-cron__fields">
        {CRON_FIELDS.map((name, i) => (
          <Field key={name} label={name}>
            {(fid) => <Input id={fid} className="tw-cron__field" spellCheck={false} autoComplete="off" value={five ? parts[i] : ""} invalid={!parsed.ok}
              onChange={(e) => setPart(i, e.target.value)} />}
          </Field>
        ))}
      </div>
      <Field label="Expression" hint="Minute, hour, day of month, month, day of week. Use * for any, 1-5 for a range, */15 for a step.">
        {(fid) => <Input id={fid} className="tw-cron__expr" spellCheck={false} autoComplete="off" value={value} invalid={!parsed.ok}
          aria-describedby={`${id}-words`} onChange={(e) => onChange(e.target.value)} />}
      </Field>
      <p id={`${id}-words`} className={cx("tw-cron__words", !parsed.ok && "is-bad")} role="status">
        {parsed.ok ? <><Icon name="clock" size={14} /> {words}</> : <><Icon name="x" size={14} /> {words}</>}
      </p>
      {upcoming.length > 0 && (
        <div className="tw-cron__next">
          <span className="tw-sub">Next runs</span>
          <ol>{upcoming.map((d) => <li key={+d}>{formatDate(d, "datetime")}</li>)}</ol>
        </div>
      )}
    </div>
  );
}

/* ---------- UptimeBar ---------- */

export type UptimeStatus = "up" | "degraded" | "down" | "unknown";
export type UptimeDay = {
  /** What the segment stands for, for example "3 Dec" or a Date. */
  date: Date | string;
  status: UptimeStatus;
  /** Percent available, 0 to 100. Used for the total; if left out, up counts as 100, degraded as 99 and down as 0. */
  uptime?: number;
  /** Shown in the tooltip and read out for days that are not up, for example "Database failover". */
  note?: string;
};
const STATUS_WORD: Record<UptimeStatus, string> = { up: "Operational", degraded: "Degraded", down: "Outage", unknown: "No data" };
const dayName = (d: Date | string) => (d instanceof Date ? formatDate(d, "short") : d);
const fallbackUptime = (s: UptimeStatus) => (s === "up" ? 100 : s === "degraded" ? 99 : s === "down" ? 0 : null);

/** Total uptime over the days that have data, as a percentage, or null when there is none. */
export function uptimePercent(days: UptimeDay[]): number | null {
  const v = days.map((d) => d.uptime ?? fallbackUptime(d.status)).filter((x): x is number => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

/**
 * One segment per day (or hour) showing whether a service was up. Status is shown by height as well as colour:
 * full for operational, shorter for degraded, short for an outage, and a dotted outline when there is no data.
 * Screen readers get a summary and a list of the days that were not operational.
 */
export function UptimeBar({ days, label = "Uptime", showTotal = true, decimals = 2 }: {
  days: UptimeDay[];
  label?: string;
  /** Show the total percentage above the bar and the date range below it. */
  showTotal?: boolean;
  decimals?: number;
}) {
  const total = uptimePercent(days);
  const bad = days.filter((d) => d.status === "down" || d.status === "degraded");
  const outages = days.filter((d) => d.status === "down").length;
  const summary = `${label}: ${total === null ? "no data" : `${total.toFixed(decimals)}% available`} over ${days.length} ${days.length === 1 ? "day" : "days"}, ${outages} ${outages === 1 ? "outage" : "outages"}, ${bad.length - outages} degraded`;
  return (
    <figure className="tw-uptime" aria-label={label}>
      {showTotal && (
        <div className="tw-uptime__head">
          <span className="tw-uptime__title">{label}</span>
          <span className="tw-uptime__total">{total === null ? "No data" : `${total.toFixed(decimals)}%`}</span>
        </div>
      )}
      <div className="tw-uptime__bar" role="img" aria-label={summary}>
        {days.map((d, i) => (
          <span key={i} className={`tw-uptime__seg tw-uptime__seg--${d.status}`}
            title={`${dayName(d.date)}: ${STATUS_WORD[d.status]}${d.uptime !== undefined ? ` (${d.uptime}%)` : ""}${d.note ? `. ${d.note}` : ""}`} />
        ))}
      </div>
      {showTotal && days.length > 0 && <div className="tw-uptime__axis tw-sub"><span>{dayName(days[0].date)}</span><span>{dayName(days[days.length - 1].date)}</span></div>}
      {bad.length > 0 && (
        <ul className="tw-sr">
          {bad.map((d, i) => <li key={i}>{dayName(d.date)}: {STATUS_WORD[d.status]}{d.note ? `. ${d.note}` : ""}</li>)}
        </ul>
      )}
    </figure>
  );
}

/* ---------- PipelineGraph ---------- */

export type PipelineStatus = "success" | "failed" | "running" | "queued" | "skipped";
export type PipelineStep = {
  id: string;
  name: string;
  status: PipelineStatus;
  /** How long it ran, in milliseconds. */
  duration?: number;
  /** Ids of the steps that must finish first. An arrow is drawn from each one. */
  deps?: string[];
};
const PIPE_W = 188, PIPE_H = 56, PIPE_GX = 56, PIPE_GY = 14, PIPE_PAD = 4;
const PIPE_WORD: Record<PipelineStatus, string> = { success: "passed", failed: "failed", running: "running", queued: "waiting", skipped: "skipped" };

function PipeGlyph({ status }: { status: PipelineStatus }) {
  const common = { width: 18, height: 18, viewBox: "0 0 18 18", "aria-hidden": true as const, className: `tw-pipe__glyph tw-pipe__glyph--${status}`, fill: "none", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (status === "success") return <svg {...common}><circle cx="9" cy="9" r="7.4" className="tw-pipe__fill" /><path d="M5.6 9.2l2.3 2.3 4.5-4.9" stroke="var(--surface)" /></svg>;
  if (status === "failed") return <svg {...common}><circle cx="9" cy="9" r="7.4" className="tw-pipe__fill" /><path d="M6.3 6.3l5.4 5.4M11.7 6.3l-5.4 5.4" stroke="var(--surface)" /></svg>;
  if (status === "running") return <svg {...common}><circle cx="9" cy="9" r="7" opacity=".25" /><path d="M9 2a7 7 0 0 1 7 7" className="tw-pipe__spin" /></svg>;
  if (status === "skipped") return <svg {...common}><circle cx="9" cy="9" r="7" /><path d="M5.8 9h6.4" /></svg>;
  return <svg {...common}><circle cx="9" cy="9" r="7" strokeDasharray="2.4 3" /></svg>;
}

/**
 * The steps of a run as boxes joined by arrows, left to right in the order they can run. Steps with no dependencies
 * are in the first column. Status is shown by shape (tick, cross, ring, dashed ring, dash) as well as colour.
 */
export function PipelineGraph({ steps, onStepClick, label = "Pipeline", selected }: {
  steps: PipelineStep[];
  /** Makes each step a button. Called with the step. */
  onStepClick?: (step: PipelineStep) => void;
  label?: string;
  /** Id of the step to mark as selected. */
  selected?: string;
}) {
  const layout = useMemo(() => {
    const byId = new Map(steps.map((s) => [s.id, s]));
    const depth = new Map<string, number>();
    const walk = (id: string, seen: string[]): number => {
      const known = depth.get(id);
      if (known !== undefined) return known;
      if (seen.includes(id)) return 0;
      const d = (byId.get(id)?.deps ?? []).filter((x) => byId.has(x)).reduce((m, x) => Math.max(m, walk(x, [...seen, id]) + 1), 0);
      depth.set(id, d);
      return d;
    };
    const cols: PipelineStep[][] = [];
    for (const s of steps) (cols[walk(s.id, [])] ??= []).push(s);
    const pos = new Map<string, { x: number; y: number }>();
    cols.forEach((col, ci) => (col ?? []).forEach((s, ri) => pos.set(s.id, { x: PIPE_PAD + ci * (PIPE_W + PIPE_GX), y: PIPE_PAD + ri * (PIPE_H + PIPE_GY) })));
    const rows = Math.max(1, ...Array.from(cols, (c) => c?.length ?? 0));
    const edges = steps.flatMap((s) => (s.deps ?? []).filter((d) => pos.has(d)).map((d) => ({ from: d, to: s.id })));
    return { pos, edges, byId, width: PIPE_PAD * 2 + cols.length * PIPE_W + Math.max(0, cols.length - 1) * PIPE_GX, height: PIPE_PAD * 2 + rows * PIPE_H + (rows - 1) * PIPE_GY };
  }, [steps]);
  const counts = (["failed", "running", "success", "queued", "skipped"] as const).map((k) => [k, steps.filter((s) => s.status === k).length] as const).filter(([, n]) => n > 0);
  return (
    <div className="tw-pipe" role="group" aria-label={`${label}: ${counts.map(([k, n]) => `${n} ${PIPE_WORD[k]}`).join(", ")}`}>
      <div className="tw-pipe__scroll">
        <div className="tw-pipe__canvas" style={{ width: layout.width, height: layout.height }}>
          <svg className="tw-pipe__edges" width={layout.width} height={layout.height} aria-hidden="true">
            {layout.edges.map((e) => {
              const a = layout.pos.get(e.from)!, b = layout.pos.get(e.to)!;
              const x1 = a.x + PIPE_W, y1 = a.y + PIPE_H / 2, x2 = b.x, y2 = b.y + PIPE_H / 2, mx = (x1 + x2) / 2;
              const dashed = layout.byId.get(e.to)?.status === "skipped" || layout.byId.get(e.to)?.status === "queued";
              return <path key={`${e.from}>${e.to}`} d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2 - 4} ${y2}`} className={cx("tw-pipe__edge", dashed && "is-dashed")} markerEnd="url(#tw-pipe-arrow)" />;
            })}
            <defs><marker id="tw-pipe-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1l6 3-6 3" className="tw-pipe__head" /></marker></defs>
          </svg>
          {steps.map((s) => {
            const p = layout.pos.get(s.id)!;
            const deps = (s.deps ?? []).map((d) => layout.byId.get(d)?.name).filter(Boolean);
            const name = `${s.name}: ${PIPE_WORD[s.status]}${s.duration !== undefined ? `, ${formatDuration(s.duration)}` : ""}${deps.length ? `, after ${deps.join(" and ")}` : ""}`;
            const body = (
              <>
                <PipeGlyph status={s.status} />
                <span className="tw-pipe__text"><span className="tw-pipe__name">{s.name}</span>
                  <span className="tw-sub">{PIPE_WORD[s.status]}{s.duration !== undefined ? ` · ${formatDuration(s.duration)}` : ""}</span></span>
              </>
            );
            const cls = cx("tw-pipe__node", `tw-pipe__node--${s.status}`, selected === s.id && "is-selected");
            const style = { left: p.x, top: p.y, width: PIPE_W, height: PIPE_H };
            return onStepClick
              ? <button key={s.id} type="button" className={cls} style={style} aria-label={name} aria-pressed={selected === undefined ? undefined : selected === s.id} onClick={() => onStepClick(s)}>{body}</button>
              : <div key={s.id} className={cls} style={style} role="group" aria-label={name}>{body}</div>;
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- SloBurnDown ---------- */

export type SloDay = {
  /** Requests, checks or minutes counted that day. */
  total: number;
  /** How many of them failed. */
  bad: number;
};
const SLO_W = 640, SLO_H = 240, SLO_L = 48, SLO_R = 16, SLO_T = 12, SLO_B = 30;

/**
 * Error-budget burn-down for a service-level objective. The budget is what the target allows to fail across the window
 * (for 99.9% over 30 days, 0.1% of the expected traffic). The line starts at 100% and falls as errors use it up; a dashed
 * diagonal shows an even burn, and a dashed continuation shows where today's pace ends.
 */
export function SloBurnDown({ days, target, windowDays = 30, label = "Error budget", height = SLO_H }: {
  /** One entry per elapsed day of the window, oldest first. */
  days: SloDay[];
  /** The objective as a percentage, for example 99.9. */
  target: number;
  /** Length of the SLO window in days. */
  windowDays?: number;
  label?: string;
  height?: number;
}) {
  const [active, setActive] = useState<number | null>(null);
  const model = useMemo(() => {
    const n = days.length;
    const avg = n ? days.reduce((a, d) => a + d.total, 0) / n : 0;
    const budget = Math.max((1 - target / 100) * avg * windowDays, 1e-9);
    let cum = 0;
    const remaining = days.map((d) => { cum += d.bad; return 1 - cum / budget; });
    const last = n ? remaining[n - 1] : 1;
    const slope = n ? (1 - last) / n : 0;
    const exhaust = slope > 0 && last > 0 ? n + last / slope : last <= 0 ? n : null;
    const used = 1 - last;
    const burn = n ? used / (n / windowDays) : 0;
    const state: "ok" | "warn" | "bad" = last <= 0 ? "bad" : exhaust !== null && exhaust <= windowDays ? "warn" : "ok";
    return { n, budget, remaining, last, exhaust, burn, state, cum };
  }, [days, target, windowDays]);
  const yMin = Math.min(0, Math.floor(Math.min(1, ...model.remaining) * 4) / 4);
  const iw = SLO_W - SLO_L - SLO_R, ih = height - SLO_T - SLO_B;
  const x = (d: number) => SLO_L + (d / windowDays) * iw;
  const y = (v: number) => SLO_T + ((1 - v) / (1 - yMin)) * ih;
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const pts = [[0, 1], ...model.remaining.map((v, i) => [i + 1, v])] as [number, number][];
  const path = pts.map(([d, v], i) => `${i ? "L" : "M"}${x(d).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const area = `${path}L${x(model.n).toFixed(1)} ${y(Math.max(yMin, 0)).toFixed(1)}L${x(0)} ${y(Math.max(yMin, 0)).toFixed(1)}Z`;
  const slope = model.n ? (1 - model.last) / model.n : 0;
  const endDay = model.exhaust !== null && model.exhaust <= windowDays ? model.exhaust : windowDays;
  const endVal = model.exhaust !== null && model.exhaust <= windowDays ? 0 : model.last - slope * (windowDays - model.n);
  const clampedEnd = Math.max(yMin, endVal);
  const status = model.n === 0 ? "No data yet."
    : model.state === "bad" ? `The error budget is used up: ${pct(model.last)} left after ${model.n} of ${windowDays} days.`
    : `${pct(model.last)} of the error budget is left after ${model.n} of ${windowDays} days, burning at ${model.burn.toFixed(1)}× an even pace.${model.exhaust !== null && model.exhaust <= windowDays ? ` At this pace it runs out on day ${Math.ceil(model.exhaust)}.` : " At this pace it lasts the whole window."}`;
  const move = (i: number) => setActive(Math.max(0, Math.min(model.n - 1, i)));
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = active ?? model.n - 1;
    if (e.key === "ArrowLeft") { e.preventDefault(); move(cur - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); move(cur + 1); }
    else if (e.key === "Home") { e.preventDefault(); move(0); }
    else if (e.key === "End") { e.preventDefault(); move(model.n - 1); }
    else if (e.key === "Escape") setActive(null);
  };
  const ai = active !== null && active < model.n ? active : null;
  const tickVals = [1, 0.5, 0, ...(yMin < 0 ? [yMin] : [])];
  return (
    <figure className={`tw-slo tw-slo--${model.state}`} aria-label={label}>
      <div className="tw-slo__head">
        <span className="tw-slo__title">{label} <span className="tw-sub">{target}% over {windowDays} days</span></span>
        <Badge tone={model.state}>{model.state === "ok" ? "On track" : model.state === "warn" ? "Burning fast" : "Exhausted"}</Badge>
      </div>
      <div className="tw-slo__plot" tabIndex={0} role="group" aria-label={`${label} chart. Use the left and right arrows to read each day.`} onKeyDown={onKey} onBlur={() => setActive(null)}
        onMouseLeave={() => setActive(null)}
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const d = ((e.clientX - r.left) / r.width * SLO_W - SLO_L) / iw * windowDays; if (model.n) move(Math.round(d) - 1); }}>
        <svg viewBox={`0 0 ${SLO_W} ${height}`} aria-hidden="true">
          {tickVals.map((v) => (
            <g key={v}><line x1={SLO_L} x2={SLO_W - SLO_R} y1={y(v)} y2={y(v)} className={cx("tw-slo__grid", v === 0 && "is-zero")} />
              <text x={SLO_L - 8} y={y(v) + 4} textAnchor="end" className="tw-slo__tick">{pct(v)}</text></g>
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => <text key={f} x={x(f * windowDays)} y={height - 8} textAnchor="middle" className="tw-slo__tick">{f === 0 ? "Day 0" : Math.round(f * windowDays)}</text>)}
          {model.n > 0 && <path d={area} className="tw-slo__area" />}
          <line x1={x(0)} y1={y(1)} x2={x(windowDays)} y2={y(0)} className="tw-slo__ideal" />
          {model.n > 0 && slope > 0 && <line x1={x(model.n)} y1={y(model.last)} x2={x(endDay)} y2={y(clampedEnd)} className="tw-slo__proj" />}
          {model.n > 0 && <path d={path} className="tw-slo__line" />}
          {ai !== null && <><line x1={x(ai + 1)} x2={x(ai + 1)} y1={SLO_T} y2={height - SLO_B} className="tw-slo__cursor" /><circle cx={x(ai + 1)} cy={y(model.remaining[ai])} r="4.5" className="tw-slo__dot" /></>}
        </svg>
      </div>
      <p className="tw-slo__status" role="status">
        {ai !== null
          ? `Day ${ai + 1}: ${pct(model.remaining[ai])} of the budget left. ${days[ai].bad.toLocaleString()} of ${days[ai].total.toLocaleString()} failed that day.`
          : status}
      </p>
      <div className="tw-slo__key tw-sub" aria-hidden="true">
        <span><i className="tw-slo__swatch tw-slo__swatch--line" /> Budget left</span>
        <span><i className="tw-slo__swatch tw-slo__swatch--ideal" /> Even burn</span>
        {slope > 0 && <span><i className="tw-slo__swatch tw-slo__swatch--proj" /> At today's pace</span>}
      </div>
    </figure>
  );
}

/* ---------- IncidentTimeline ---------- */

export type IncidentSeverity = "minor" | "major" | "critical";
export type IncidentState = "investigating" | "identified" | "monitoring" | "resolved";
export type IncidentUpdate = { at: Date; text: string; status?: IncidentState };
export type Incident = {
  id: string;
  title: string;
  severity: IncidentSeverity;
  status: IncidentState;
  start: Date;
  /** When it was resolved. Leave out while it is still open. */
  end?: Date;
  /** Names of the services it touched. */
  affected?: string[];
  /** Messages posted while it was handled. Shown oldest first. */
  updates?: IncidentUpdate[];
};
const SEVERITY_TONE = { minor: "warn", major: "bad", critical: "bad" } as const;
const STATE_WORD: Record<IncidentState, string> = { investigating: "Investigating", identified: "Identified", monitoring: "Monitoring", resolved: "Resolved" };

/**
 * Past and current incidents, newest first, each opening to the updates posted while it was handled.
 * Severity is written out, not only coloured, and the open incidents start expanded.
 */
export function IncidentTimeline({ incidents, label = "Incidents", defaultOpen = "unresolved", now, empty }: {
  incidents: Incident[];
  label?: string;
  /** Which incidents start open: the unresolved ones, all of them, or none. */
  defaultOpen?: "unresolved" | "all" | "none";
  /** The time used to measure incidents that are still open. Defaults to the current time. */
  now?: Date;
  /** Shown when the list is empty. */
  empty?: ReactNode;
}) {
  const sorted = useMemo(() => [...incidents].sort((a, b) => +b.start - +a.start), [incidents]);
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const open = (i: Incident) => toggled[i.id] ?? (defaultOpen === "all" || (defaultOpen === "unresolved" && i.status !== "resolved"));
  const clock = now ?? new Date();
  if (!sorted.length) return <div className="tw-incidents tw-incidents--empty" role="status">{empty ?? "No incidents in this period."}</div>;
  return (
    <ol className="tw-incidents" aria-label={label}>
      {sorted.map((inc) => {
        const isOpen = open(inc);
        const dur = formatDuration(+(inc.end ?? clock) - +inc.start);
        const panel = `tw-inc-${inc.id}`;
        return (
          <li key={inc.id} className={cx("tw-incident", inc.status !== "resolved" && "is-open-incident")}>
            <button type="button" className="tw-incident__head" aria-expanded={isOpen} aria-controls={panel} onClick={() => setToggled((t) => ({ ...t, [inc.id]: !isOpen }))}>
              <Icon name={isOpen ? "chevron-down" : "chevron-right"} size={14} />
              <span className="tw-incident__title">{inc.title}</span>
              <Badge tone={SEVERITY_TONE[inc.severity]} variant={inc.severity === "minor" ? "soft" : "outline"}>{inc.severity}</Badge>
              <Badge tone={inc.status === "resolved" ? "ok" : "neutral"}>{STATE_WORD[inc.status]}</Badge>
              <span className="tw-sub tw-incident__when">{formatDate(inc.start, "datetime")} · {inc.end ? `lasted ${dur}` : `open for ${dur}`}</span>
            </button>
            {isOpen && (
              <div id={panel} className="tw-incident__body">
                {inc.affected && inc.affected.length > 0 && <p className="tw-sub">Affected: {inc.affected.join(", ")}</p>}
                {inc.updates && inc.updates.length > 0 ? (
                  <ol className="tw-incident__updates">
                    {[...inc.updates].sort((a, b) => +a.at - +b.at).map((u, i) => (
                      <li key={i}>
                        <span className="tw-incident__mark" aria-hidden="true" />
                        <div><span className="tw-incident__stamp">{u.status ? `${STATE_WORD[u.status]} · ` : ""}<time dateTime={u.at.toISOString()}>{formatDate(u.at, "time")}</time></span>
                          <p>{u.text}</p></div>
                      </li>
                    ))}
                  </ol>
                ) : <p className="tw-sub">No updates were posted.</p>}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
