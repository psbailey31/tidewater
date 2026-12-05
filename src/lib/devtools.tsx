import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Button, IconButton, Input, Kbd, Modal, Segmented } from "./core";
import { Icon } from "./icons";
import { useClipboard } from "./hooks";
import { useRegisteredHotkeys } from "./overlays";
import { useStrings } from "./strings";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");

/* ---------- JsonViewer ---------- */

type Kind = "object" | "array" | "string" | "number" | "boolean" | "null";
const kindOf = (v: unknown): Kind =>
  v === null || v === undefined ? "null" : Array.isArray(v) ? "array" : typeof v === "object" ? "object"
    : typeof v === "number" || typeof v === "bigint" ? "number" : typeof v === "boolean" ? "boolean" : "string";
const isContainer = (k: Kind) => k === "object" || k === "array";
const entriesOf = (v: unknown): [string, unknown][] =>
  Array.isArray(v) ? v.map((x, i) => [String(i), x]) : Object.entries(v as Record<string, unknown>);
const childPath = (path: string, key: string, arr: boolean) => (arr ? `${path}[${key}]` : /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`);
const scalar = (v: unknown, kind: Kind) => (kind === "null" ? (v === undefined ? "undefined" : "null") : kind === "string" ? JSON.stringify(v) : String(v));

type JsonCtx = {
  q: string; base: number; over: Record<string, boolean>; maxString: number;
  toggle: (path: string, open: boolean) => void; copy: (path: string) => void;
  copyLabel: (path: string) => string;
};

function matchesSelf(key: string, v: unknown, q: string) {
  if (key.toLowerCase().includes(q)) return true;
  const k = kindOf(v);
  return !isContainer(k) && scalar(v, k).toLowerCase().includes(q);
}
function matchesDeep(key: string, v: unknown, q: string, seen: object[]): boolean {
  if (matchesSelf(key, v, q)) return true;
  if (!isContainer(kindOf(v)) || seen.includes(v as object)) return false;
  const next = [...seen, v as object];
  return entriesOf(v).some(([k, c]) => matchesDeep(k, c, q, next));
}

function JsonNode({ name, value, path, depth, seen, ctx, forced }: {
  name: string | null; value: unknown; path: string; depth: number; seen: object[]; ctx: JsonCtx; forced: boolean;
}) {
  const kind = kindOf(value);
  const circular = isContainer(kind) && seen.includes(value as object);
  const container = isContainer(kind) && !circular;
  const entries = container ? entriesOf(value) : [];
  const filtering = ctx.q !== "";
  const selfHit = filtering && name !== null && matchesSelf(name, value, ctx.q);
  const valHit = filtering && !container && scalar(value, kind).toLowerCase().includes(ctx.q);
  const open = container && (filtering ? true : ctx.over[path] ?? depth < ctx.base);
  const label = name === null ? "$" : name;
  const summary = kind === "array" ? `${entries.length} ${entries.length === 1 ? "item" : "items"}` : `${entries.length} ${entries.length === 1 ? "key" : "keys"}`;
  const brackets = kind === "array" ? ["[", "]"] : ["{", "}"];
  const seenNext = container ? [...seen, value as object] : seen;
  const shown = filtering && !forced ? entries.filter(([k, c]) => matchesDeep(k, c, ctx.q, seenNext)) : entries;

  return (
    <div className="tw-json__node" role="group" aria-label={label}>
      <div className="tw-json__row" style={{ paddingLeft: depth * 16 }}>
        {container ? (
          <button type="button" className="tw-json__toggle" aria-expanded={open} disabled={filtering}
            aria-label={`${label}, ${kind}, ${summary}`} onClick={() => ctx.toggle(path, !open)}>
            <Icon name={open ? "chevron-down" : "chevron-right"} size={12} />
          </button>
        ) : <span className="tw-json__toggle tw-json__toggle--none" aria-hidden="true" />}
        {name !== null && <span className={cx("tw-json__key", filtering && name !== null && name.toLowerCase().includes(ctx.q) && "is-hit")}>{name}<span className="tw-json__colon">:</span></span>}
        {container ? (
          <span className="tw-json__brace">
            {brackets[0]}{!open && <span className="tw-json__sum">{summary}</span>}{!open && brackets[1]}
          </span>
        ) : circular ? <span className="tw-json__circ">[circular]</span> : (
          <span className={cx("tw-json__val", `tw-json__val--${kind}`, valHit && "is-hit")}
            title={kind === "string" && String(value).length > ctx.maxString ? String(value) : undefined}>
            {kind === "string" && String(value).length > ctx.maxString ? `${JSON.stringify(String(value).slice(0, ctx.maxString))}…` : scalar(value, kind)}
          </span>
        )}
        <button type="button" className="tw-json__copy" aria-label={ctx.copyLabel(path)} title={ctx.copyLabel(path)} onClick={() => ctx.copy(path)}>
          <Icon name="copy" size={12} />
        </button>
      </div>
      {open && shown.map(([k, c]) => (
        <JsonNode key={k} name={k} value={c} path={childPath(path, k, kind === "array")} depth={depth + 1} seen={seenNext} ctx={ctx} forced={forced || selfHit} />
      ))}
      {open && (
        <div className="tw-json__row tw-json__row--end" style={{ paddingLeft: depth * 16 }}>
          <span className="tw-json__toggle tw-json__toggle--none" aria-hidden="true" /><span className="tw-json__brace">{brackets[1]}</span>
        </div>
      )}
    </div>
  );
}

/**
 * A collapsible tree for any JSON value. Click the arrow to open a branch, type in the filter box to show only the
 * keys and values that match, and use the copy button on a row to copy its path (for example `$.user.roles[0]`).
 * Cycles are cut off with `[circular]`.
 */
export function JsonViewer({ data, label = "JSON", defaultDepth = 1, filterable = true, maxString = 120 }: {
  /** Anything `JSON.stringify` would accept. A string is shown as a string; parse it first to browse it as a tree. */
  data: unknown;
  /** Accessible name of the viewer. */
  label?: string;
  /** How many levels start open. The top level is level 0. Use `Infinity` to open everything. */
  defaultDepth?: number;
  /** Shows the filter box. */
  filterable?: boolean;
  /** Longer strings are cut after this many characters. The full text is in the tooltip. */
  maxString?: number;
}) {
  const str = useStrings();
  const { copy, copied } = useClipboard();
  const [q, setQ] = useState("");
  const [state, setState] = useState<{ base: number; over: Record<string, boolean> }>({ base: defaultDepth, over: {} });
  const ctx: JsonCtx = {
    q: q.trim().toLowerCase(), base: state.base, over: state.over, maxString,
    toggle: (path, open) => setState((s) => ({ ...s, over: { ...s.over, [path]: open } })),
    copy: (path) => { void copy(path); },
    copyLabel: str.copyPath,
  };
  return (
    <div className="tw-json" role="region" aria-label={label}>
      <div className="tw-json__bar">
        {filterable && (
          <Input aria-label={str.filterJson} placeholder={str.filterJson} value={q} onChange={(e) => setQ(e.target.value)} className="tw-json__filter" />
        )}
        <Button size="sm" variant="ghost" onClick={() => setState({ base: Infinity, over: {} })}>{str.expandAll}</Button>
        <Button size="sm" variant="ghost" onClick={() => setState({ base: 1, over: {} })}>{str.collapseAll}</Button>
        <span className="tw-sr" role="status">{copied ? str.copied : ""}</span>
      </div>
      <div className="tw-json__tree">
        <JsonNode name={null} value={data} path="$" depth={0} seen={[]} ctx={ctx} forced={false} />
      </div>
    </div>
  );
}

/* ---------- Diff ---------- */

/** One line of a diff. `a` and `b` are 1-based line numbers in the old and new text. */
export type DiffOp = { type: "same" | "add" | "del"; text: string; a?: number; b?: number; mark?: [number, number] };

/** Line-by-line difference between two lists of lines, with the changed part of a replaced line marked. */
export function diffLines(before: string[], after: string[]): DiffOp[] {
  let lo = 0;
  while (lo < before.length && lo < after.length && before[lo] === after[lo]) lo++;
  let hiA = before.length, hiB = after.length;
  while (hiA > lo && hiB > lo && before[hiA - 1] === after[hiB - 1]) { hiA--; hiB--; }
  const A = before.slice(lo, hiA), B = after.slice(lo, hiB);
  const n = A.length, m = B.length;
  const mid: DiffOp[] = [];
  if (n * m > 4_000_000) {
    A.forEach((t) => mid.push({ type: "del", text: t }));
    B.forEach((t) => mid.push({ type: "add", text: t }));
  } else {
    const w = m + 1;
    const L = new Uint32Array((n + 1) * w);
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
      L[i * w + j] = A[i] === B[j] ? L[(i + 1) * w + j + 1] + 1 : Math.max(L[(i + 1) * w + j], L[i * w + j + 1]);
    }
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (A[i] === B[j]) { mid.push({ type: "same", text: A[i] }); i++; j++; }
      else if (L[(i + 1) * w + j] >= L[i * w + j + 1]) mid.push({ type: "del", text: A[i++] });
      else mid.push({ type: "add", text: B[j++] });
    }
    while (i < n) mid.push({ type: "del", text: A[i++] });
    while (j < m) mid.push({ type: "add", text: B[j++] });
  }
  const ops: DiffOp[] = [
    ...before.slice(0, lo).map((text): DiffOp => ({ type: "same", text })),
    ...mid,
    ...before.slice(hiA).map((text): DiffOp => ({ type: "same", text })),
  ];
  // Number the lines, then pair each run of removals with the additions after it to mark what changed inside the line.
  let a = 0, b = 0;
  for (const op of ops) {
    if (op.type !== "add") op.a = ++a;
    if (op.type !== "del") op.b = ++b;
  }
  for (let k = 0; k < ops.length;) {
    if (ops[k].type === "same") { k++; continue; }
    const dels: DiffOp[] = [], adds: DiffOp[] = [];
    while (k < ops.length && ops[k].type === "del") dels.push(ops[k++]);
    while (k < ops.length && ops[k].type === "add") adds.push(ops[k++]);
    for (let p = 0; p < Math.min(dels.length, adds.length); p++) {
      const x = dels[p].text, y = adds[p].text;
      let s = 0;
      while (s < x.length && s < y.length && x[s] === y[s]) s++;
      let e = 0;
      while (e < x.length - s && e < y.length - s && x[x.length - 1 - e] === y[y.length - 1 - e]) e++;
      if (s + e < Math.max(x.length, y.length) && (s > 0 || e > 0)) {
        dels[p].mark = [s, x.length - e];
        adds[p].mark = [s, y.length - e];
      }
    }
  }
  return ops;
}

const sortKeys = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(sortKeys)
    : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys((v as Record<string, unknown>)[k])]))
      : v;
const asText = (v: unknown): string => (typeof v === "string" ? v : (JSON.stringify(sortKeys(v), null, 2) ?? "undefined"));

/** The text of a value as `DiffViewer` compares it: strings as they are, anything else as JSON with sorted keys. */
export const diffText = asText;

function Marked({ text, mark }: { text: string; mark?: [number, number] }) {
  if (!mark) return <>{text || " "}</>;
  return <>{text.slice(0, mark[0])}<mark className="tw-diff__mark">{text.slice(mark[0], mark[1])}</mark>{text.slice(mark[1])}</>;
}

type DiffRow = { l?: DiffOp; r?: DiffOp; changed: boolean };

/**
 * Two texts side by side or in one column, with added and removed lines marked by a sign as well as colour.
 * Pass strings to compare text. Pass any other value and it is compared as JSON with the keys sorted,
 * so key order does not show up as a change.
 */
export function DiffViewer({ before, after, view: initial = "unified", context = 3, beforeLabel = "Before", afterLabel = "After", label = "Differences" }: {
  /** The old text, or any value to compare as JSON. */
  before: unknown;
  /** The new text, or any value to compare as JSON. */
  after: unknown;
  /** "unified" is one column; "split" puts old and new side by side. The reader can switch. */
  view?: "unified" | "split";
  /** Unchanged lines kept around each change. The rest fold into a "show lines" button. */
  context?: number;
  beforeLabel?: string;
  afterLabel?: string;
  /** Accessible name. */
  label?: string;
}) {
  const str = useStrings();
  const [view, setView] = useState(initial);
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const ops = useMemo(() => diffLines(asText(before).split("\n"), asText(after).split("\n")), [before, after]);
  const added = ops.filter((o) => o.type === "add").length, removed = ops.filter((o) => o.type === "del").length;

  const rows = useMemo<DiffRow[]>(() => {
    if (view === "unified") return ops.map((o) => ({ l: o, changed: o.type !== "same" }));
    const out: DiffRow[] = [];
    for (let k = 0; k < ops.length;) {
      if (ops[k].type === "same") { out.push({ l: ops[k], r: ops[k], changed: false }); k++; continue; }
      const d: DiffOp[] = [], a: DiffOp[] = [];
      while (k < ops.length && ops[k].type === "del") d.push(ops[k++]);
      while (k < ops.length && ops[k].type === "add") a.push(ops[k++]);
      for (let p = 0; p < Math.max(d.length, a.length); p++) out.push({ l: d[p], r: a[p], changed: true });
    }
    return out;
  }, [ops, view]);

  // Which rows stay visible: changes and `context` rows around them.
  const keep = useMemo(() => {
    const k = new Array<boolean>(rows.length).fill(false);
    rows.forEach((r, i) => { if (r.changed) for (let j = Math.max(0, i - context); j <= Math.min(rows.length - 1, i + context); j++) k[j] = true; });
    return k;
  }, [rows, context]);

  if (added === 0 && removed === 0) {
    return <div className="tw-diff tw-diff--empty" role="region" aria-label={label}><span className="tw-sub">{str.noDifferences}</span></div>;
  }

  const items: ReactNode[] = [];
  for (let i = 0; i < rows.length;) {
    if (keep[i] || open[i]) { items.push(<DiffLine key={i} row={rows[i]} view={view} />); i++; continue; }
    let j = i;
    while (j < rows.length && !keep[j]) j++;
    const start = i;
    items.push(
      <tr key={`gap${start}`} className="tw-diff__gap">
        <td colSpan={view === "split" ? 6 : 4}>
          <button type="button" onClick={() => setOpen((o) => { const n = { ...o }; for (let x = start; x < j; x++) n[x] = true; return n; })}>
            <Icon name="chevrons-up-down" size={12} /> {str.unchangedLines(j - start)}
          </button>
        </td>
      </tr>,
    );
    i = j;
  }

  return (
    <div className="tw-diff" role="region" aria-label={label}>
      <div className="tw-diff__bar">
        <span className="tw-sub">{str.diffSummary(added, removed)}</span>
        <Segmented size="sm" label={label} value={view} onChange={setView}
          items={[{ id: "unified", label: str.unified }, { id: "split", label: str.split }]} />
      </div>
      <div className="tw-diff__scroll">
        <table className="tw-diff__table">
          {view === "split" && <caption className="tw-sr">{beforeLabel} / {afterLabel}</caption>}
          {view === "split" && (
            <thead><tr><th colSpan={3}>{beforeLabel}</th><th colSpan={3}>{afterLabel}</th></tr></thead>
          )}
          <tbody>{items}</tbody>
        </table>
      </div>
    </div>
  );
}

function DiffLine({ row, view }: { row: DiffRow; view: "unified" | "split" }) {
  const str = useStrings();
  const cells = (op: DiffOp | undefined, side: "a" | "b", withNo: boolean) => {
    const cls = op ? `tw-diff__c--${op.type}` : "tw-diff__c--none";
    const sign = !op ? "" : op.type === "add" ? "+" : op.type === "del" ? "\u2212" : " ";
    return [
      withNo && <td key="n" className={cx("tw-diff__no", cls)}>{op ? (side === "a" ? op.a : op.b) : ""}</td>,
      <td key="s" className={cx("tw-diff__sign", cls)} aria-hidden="true">{sign}</td>,
      <td key="t" className={cx("tw-diff__text", cls)}>
        {op && op.type !== "same" && <span className="tw-sr">{op.type === "add" ? str.diffAdded : str.diffRemoved}: </span>}
        {op && <Marked text={op.text} mark={op.mark} />}
      </td>,
    ];
  };
  if (view === "unified") {
    const op = row.l as DiffOp;
    const cls = `tw-diff__c--${op.type}`;
    return (
      <tr className="tw-diff__row">
        <td className={cx("tw-diff__no", cls)}>{op.a}</td>
        <td className={cx("tw-diff__no", cls)}>{op.b}</td>
        {cells(op, "a", false)}
      </tr>
    );
  }
  return <tr className="tw-diff__row">{cells(row.l, "a", true)}{cells(row.r, "b", true)}</tr>;
}

/* ---------- LogViewer ---------- */

export type LogLevel = "debug" | "info" | "warn" | "error";
/** One log line. A plain string works too: the level is read from words like ERROR or WARN in it. */
export type LogLine = { text: string; level?: LogLevel; time?: string | number | Date };

const LEVEL_RE: [RegExp, LogLevel][] = [[/\b(error|err|fatal|exception|failed)\b/i, "error"], [/\b(warn|warning)\b/i, "warn"], [/\b(debug|trace)\b/i, "debug"], [/\binfo\b/i, "info"]];
const levelOf = (l: string | LogLine): LogLevel | undefined => {
  if (typeof l !== "string" && l.level) return l.level;
  const t = typeof l === "string" ? l : l.text;
  return LEVEL_RE.find(([re]) => re.test(t))?.[1];
};
const ROW = 20;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRe(q)})`, "i"));
  return <>{parts.map((p, i) => (i % 2 ? <mark key={i} className="tw-log__hit">{p}</mark> : p))}</>;
}

