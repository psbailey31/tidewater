import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DragEvent, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode, UIEvent } from "react";
import { Button } from "./core";
import { Icon } from "./icons";
import { Pagination } from "./kit";
import { TableHeader, compareValues } from "./navigation";
import type { DataColumn, SortKey, SortState } from "./navigation";
import { useStrings } from "./strings";

const isEmpty = (v: unknown) => v === null || v === undefined || v === "";

/* Sort by several columns in order. Equal rows keep their original order; empty values stay last in both directions. */
function sortRows<R>(rows: R[], columns: DataColumn<R>[], sorts: SortKey[]): R[] {
  const active = sorts.flatMap((s) => {
    const col = columns.find((c) => c.key === s.key);
    return col && (col.sort || col.compare) ? [{ col, sign: s.dir === "asc" ? 1 : -1 }] : [];
  });
  if (!active.length) return rows;
  return rows.map((r, i) => [r, i] as const).sort(([a, i], [b, j]) => {
    for (const { col, sign } of active) {
      if (!col.compare) {
        const ea = col.sort!(a), eb = col.sort!(b);
        if (isEmpty(ea) !== isEmpty(eb)) return isEmpty(ea) ? 1 : -1;
        if (isEmpty(ea)) continue;
      }
      const d = (col.compare ? col.compare(a, b) : compareValues(col.sort!(a), col.sort!(b))) * sign;
      if (d) return d;
    }
    return i - j;
  }).map(([r]) => r);
}

/* A value that is either controlled by a prop or kept here. */
function useControlled<T>(value: T | undefined, initial: T, onChange?: (v: T) => void) {
  const [own, setOwn] = useState(initial);
  const set = useCallback((v: T) => { if (value === undefined) setOwn(v); onChange?.(v); }, [value, onChange]);
  return [value !== undefined ? value : own, set] as const;
}

type Item<R> = { kind: "group"; key: string; rows: R[]; open: boolean } | { kind: "row"; row: R };

/** Context passed to a function given as `bulkActions`. */
export type BulkContext<R> = {
  /** Keys of the selected rows. */
  ids: string[];
  /** The selected rows, in table order. */
  rows: R[];
  /** Clears the selection. */
  clear: () => void;
};

