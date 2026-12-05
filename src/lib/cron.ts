/* Cron expressions: parse, put into words, and find the next run times. Five fields: minute hour day-of-month month day-of-week. */

export type CronField = { raw: string; values: number[]; star: boolean; step: number | null };
export type CronParsed = { minute: CronField; hour: CronField; dom: CronField; month: CronField; dow: CronField };
export type CronResult = { ok: true; fields: CronParsed } | { ok: false; error: string };

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
export const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const SPEC = [
  { key: "minute", label: "minute", min: 0, max: 59, names: null },
  { key: "hour", label: "hour", min: 0, max: 23, names: null },
  { key: "dom", label: "day of month", min: 1, max: 31, names: null },
  { key: "month", label: "month", min: 1, max: 12, names: MONTHS },
  { key: "dow", label: "day of week", min: 0, max: 7, names: DAYS },
] as const;

function num(s: string, names: readonly string[] | null, label: string): number {
  if (/^\d+$/.test(s)) return Number(s);
  const i = names ? names.indexOf(s.toLowerCase()) : -1;
  if (i < 0) throw new Error(`"${s}" is not valid in the ${label} field`);
  return names === MONTHS ? i + 1 : i;
}

function parseField(raw: string, spec: (typeof SPEC)[number]): CronField {
  const values = new Set<number>();
  let star = false;
  let step: number | null = null;
  for (const part of raw.split(",")) {
    if (part === "") throw new Error(`The ${spec.label} field has an empty item`);
    const [range, stepText, extra] = part.split("/");
    if (extra !== undefined) throw new Error(`"${part}" has more than one "/"`);
    let st = 1;
    if (stepText !== undefined) {
      if (!/^\d+$/.test(stepText) || Number(stepText) < 1) throw new Error(`The step in "${part}" must be 1 or more`);
      st = Number(stepText);
    }
    let lo: number, hi: number;
    if (range === "*") {
      lo = spec.key === "dow" ? 0 : spec.min;
      hi = spec.key === "dow" ? 6 : spec.max;
      if (stepText === undefined && !raw.includes(",")) star = true;
      if (stepText !== undefined && !raw.includes(",")) step = st;
    } else if (range.includes("-")) {
      const [a, b] = range.split("-");
      lo = num(a, spec.names, spec.label);
      hi = num(b, spec.names, spec.label);
      if (stepText !== undefined && !raw.includes(",")) step = st;
    } else {
      lo = num(range, spec.names, spec.label);
      hi = stepText !== undefined ? spec.max : lo;
      if (stepText !== undefined && !raw.includes(",")) step = st;
    }
    if (lo < spec.min || hi > spec.max || lo > hi) throw new Error(`${spec.label[0].toUpperCase()}${spec.label.slice(1)} must be between ${spec.min} and ${spec.max === 7 ? 6 : spec.max}`);
    for (let v = lo; v <= hi; v += st) values.add(spec.key === "dow" && v === 7 ? 0 : v);
  }
  return { raw, values: [...values].sort((a, b) => a - b), star, step };
}