/**
 * A scrolling log with search, a follow switch and error jumping. Only the lines in view are rendered, so tens of
 * thousands of lines stay fast. Lines do not wrap: scroll sideways for long ones. The search filters the list to
 * matching lines and highlights the match.
 */
export function LogViewer({ lines, height = 320, follow: followProp = true, label = "Log", showTime = true }: {
  /** The lines, oldest first. Strings or `{ text, level?, time? }`. */
  lines: (string | LogLine)[];
  /** Height of the viewer in pixels. */
  height?: number;
  /** Starts scrolled to the newest line and stays there as lines arrive, until the reader scrolls up. */
  follow?: boolean;
  /** Accessible name. */
  label?: string;
  /** Shows each line's time when it has one. */
  showTime?: boolean;
}) {
  const str = useStrings();
  const box = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [follow, setFollow] = useState(followProp);
  const [top, setTop] = useState(0);
  const [current, setCurrent] = useState<number | null>(null);
  const [note, setNote] = useState("");

  const norm = useMemo(() => lines.map((l, i) => {
    const text = typeof l === "string" ? l : l.text;
    const time = typeof l === "string" || l.time === undefined ? null : new Date(l.time);
    return { n: i + 1, text, level: levelOf(l), time: time && !isNaN(+time) ? time.toLocaleTimeString([], { hour12: false }) : null };
  }), [lines]);
  const needle = q.trim();
  const shown = useMemo(() => (needle ? norm.filter((l) => l.text.toLowerCase().includes(needle.toLowerCase())) : norm), [norm, needle]);
  const errors = useMemo(() => shown.map((l, i) => (l.level === "error" ? i : -1)).filter((i) => i >= 0), [shown]);

  const scrollTo = (y: number) => {
    const max = Math.max(0, shown.length * ROW - height);
    const v = Math.max(0, Math.min(y, max));
    if (box.current) box.current.scrollTop = v;
    setTop(v);
  };
  useEffect(() => { if (follow) scrollTo(Infinity); }, [shown.length, follow, height]); // eslint-disable-line react-hooks/exhaustive-deps

  const jump = (dir: 1 | -1) => {
    if (!errors.length) return;
    const at = current === null ? -1 : errors.indexOf(current);
    let to: number;
    if (at < 0) to = dir === 1 ? errors.find((e) => e > top / ROW) ?? errors[0] : [...errors].reverse().find((e) => e < top / ROW) ?? errors[errors.length - 1];
    else to = errors[(at + dir + errors.length) % errors.length];
    setFollow(false);
    setCurrent(to);
    scrollTo(to * ROW - height / 2 + ROW);
    setNote(`${dir === 1 ? str.nextError : str.previousError}: ${errors.indexOf(to) + 1} / ${errors.length}, ${shown[to].n}`);
  };

  const first = Math.max(0, Math.floor(top / ROW) - 10);
  const last = Math.min(shown.length, Math.ceil((top + height) / ROW) + 10);
  return (
    <div className="tw-log" role="region" aria-label={label}>
      <div className="tw-log__bar">
        <Input aria-label={str.logSearch} placeholder={str.logSearch} value={q} onChange={(e) => { setQ(e.target.value); setCurrent(null); }} className="tw-log__search" />
        <IconButton label={str.previousError} size="sm" variant="ghost" disabled={!errors.length} onClick={() => jump(-1)}><Icon name="arrow-up" size={14} /></IconButton>
        <IconButton label={str.nextError} size="sm" variant="ghost" disabled={!errors.length} onClick={() => jump(1)}><Icon name="arrow-down" size={14} /></IconButton>
        <label className="tw-log__follow">
          <input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} /> {str.logFollow}
        </label>
        <span className="tw-sub tw-log__count">{str.logLines(shown.length, norm.length)}{errors.length > 0 && ` · ${errors.length} ${errors.length === 1 ? "error" : "errors"}`}</span>
      </div>
      <div ref={box} className="tw-log__scroll" style={{ height }} tabIndex={0} aria-label={label}
        onScroll={(e) => {
          const el = e.currentTarget;
          setTop(el.scrollTop);
          const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 4;
          if (!atEnd && follow && el.clientHeight > 0) setFollow(false);
        }}>
        <div className="tw-log__inner" style={{ height: shown.length * ROW }}>
          {shown.slice(first, last).map((l, k) => {
            const i = first + k;
            return (
              <div key={l.n} className={cx("tw-log__line", l.level && `tw-log__line--${l.level}`, current === i && "is-current")} style={{ top: i * ROW }}>
                <span className="tw-log__no" aria-hidden="true">{l.n}</span>
                {showTime && l.time && <span className="tw-log__time">{l.time}</span>}
                {l.level && <span className="tw-log__lvl"><span className="tw-sr">{l.level}: </span><span aria-hidden="true">{l.level === "error" ? "✕" : l.level === "warn" ? "▲" : l.level === "info" ? "●" : "·"}</span></span>}
                <span className="tw-log__text"><Highlight text={l.text} q={needle} /></span>
              </div>
            );
          })}
        </div>
      </div>
      <span className="tw-sr" role="status">{note}</span>
    </div>
  );
}

