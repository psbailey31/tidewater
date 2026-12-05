import { Fragment, useMemo, useRef, useState } from "react";
import type { ReactNode, UIEvent } from "react";
import { Icon } from "./icons";
import type { IconName } from "./icons";
import { Checkbox, SearchInput } from "./forms";
import { Popover } from "./overlays";
import { Button } from "./core";
import { useStrings } from "./strings";

/* ---------- TableToolbar ---------- */
/** The bar above a table: search on the left, filters beside it, actions on the right. */
export function TableToolbar({ search, filters, actions }: {
  search?: { value: string; onChange: (v: string) => void; placeholder?: string };
  filters?: ReactNode; actions?: ReactNode;
}) {
  const str = useStrings();
  return (
    <div className="tw-toolbar">
      {search && (
        <SearchInput className="tw-toolbar__search" aria-label={search.placeholder ?? str.search} placeholder={search.placeholder ?? str.search}
          value={search.value} onChange={(e) => search.onChange(e.target.value)} onClear={() => search.onChange("")} />
      )}
      {filters && <div className="tw-toolbar__filters">{filters}</div>}
      {actions && <div className="tw-toolbar__actions">{actions}</div>}
    </div>
  );
}

/* ---------- ColumnToggle ---------- */
/** A Columns button listing every column with a checkbox. Feed `hidden` to DataTable's hiddenColumns. */
export function ColumnToggle({ columns, hidden, onChange, locked = [] }: {
  columns: { key: string; header: string }[]; hidden: string[]; onChange: (hidden: string[]) => void;
  /** Keys that cannot be hidden, such as the name column. */
  locked?: string[];
}) {
  const str = useStrings();
  return (
    <Popover align="end" title={str.columns} trigger={(p) => <Button {...p} size="sm" icon={<Icon name="settings" />}>{str.columns}</Button>}>
      <div style={{ display: "grid", gap: 8 }}>
        {columns.map((c) => (
          <Checkbox key={c.key} label={c.header} checked={!hidden.includes(c.key)} disabled={locked.includes(c.key)}
            onChange={(e) => onChange(e.target.checked ? hidden.filter((k) => k !== c.key) : [...hidden, c.key])} />
        ))}
      </div>
    </Popover>
  );
}

/* ---------- VirtualTable ---------- */
/** Renders only the rows in view, for thousands of rows. Rows must share one fixed height. */
export function VirtualTable<R>({ columns, rows, rowKey, rowHeight = 36, height = 360, overscan = 6, onRowClick }: {
  columns: { key: string; header: string; render: (r: R) => ReactNode; width?: number | string; align?: "left" | "right" }[];
  rows: R[]; rowKey: (r: R) => string; rowHeight?: number; height?: number; overscan?: number; onRowClick?: (r: R) => void;
}) {
  const [top, setTop] = useState(0);
  const first = Math.max(0, Math.floor(top / rowHeight) - overscan);
  const count = Math.ceil(height / rowHeight) + overscan * 2;
  const slice = rows.slice(first, first + count);
  const onScroll = (e: UIEvent<HTMLDivElement>) => setTop(e.currentTarget.scrollTop);
  return (
    <div className="tw-vtable" style={{ height }} onScroll={onScroll} tabIndex={0} role="region" aria-label={`Table, ${rows.length} rows`}>
      <table className="tw-table" aria-rowcount={rows.length + 1}>
        <thead><tr>{columns.map((c) => <th key={c.key} style={{ width: c.width, textAlign: c.align }}>{c.header}</th>)}</tr></thead>
        <tbody>
          {first > 0 && <tr aria-hidden="true" style={{ height: first * rowHeight }}><td colSpan={columns.length} /></tr>}
          {slice.map((r, i) => (
            <tr key={rowKey(r)} aria-rowindex={first + i + 2} style={{ height: rowHeight }} className={onRowClick ? "is-clickable" : undefined}
              onClick={onRowClick && (() => onRowClick(r))}>
              {columns.map((c) => <td key={c.key} style={{ textAlign: c.align, paddingTop: 0, paddingBottom: 0 }}>{c.render(r)}</td>)}
            </tr>
          ))}
          {first + count < rows.length && <tr aria-hidden="true" style={{ height: (rows.length - first - count) * rowHeight }}><td colSpan={columns.length} /></tr>}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- DescriptionList ---------- */
/** Label and value pairs for detail panels. `columns` lays pairs out side by side. */
export function DescriptionList({ items, columns = 1 }: { items: { label: string; value: ReactNode }[]; columns?: 1 | 2 | 3 }) {
  return (
    <dl className="tw-dl" style={{ ["--cols" as string]: columns }}>
      {items.map((i) => <div key={i.label} className="tw-dl__item"><dt>{i.label}</dt><dd>{i.value}</dd></div>)}
    </dl>
  );
}

/* ---------- Timeline ---------- */
export type TimelineItem = { id: string; title: ReactNode; detail?: ReactNode; time?: string; tone?: "ok" | "bad" | "warn" | "accent" | "neutral"; icon?: IconName; children?: ReactNode };
/** Events in order, joined by a line. Use for run logs and history. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="tw-timeline">
      {items.map((i) => (
        <li key={i.id} className={`tw-timeline__item tw-timeline__item--${i.tone ?? "neutral"}`}>
          <span className="tw-timeline__mark" aria-hidden="true">{i.icon ? <Icon name={i.icon} size={12} /> : null}</span>
          <div className="tw-timeline__body">
            <div className="tw-timeline__head"><span className="tw-timeline__title">{i.title}</span>{i.time && <time className="tw-sub tw-num">{i.time}</time>}</div>
            {i.detail && <div className="tw-sub">{i.detail}</div>}
            {i.children}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---------- CodeBlock ---------- */
const TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;
function highlightJson(src: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0, k = 0;
  for (const m of src.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(src.slice(last, at));
    const cls = m[1] ? (m[2] ? "tw-tok-key" : "tw-tok-str") : m[3] ? "tw-tok-lit" : "tw-tok-num";
    out.push(<span key={k++} className={cls}>{m[1] ?? m[0]}</span>);
    if (m[2]) out.push(m[2]);
    last = at + m[0].length;
  }
  out.push(src.slice(last));
  return out;
}

/** Monospace code or data with a copy button. Pass `json` to pretty-print and colour an object. */
export function CodeBlock({ code, json, language, title, maxHeight = 360, lineNumbers }: {
  code?: string; json?: unknown; language?: string; title?: string; maxHeight?: number; lineNumbers?: boolean;
}) {
  const str = useStrings();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  const text = useMemo(() => (json !== undefined ? JSON.stringify(json, null, 2) : code ?? ""), [code, json]);
  const body = json !== undefined || language === "json" ? highlightJson(text) : [text];
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setCopied(false), 1500); }
    catch { /* clipboard blocked; leave the button as is */ }
  };
  const lines = lineNumbers ? text.split("\n").length : 0;
  return (
    <figure className="tw-code">
      <figcaption className="tw-code__head">
        <span className="tw-sub">{title ?? (json !== undefined ? "JSON" : language ?? "")}</span>
        <button type="button" className="tw-code__copy" onClick={copy} aria-live="polite">
          <Icon name={copied ? "check" : "copy"} size={12} />{copied ? str.copied : str.copy}
        </button>
      </figcaption>
      <pre className="tw-code__pre" style={{ maxHeight }}>
        {lineNumbers && <span className="tw-code__ln" aria-hidden="true">{Array.from({ length: lines }, (_, i) => <Fragment key={i}>{i + 1}{"\n"}</Fragment>)}</span>}
        <code>{body}</code>
      </pre>
    </figure>
  );
}