/** Parse a five-field cron expression. Supports `*`, lists, ranges, steps and month and day names. */
export function parseCron(expr: string): CronResult {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5 || parts[0] === "") return { ok: false, error: "A cron expression has five fields: minute, hour, day of month, month and day of week" };
  try {
    const [minute, hour, dom, month, dow] = parts.map((p, i) => parseField(p, SPEC[i]));
    return { ok: true, fields: { minute, hour, dom, month, dow } };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

const pad = (n: number) => String(n).padStart(2, "0");
const ordinal = (n: number) => {
  const r = n % 100;
  if (r >= 11 && r <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10 > 3 ? 0 : n % 10]}`;
};
const joinList = (items: string[]) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
/** Consecutive values as "a to b", others as a list. */
function runs(values: number[], name: (n: number) => string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < values.length) {
    let j = i;
    while (j + 1 < values.length && values[j + 1] === values[j] + 1) j++;
    out.push(j - i >= 2 ? `${name(values[i])} to ${name(values[j])}` : j - i === 1 ? `${name(values[i])} and ${name(values[j])}` : name(values[i]));
    i = j + 1;
  }
  return out;
}

function timeWords(f: CronParsed): string {
  const { minute: m, hour: h } = f;
  const mSingle = m.values.length === 1 && m.step === null;
  const hSingle = h.values.length === 1 && h.step === null;
  if (m.star && h.star) return "Every minute";
  if (m.step !== null && h.star) return m.step === 1 ? "Every minute" : `Every ${m.step} minutes`;
  if (mSingle && hSingle) return `At ${pad(h.values[0])}:${pad(m.values[0])}`;
  if (mSingle && h.star) return m.values[0] === 0 ? "Every hour, on the hour" : `At minute ${m.values[0]} of every hour`;
  if (mSingle && h.step !== null && h.raw.startsWith("*")) return `At ${m.values[0] === 0 ? "the start" : `minute ${m.values[0]}`} of every ${h.step === 1 ? "hour" : `${ordinal(h.step)} hour`}`;
  if (mSingle) {
    const times = h.values.map((v) => `${pad(v)}:${pad(m.values[0])}`);
    return times.length <= 4 ? `At ${joinList(times)}` : `At minute ${m.values[0]} past ${joinList(runs(h.values, (v) => String(v)))} o'clock`;
  }
  const hours = h.star ? "" : `, during ${joinList(runs(h.values, (v) => `${pad(v)}:00`).map((r) => r.replace(/ to (\d\d):00/, (_, x) => ` to ${x}:59`)))}`;
  if (m.star) return `Every minute${hours || ""}`;
  if (m.step !== null) return `Every ${m.step} minutes${hours}`;
  return `At minutes ${joinList(m.values.map(String))}${h.star ? " of every hour" : hours}`;
}

function dayWords(f: CronParsed): string {
  const { dom, month, dow } = f;
  const parts: string[] = [];
  const domSet = !dom.star && !(dom.step === 1);
  const dowSet = !dow.star && !(dow.step === 1);
  const dowAll = dow.values.length === 7;
  if (domSet && dowSet && !dowAll) parts.push(`on ${domWords(dom)} and on ${dowWords(dow)}`);
  else if (domSet) parts.push(`on ${domWords(dom)}`);
  else if (dowSet && !dowAll) parts.push(`on ${dowWords(dow)}`);
  else parts.push("every day");
  if (!month.star && month.values.length < 12) parts.push(`in ${joinList(runs(month.values, (v) => MONTH_NAMES[v - 1]))}`);
  return parts.join(" ");
}
const domWords = (dom: CronField) => (dom.step !== null && dom.raw.startsWith("*") ? `every ${ordinal(dom.step)} day of the month` : `the ${joinList(runs(dom.values, ordinal))} of the month`);
function dowWords(dow: CronField) {
  const v = dow.values;
  if (v.join() === "1,2,3,4,5") return "weekdays";
  if (v.join() === "0,6") return "weekends";
  if (v.length >= 3 && v[v.length - 1] - v[0] === v.length - 1) return `${DAY_NAMES[v[0]]} to ${DAY_NAMES[v[v.length - 1]]}`;
  return joinList(v.map((d) => `${DAY_NAMES[d]}s`));
}

/** A cron expression in plain words, or an explanation of what is wrong with it. */
export function describeCron(expr: string): string {
  const r = parseCron(expr);
  if (!r.ok) return r.error;
  const f = r.fields;
  const time = timeWords(f);
  const days = dayWords(f);
  return days === "every day" ? (/^Every|every hour/.test(time) ? time : `${time}, every day`) : `${time}, ${days}`;
}

/** The next `count` times the expression runs after `from`, in the local time zone. */
export function nextCronRuns(expr: string, count = 5, from: Date = new Date()): Date[] {
  const r = parseCron(expr);
  if (!r.ok) return [];
  const { minute, hour, dom, month, dow } = r.fields;
  const out: Date[] = [];
  const day = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const domAny = dom.values.length === 31, dowAny = dow.values.length === 7;
  for (let i = 0; i < 366 * 5 && out.length < count; i++, day.setDate(day.getDate() + 1)) {
    if (!month.values.includes(day.getMonth() + 1)) continue;
    const dm = dom.values.includes(day.getDate()), dw = dow.values.includes(day.getDay());
    const ok = !domAny && !dowAny ? dm || dw : dm && dw;
    if (!ok) continue;
    for (const h of hour.values) for (const mi of minute.values) {
      const t = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, mi);
      if (t.getTime() > from.getTime() && out.length < count) out.push(t);
    }
  }
  return out;
}