/* ---------- ShortcutsDialog ---------- */

/** A shortcut to list that is not registered with `useHotkey`. `keys` is written like "Shift+?" or "G then I". */
export type ShortcutItem = { keys: string; description: string; group?: string };

const isMac = () => typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent || "");

/**
 * A "Keyboard shortcuts" dialog. It lists every shortcut registered with `useHotkey(key, fn, "Description")`, plus any
 * you pass in `shortcuts`. By default it opens and closes when the reader presses `?` outside a text field.
 */
export function ShortcutsDialog({ open, onOpenChange, shortcuts = [], trigger = "?" }: {
  /** Controls the dialog. Leave out to let it manage itself. */
  open?: boolean;
  /** Called when the dialog asks to open or close. */
  onOpenChange?: (open: boolean) => void;
  /** More shortcuts to list, for keys the app handles itself. */
  shortcuts?: ShortcutItem[];
  /** The key that toggles the dialog, or `false` for none. */
  trigger?: string | false;
}) {
  const str = useStrings();
  const registered = useRegisteredHotkeys();
  const [own, setOwn] = useState(false);
  const isOpen = open ?? own;
  const set = (v: boolean) => { setOwn(v); onOpenChange?.(v); };
  const state = useRef({ isOpen, set });
  state.current = { isOpen, set };
  useEffect(() => {
    if (!trigger) return;
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
      if (e.key === trigger && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); state.current.set(!state.current.isOpen); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [trigger]);

  const mod = isMac() ? "⌘" : "Ctrl";
  const all: ShortcutItem[] = [
    ...registered.map((r) => ({ keys: `${mod}+${r.key.length === 1 ? r.key.toUpperCase() : r.key}`, description: r.description })),
    ...shortcuts,
  ];
  const groups = [...new Set(all.map((s) => s.group ?? ""))];
  return (
    <Modal open={isOpen} onClose={() => set(false)} title={str.shortcuts}>
      {all.length === 0 && <p className="tw-sub">{str.shortcutsEmpty}</p>}
      {groups.map((g) => (
        <section key={g} className="tw-keys">
          {g && <h4 className="tw-keys__group">{g}</h4>}
          <dl className="tw-keys__list">
            {all.filter((s) => (s.group ?? "") === g).map((s, i) => (
              <div key={i} className="tw-keys__row">
                <dt>{s.description}</dt>
                <dd>{s.keys.split(" then ").map((seq, si) => (
                  <span key={si} className="tw-keys__seq">
                    {si > 0 && <span className="tw-sub"> then </span>}
                    {seq.split("+").map((k, ki) => <Kbd key={ki}>{k}</Kbd>)}
                  </span>
                ))}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </Modal>
  );
}