export function DataTable<R>({ columns, rows, rowKey, selectable, selected, onSelectChange, density = "comfortable", empty, loading,
  pageSize, page: pageProp, onPageChange, hiddenColumns, onRowClick, defaultSort = null, sort: sortProp, onSortChange, manualSort, expandable, stickyFirst, cards,
  multiSort, sorts: sortsProp, defaultSorts, onSortsChange,
  resizable, columnWidths, onColumnWidthsChange, minColumnWidth = 64,
  reorderable, columnOrder, defaultColumnOrder, onColumnOrderChange,
  groupBy, groupLabel, groupsStartClosed, showTotals,
  bulkActions, virtual, height = 420, rowHeight = 40 }: {
  columns: DataColumn<R>[]; rows: R[]; rowKey: (r: R) => string;
  selectable?: boolean; selected?: string[]; onSelectChange?: (ids: string[]) => void;
  density?: "comfortable" | "compact"; empty?: ReactNode; loading?: boolean;
  /** Rows per page. Adds pagination under the table. Leave out to show every row. */
  pageSize?: number;
  /** Current page, starting at 1. Pass with onPageChange to control it; otherwise the table keeps its own. */
  page?: number;
  onPageChange?: (page: number) => void;
  /** Column keys to hide. Pair with <ColumnToggle> to let people choose. */
  hiddenColumns?: string[];
  /** Sort applied when the table first shows, e.g. { key: "started", dir: "desc" }. */
  defaultSort?: SortState;
  /** Current sort. Pass with onSortChange to control it, for example to sort on a server. */
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  /** Rows arrive already sorted (server-side); the headers only report clicks through onSortChange. */
  manualSort?: boolean;
  /** Lets people hold Shift and click more headers to sort by several columns. Each sorted header shows its position. */
  multiSort?: boolean;
  /** Current sort as a list, first entry first. Pass with onSortsChange to control it. Takes the place of `sort`. */
  sorts?: SortKey[];
  /** Sort list applied when the table first shows. */
  defaultSorts?: SortKey[];
  onSortsChange?: (sorts: SortKey[]) => void;
  /** Adds a drag handle to each header's right edge. Arrow keys resize it when focused. Double-click restores the original width. */
  resizable?: boolean;
  /** Column widths in pixels by column key. Pass with onColumnWidthsChange to control them, or save them in a view. */
  columnWidths?: Record<string, number>;
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
  /** Narrowest a column can be made, in pixels. Default 64. */
  minColumnWidth?: number;
  /** Adds a grip to each header. Drag it to move the column, or focus it and press the left and right arrow keys. */
  reorderable?: boolean;
  /** Column keys in display order. Pass with onColumnOrderChange to control it. Keys you leave out go last. */
  columnOrder?: string[];
  defaultColumnOrder?: string[];
  onColumnOrderChange?: (order: string[]) => void;
  /** Groups rows that return the same text, in the order each group first appears. Each group gets a header row you can collapse. */
  groupBy?: (r: R) => string;
  /** Text for a group's header row. Receives the key and all rows in the group. Default: the key and a count. */
  groupLabel?: (key: string, rows: R[]) => ReactNode;
  /** Start with every group collapsed. */
  groupsStartClosed?: boolean;
  /** Adds a totals row under the table, using each column's `total`. */
  showTotals?: boolean;
  /** Shown above the table while rows are selected. Give nodes, or a function that receives the selected rows and a clear() function. */
  bulkActions?: ReactNode | ((ctx: BulkContext<R>) => ReactNode);
  /** Draws only the rows in view, so thousands of rows stay fast. Rows share one height; long text is cut off with an ellipsis. Ignores pageSize and expandable. */
  virtual?: boolean;
  /** Height of the scrolling area when `virtual`, in pixels. Default 420. */
  height?: number;
  /** Row height when `virtual`, in pixels. Default 40. */
  rowHeight?: number;
  /** Detail shown under a row when its chevron is opened. */
  expandable?: (r: R) => ReactNode;
  /** Keeps the first column in view while the table scrolls sideways. */
  stickyFirst?: boolean;
  /** Below 640px, shows each row as a card with labelled fields. */
  cards?: boolean;
  onRowClick?: (r: R) => void;
}) {
  const str = useStrings();

  /* Sorting: one list of keys; `sort` and `onSortChange` keep working for a single column. */
  const [ownSorts, setOwnSorts] = useState<SortKey[]>(() => defaultSorts ?? (defaultSort ? [defaultSort] : []));
  const sorts = sortsProp ?? (sortProp !== undefined ? (sortProp ? [sortProp] : []) : ownSorts);
  const setSorts = (next: SortKey[]) => {
    if (sortsProp === undefined && sortProp === undefined) setOwnSorts(next);
    onSortsChange?.(next);
    onSortChange?.(next[0] ?? null);
  };
  const cycle = (c: DataColumn<R>, add: boolean) => {
    const first = c.firstDir ?? "asc", other = first === "asc" ? "desc" : "asc";
    const at = sorts.findIndex((s) => s.key === c.key);
    if (multiSort && add) {
      if (at < 0) setSorts([...sorts, { key: c.key, dir: first }]);
      else if (sorts[at].dir === first) setSorts(sorts.map((s, i) => (i === at ? { ...s, dir: other } : s)));
      else setSorts(sorts.filter((_, i) => i !== at));
    } else if (sorts.length === 1 && at === 0) {
      setSorts(sorts[0].dir === first ? [{ key: c.key, dir: other }] : []);
    } else {
      setSorts([{ key: c.key, dir: first }]);
    }
  };

  /* Column order, widths and visibility. */
  const [order, setOrder] = useControlled(columnOrder, defaultColumnOrder ?? [], onColumnOrderChange);
  const [widths, setWidths] = useControlled(columnWidths, {} as Record<string, number>, onColumnWidthsChange);
  const ordered = useMemo(() => {
    const left = new Map(columns.map((c) => [c.key, c] as const));
    const out: DataColumn<R>[] = [];
    for (const k of order) { const c = left.get(k); if (c) { out.push(c); left.delete(k); } }
    for (const c of columns) if (left.has(c.key)) out.push(c);
    return out;
  }, [columns, order]);
  const cols = hiddenColumns?.length ? ordered.filter((c) => !hiddenColumns.includes(c.key)) : ordered;

  const headRef = useRef<HTMLTableSectionElement>(null);
  const natural = useRef<Record<string, number>>({});
  const drag = useRef<{ key: string; startX: number; start: number; base: Record<string, number> } | null>(null);
  const focusGrip = useRef<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [overKey, setOverKey] = useState<string | null>(null);

  const measure = () => {
    const out = { ...widths };
    headRef.current?.querySelectorAll<HTMLElement>("th[data-key]").forEach((th) => {
      const k = th.dataset.key!;
      const w = Math.round(th.getBoundingClientRect().width);
      if (!(k in natural.current)) natural.current[k] = w;
      if (!(k in out)) out[k] = w;
    });
    return out;
  };
  const clampW = (w: number) => Math.max(minColumnWidth, Math.round(w));
  const beginResize = (e: ReactPointerEvent<HTMLElement>, c: DataColumn<R>) => {
    e.preventDefault(); e.stopPropagation();
    const base = measure();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { key: c.key, startX: e.clientX, start: base[c.key] ?? minColumnWidth, base };
    setWidths(base);
  };
  const moveResize = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (d) setWidths({ ...d.base, [d.key]: clampW(d.start + e.clientX - d.startX) });
  };
  const endResize = (e: ReactPointerEvent<HTMLElement>) => {
    drag.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const resizeKeys = (e: ReactKeyboardEvent<HTMLElement>, c: DataColumn<R>) => {
    const step = e.shiftKey ? 64 : 16;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const base = measure();
    setWidths({ ...base, [c.key]: clampW((base[c.key] ?? minColumnWidth) + (e.key === "ArrowRight" ? step : -step)) });
  };
  const resetWidth = (c: DataColumn<R>) => {
    const base = measure();
    setWidths({ ...base, [c.key]: clampW(natural.current[c.key] ?? base[c.key] ?? minColumnWidth) });
  };

  const placeColumn = (key: string, target: string) => {
    const next = ordered.map((c) => c.key);
    const to = next.indexOf(target);
    next.splice(next.indexOf(key), 1);
    next.splice(to, 0, key);
    setOrder(next);
    const vis = next.filter((k) => cols.some((c) => c.key === k));
    const name = cols.find((c) => c.key === key)?.header ?? key;
    setAnnounce(str.columnMoved(name, vis.indexOf(key) + 1, vis.length));
  };
  const moveBy = (key: string, delta: number) => {
    const vis = cols.map((c) => c.key);
    const target = vis[vis.indexOf(key) + delta];
    if (target === undefined) return;
    focusGrip.current = key;
    placeColumn(key, target);
  };
  // A moved header can lose focus when React reorders it; put it back on the grip.
  useEffect(() => {
    if (!focusGrip.current) return;
    const key = focusGrip.current; focusGrip.current = null;
    headRef.current?.querySelectorAll<HTMLElement>("[data-grip]").forEach((g) => { if (g.dataset.grip === key) g.focus(); });
  });

  /* Rows: sort, then page (or window), then group. */
  const [ownPage, setOwnPage] = useState(1);
  const sorted = useMemo(() => (manualSort ? rows : sortRows(rows, columns, sorts)), [rows, columns, sorts, manualSort]);
  const groups = useMemo(() => {
    const m = new Map<string, R[]>();
    if (groupBy) for (const r of sorted) { const k = groupBy(r); const g = m.get(k); g ? g.push(r) : m.set(k, [r]); }
    return m;
  }, [sorted, groupBy]);
  // Rows of one group sit together, groups in the order their first row appears.
  const arranged = useMemo(() => (groupBy ? [...groups.values()].flat() : sorted), [groups, groupBy, sorted]);
  const paged = !!pageSize && !virtual;
  const pages = paged ? Math.max(1, Math.ceil(arranged.length / pageSize!)) : 1;
  const page = Math.min(pageProp ?? ownPage, pages);
  const setPage = (p: number) => { onPageChange ? onPageChange(p) : setOwnPage(p); };
  const view = paged ? arranged.slice((page - 1) * pageSize!, page * pageSize!) : arranged;

  const [closed, setClosed] = useState<Set<string>>(() => (groupsStartClosed && groupBy ? new Set(rows.map(groupBy)) : new Set()));
  const toggleGroup = (k: string) => setClosed((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; });
  const items = useMemo<Item<R>[]>(() => {
    if (!groupBy) return view.map((row) => ({ kind: "row", row }));
    const out: Item<R>[] = [];
    let last: string | null = null;
    for (const row of view) {
      const k = groupBy(row);
      if (k !== last) { out.push({ kind: "group", key: k, rows: groups.get(k) ?? [row], open: !closed.has(k) }); last = k; }
      if (!closed.has(k)) out.push({ kind: "row", row });
    }
    return out;
  }, [view, groupBy, groups, closed]);

  /* Virtual window. */
  const [top, setTop] = useState(0);
  const overscan = 6;
  const first = virtual ? Math.max(0, Math.floor(top / rowHeight) - overscan) : 0;
  const count = virtual ? Math.ceil(height / rowHeight) + overscan * 2 : items.length;
  const slice = virtual ? items.slice(first, first + count) : items;
  const padBottom = virtual ? Math.max(0, items.length - first - count) * rowHeight : 0;

  /* Selection. */
  const sel = new Set(selected ?? []);
  const allOn = view.length > 0 && view.every((r) => sel.has(rowKey(r)));
  const some = !allOn && view.some((r) => sel.has(rowKey(r)));
  const toggle = (id: string) => { const n = new Set(sel); n.has(id) ? n.delete(id) : n.add(id); onSelectChange?.([...n]); };
  const setMany = (list: R[], on: boolean) => {
    const n = new Set(sel);
    list.forEach((r) => (on ? n.add(rowKey(r)) : n.delete(rowKey(r))));
    onSelectChange?.([...n]);
  };
  const toggleAll = () => setMany(view, !allOn);
  const [openRows, setOpenRows] = useState<Set<string>>(new Set());
  const toggleOpen = (id: string) => setOpenRows((o) => { const n = new Set(o); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const canExpand = expandable && !virtual ? expandable : undefined;
  const span = cols.length + (selectable ? 1 : 0) + (canExpand ? 1 : 0);
  const hasTotals = !!showTotals && cols.some((c) => c.total);

  const hasWidths = cols.some((c) => widths[c.key] !== undefined);
  const extra = (selectable ? 32 : 0) + (canExpand ? 32 : 0);
  const tableWidth = hasWidths ? cols.reduce((s, c) => s + (widths[c.key] ?? (typeof c.width === "number" ? c.width : 140)), extra) : undefined;
  const cls = ["tw-table", density === "compact" && "tw-table--dense", stickyFirst && "tw-table--sticky", cards && "tw-table--cards", hasWidths && "tw-table--fixed",
    virtual && "tw-table--virtual"].filter(Boolean).join(" ");
  const rowStyle = virtual ? { height: rowHeight } : undefined;
  const rowPos = (i: number) => (virtual ? { "aria-rowindex": first + i + 2 } : {});

  const selectedRows = selectable && bulkActions !== undefined && sel.size > 0 ? rows.filter((r) => sel.has(rowKey(r))) : [];
  const clearSelection = () => onSelectChange?.([]);

  const renderGroup = (g: Extract<Item<R>, { kind: "group" }>, i: number) => {
    const on = g.rows.every((r) => sel.has(rowKey(r)));
    const part = !on && g.rows.some((r) => sel.has(rowKey(r)));
    return (
      <tr key={`g:${g.key}`} className="tw-table__group" style={rowStyle} {...rowPos(i)}>
        {canExpand && <td />}
        {selectable && (
          <td><input type="checkbox" className="tw-cb" aria-label={str.selectRow(g.key)} checked={on} ref={(el) => { if (el) el.indeterminate = part; }}
            onChange={() => setMany(g.rows, !on)} /></td>
        )}
        {cols.map((c, ci) => (
          <td key={c.key} data-label={ci === 0 ? undefined : c.header} style={{ textAlign: ci === 0 ? undefined : c.align }}>
            {ci === 0 ? (
              <button type="button" className="tw-group-toggle" aria-expanded={g.open} onClick={() => toggleGroup(g.key)}>
                <Icon name={g.open ? "chevron-down" : "chevron-right"} size={14} />
                <span>{groupLabel ? groupLabel(g.key, g.rows) : <><strong>{g.key}</strong> <span className="tw-sub">{g.rows.length}</span></>}</span>
              </button>
            ) : c.total?.(g.rows)}
          </td>
        ))}
      </tr>
    );
  };

  const renderRow = (r: R, i: number) => {
    const id = rowKey(r);
    const isOpen = !!canExpand && openRows.has(id);
    return (
      <Fragment key={id}>
        <tr aria-selected={selectable ? sel.has(id) : undefined} style={rowStyle} {...rowPos(i)}
          className={[onRowClick && "is-clickable", isOpen && "is-open"].filter(Boolean).join(" ") || undefined}
          onClick={onRowClick && ((e) => { if (!(e.target as HTMLElement).closest("input,button,a,select,.tw-cell-edit")) onRowClick(r); })}>
          {canExpand && (
            <td className="tw-table__toggle">
              <button type="button" className="tw-btn tw-btn--ghost tw-btn--icon tw-btn--sm" aria-expanded={isOpen} aria-label={`Details for ${id}`} onClick={() => toggleOpen(id)}>
                <Icon name={isOpen ? "chevron-down" : "chevron-right"} size={14} />
              </button>
            </td>
          )}
          {selectable && <td><input type="checkbox" className="tw-cb" aria-label={str.selectRow(id)} checked={sel.has(id)} onChange={() => toggle(id)} /></td>}
          {cols.map((c) => (
            <td key={c.key} data-label={c.header} style={{ textAlign: c.align, width: hasWidths ? undefined : c.width }}>
              {c.edit ? <EditableCell row={r} col={c} /> : c.render(r)}
            </td>
          ))}
        </tr>
        {canExpand && isOpen && <tr className="tw-table__detail"><td colSpan={span}>{canExpand(r)}</td></tr>}
      </Fragment>
    );
  };

  const table = (
    <table className={cls} style={tableWidth ? { tableLayout: "fixed", width: tableWidth, minWidth: "100%" } : undefined}
      aria-rowcount={virtual ? items.length + 1 + (hasTotals ? 1 : 0) : undefined}>
      {hasWidths && (
        <colgroup>
          {canExpand && <col style={{ width: 32 }} />}
          {selectable && <col style={{ width: 32 }} />}
          {cols.map((c) => <col key={c.key} style={{ width: widths[c.key] ?? (typeof c.width === "number" ? c.width : 140) }} />)}
        </colgroup>
      )}
      <thead ref={headRef}>
        <tr>
          {canExpand && <th style={{ width: 32 }}><span className="tw-sr">Details</span></th>}
          {selectable && (
            <th style={{ width: 32 }}>
              <input type="checkbox" className="tw-cb" aria-label={str.selectAll} checked={allOn} ref={(el) => { if (el) el.indeterminate = some; }}
                onChange={toggleAll} />
            </th>
          )}
          {cols.map((c) => {
            const at = sorts.findIndex((s) => s.key === c.key);
            const canResize = !!resizable && c.resizable !== false;
            const canMove = !!reorderable && c.movable !== false;
            return (
              <TableHeader key={c.key} label={c.header} sortable={!!(c.sort || c.compare)} align={c.align}
                dir={at >= 0 ? sorts[at].dir : null} priority={sorts.length > 1 && at >= 0 ? at + 1 : undefined}
                onSort={(e) => cycle(c, e.shiftKey)}
                thProps={{
                  "data-key": c.key,
                  className: [canMove && "tw-th--movable", canResize && "tw-th--resizable", overKey === c.key && dragKey !== c.key && "is-drop-target"].filter(Boolean).join(" ") || undefined,
                  onDragOver: canMove ? (e: DragEvent) => { if (dragKey) { e.preventDefault(); setOverKey(c.key); } } : undefined,
                  onDrop: canMove ? (e: DragEvent) => {
                    e.preventDefault();
                    if (dragKey && dragKey !== c.key) placeColumn(dragKey, c.key);
                    setDragKey(null); setOverKey(null);
                  } : undefined,
                }}>
                {canMove && (
                  <button type="button" className="tw-th-grip" data-grip={c.key} draggable aria-label={str.moveColumn(c.header)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); moveBy(c.key, e.key === "ArrowRight" ? 1 : -1); }
                    }}
                    onDragStart={(e) => { e.dataTransfer.setData("text/plain", c.key); e.dataTransfer.effectAllowed = "move"; setDragKey(c.key); }}
                    onDragEnd={() => { setDragKey(null); setOverKey(null); }}>
                    <Icon name="grip" size={12} />
                  </button>
                )}
                {canResize && (
                  <span role="separator" aria-orientation="vertical" tabIndex={0} className="tw-th-resize" aria-label={str.resizeColumn(c.header)}
                    aria-valuenow={widths[c.key]} aria-valuemin={minColumnWidth}
                    onPointerDown={(e) => beginResize(e, c)} onPointerMove={moveResize} onPointerUp={endResize} onPointerCancel={endResize}
                    onKeyDown={(e) => resizeKeys(e, c)} onDoubleClick={() => resetWidth(c)} />
                )}
              </TableHeader>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {loading && Array.from({ length: Math.min(pageSize ?? 4, 6) }, (_, i) => (
          <tr key={`sk${i}`}>{Array.from({ length: span }, (_, j) => <td key={j}><span className="tw-skeleton" style={{ width: j === 0 ? "70%" : "50%", height: 10 }} /></td>)}</tr>
        ))}
        {!loading && items.length === 0 && <tr className="is-empty"><td colSpan={span}>{empty ?? <div className="tw-empty">{str.noRows}</div>}</td></tr>}
        {!loading && virtual && first > 0 && <tr aria-hidden="true" style={{ height: first * rowHeight }}><td colSpan={span} /></tr>}
        {!loading && slice.map((it, i) => (it.kind === "group" ? renderGroup(it, i) : renderRow(it.row, i)))}
        {!loading && virtual && padBottom > 0 && <tr aria-hidden="true" style={{ height: padBottom }}><td colSpan={span} /></tr>}
      </tbody>
      {hasTotals && !loading && (
        <tfoot>
          <tr className="tw-table__total">
            {canExpand && <td />}
            {selectable && <td />}
            {cols.map((c, ci) => (
              <td key={c.key} data-label={c.header} style={{ textAlign: c.align }}>{c.total ? c.total(sorted) : ci === 0 ? <strong>{str.total}</strong> : null}</td>
            ))}
          </tr>
        </tfoot>
      )}
    </table>
  );

  return (
    <div className={`tw-datatable${virtual ? " tw-datatable--virtual" : ""}`}>
      {selectable && bulkActions !== undefined && sel.size > 0 && (
        <div className="tw-bulkbar" role="region" aria-label={str.bulkActions}>
          <span className="tw-bulkbar__count" role="status">{str.selectedCount(sel.size)}</span>
          {sel.size < rows.length && (paged || virtual) && (
            <Button variant="ghost" size="sm" onClick={() => onSelectChange?.(rows.map(rowKey))}>{str.selectAllRows(rows.length)}</Button>
          )}
          <div className="tw-bulkbar__actions">
            {typeof bulkActions === "function" ? (bulkActions as (c: BulkContext<R>) => ReactNode)({ ids: selectedRows.map(rowKey), rows: selectedRows, clear: clearSelection }) : bulkActions}
          </div>
          <Button variant="ghost" size="sm" icon={<Icon name="x" />} onClick={clearSelection}>{str.clearSelection}</Button>
        </div>
      )}
      <span className="tw-sr" role="status" aria-live="polite">{announce}</span>
      {virtual ? (
        <div className="tw-table-wrap tw-datatable__scroll" style={{ height }} tabIndex={0} role="region" aria-label={str.tableRows(items.length)}
          onScroll={(e: UIEvent<HTMLDivElement>) => setTop(e.currentTarget.scrollTop)}>
          {table}
        </div>
      ) : (
        <div className="tw-table-wrap">{table}</div>
      )}
      {paged && !loading && sorted.length > pageSize! && (
        <Pagination page={page} pages={pages} onChange={setPage}
          note={str.showing((page - 1) * pageSize! + 1, Math.min(page * pageSize!, sorted.length), sorted.length)} />
      )}
    </div>
  );
}

/* Inline editor for a DataTable cell. Shows the rendered value until opened. */
function EditableCell<R>({ row, col }: { row: R; col: DataColumn<R> }) {
  const e = col.edit!;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const open = () => { setDraft(String(e.value(row) ?? "")); setError(null); setEditing(true); };
  const save = async () => {
    const err = e.validate?.(draft, row) ?? null;
    if (err) { setError(err); return; }
    setSaving(true);
    try { await e.onCommit(row, draft); setEditing(false); }
    catch (x) { setError(x instanceof Error ? x.message : "Could not save"); }
    finally { setSaving(false); }
  };
  const keys = (k: ReactKeyboardEvent) => {
    if (k.key === "Enter") { k.preventDefault(); void save(); }
    else if (k.key === "Escape") { k.preventDefault(); k.stopPropagation(); setEditing(false); }
  };
  if (!editing) {
    return (
      <button type="button" className="tw-cell-edit" onDoubleClick={open} onClick={(ev) => ev.detail === 0 && open()} onKeyDown={(k) => { if (k.key === "Enter" || k.key === "F2") { k.preventDefault(); open(); } }}
        aria-label={`Edit ${col.header}`} title="Double-click or press Enter to edit">
        {col.render(row)}<Icon name="edit" size={12} className="tw-cell-edit__icon" />
      </button>
    );
  }
  return (
    <span className="tw-cell-edit__box">
      {e.type === "select" ? (
        <select autoFocus className="tw-select tw-cell-edit__input" value={draft} aria-label={col.header} aria-invalid={!!error || undefined} disabled={saving}
          onChange={(x) => setDraft(x.target.value)} onKeyDown={keys} onBlur={() => void save()}>
          {e.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input autoFocus className="tw-input tw-cell-edit__input" type={e.type === "number" ? "number" : "text"} value={draft} aria-label={col.header}
          aria-invalid={!!error || undefined} disabled={saving} onChange={(x) => setDraft(x.target.value)} onKeyDown={keys} onBlur={() => void save()}
          onFocus={(x) => x.target.select()} />
      )}
      {error && <span className="tw-hint tw-hint--error" role="alert">{error}</span>}
    </span>
  );
}
