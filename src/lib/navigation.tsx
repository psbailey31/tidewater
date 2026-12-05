import { Fragment, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "./icons";
import { Pagination } from "./kit";
import { useStrings } from "./strings";

/* ---------- Sidebar ---------- */
export function Sidebar({ brand, children, footer }: { brand?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <nav className="tw-sidebar" aria-label="Main">
      {brand && <div className="tw-sidebar__brand">{brand}</div>}
      <div className="tw-sidebar__body">{children}</div>
      {footer && <div className="tw-sidebar__foot">{footer}</div>}
    </nav>
  );
}
export const NavGroup = ({ label, children }: { label?: string; children: ReactNode }) => (
  <div className="tw-navgroup">{label && <div className="tw-navgroup__label">{label}</div>}{children}</div>
);
export function NavItem({ label, icon, count, active, href = "#", onClick }: { label: string; icon?: ReactNode; count?: ReactNode; active?: boolean; href?: string; onClick?: () => void }) {
  return (
    <a href={href} className={`tw-navitem${active ? " is-active" : ""}`} aria-current={active ? "page" : undefined}
      onClick={(e) => { if (onClick) { e.preventDefault(); onClick(); } }}>
      {icon && <span className="tw-navitem__icon">{icon}</span>}<span className="tw-navitem__label">{label}</span>
      {count !== undefined && <span className="tw-navitem__count">{count}</span>}
    </a>
  );
}

/* ---------- Tree ---------- */
export type TreeNode = { id: string; label: string; count?: number; children?: TreeNode[] };
function Branch({ node, depth, selected, onSelect, open, toggle }: { node: TreeNode; depth: number; selected?: string; onSelect: (id: string) => void; open: Set<string>; toggle: (id: string) => void }) {
  const isOpen = open.has(node.id);
  return (
    <li role="treeitem" aria-expanded={node.children ? isOpen : undefined} aria-selected={selected === node.id}>
      <div className={`tw-tree__row${selected === node.id ? " on" : ""}`} style={{ paddingLeft: 6 + depth * 16 }}>
        <button className="tw-tree__twist" tabIndex={-1} aria-hidden={!node.children} disabled={!node.children} onClick={() => toggle(node.id)}>
          {node.children && <Icon name={isOpen ? "chevron-down" : "chevron-right"} size={14} />}
        </button>
        <button className="tw-tree__name" onClick={() => onSelect(node.id)}
          onKeyDown={(e) => { if (node.children && (e.key === "ArrowRight") !== isOpen && (e.key === "ArrowRight" || e.key === "ArrowLeft")) toggle(node.id); }}>
          {node.label}
        </button>
        {node.count !== undefined && <span className="tw-sub">{node.count}</span>}
      </div>
      {node.children && isOpen && (
        <ul role="group">{node.children.map((c) => <Branch key={c.id} node={c} depth={depth + 1} selected={selected} onSelect={onSelect} open={open} toggle={toggle} />)}</ul>
      )}
    </li>
  );
}
/** Collapsible tree. Left/Right arrows collapse and expand. */
export function Tree({ nodes, selected, onSelect, defaultOpen = [] }: { nodes: TreeNode[]; selected?: string; onSelect: (id: string) => void; defaultOpen?: string[] }) {
  const [open, setOpen] = useState(() => new Set(defaultOpen));
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  return <ul className="tw-tree" role="tree">{nodes.map((n) => <Branch key={n.id} node={n} depth={0} selected={selected} onSelect={onSelect} open={open} toggle={toggle} />)}</ul>;
}

/* ---------- DataTable: sortable headers + row selection ---------- */
export type DataColumn<R> = {
  key: string;
  /** Column title shown in the header. */
  header: string;
  render: (r: R) => ReactNode;
  /** Makes the column sortable by the value this returns. Strings sort naturally ("R-99" before "R-100"), dates by time, empty values last. */
  sort?: (r: R) => string | number | Date | null | undefined;
  /** Full control over the order instead of `sort`, for example a status order. Return < 0 when a comes first. */
  compare?: (a: R, b: R) => number;
  /** Direction used on the first click. Default "asc"; "desc" suits dates and counts. */
  firstDir?: "asc" | "desc";
  /** Inline editing: Enter or double-click opens the editor, Enter saves, Esc cancels. */
  edit?: {
    value: (r: R) => string | number;
    onCommit: (r: R, value: string) => void | Promise<void>;
    type?: "text" | "number" | "select";
    options?: { value: string; label: string }[];
    /** Return an error message to keep the editor open. */
    validate?: (value: string, r: R) => string | null;
  };
  /** Value used by toCSV/downloadCSV. Falls back to `sort`, then to render() when it returns text. */
  exportValue?: (r: R) => string | number | null | undefined;
  align?: "left" | "right"; width?: number | string;
};
export type SortState = { key: string; dir: "asc" | "desc" } | null;

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
function compareValues(x: unknown, y: unknown) {
  const empty = (v: unknown) => v === null || v === undefined || v === "";
  if (empty(x) || empty(y)) return empty(x) === empty(y) ? 0 : empty(x) ? 1 : -1;
  if (x instanceof Date && y instanceof Date) return x.getTime() - y.getTime();
  if (typeof x === "number" && typeof y === "number") return x - y;
  return collator.compare(String(x), String(y));
}

/** Table header cell that toggles sort direction. Usable on its own in any table. */
export function TableHeader({ label, sortable, dir, onSort, align }: { label: string; sortable?: boolean; dir?: "asc" | "desc" | null; onSort?: () => void; align?: "left" | "right" }) {
  if (!sortable) return <th style={{ textAlign: align }}>{label}</th>;
  return (
    <th aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"} style={{ textAlign: align }}>
      <button className="tw-th-sort" onClick={onSort}>{label}<Icon name={dir === "asc" ? "arrow-up" : dir === "desc" ? "arrow-down" : "chevrons-up-down"} size={12} className={dir ? undefined : "tw-th-sort__idle"} /></button>
    </th>
  );
}

export function DataTable<R>({ columns, rows, rowKey, selectable, selected, onSelectChange, density = "comfortable", empty, loading,
  pageSize, page: pageProp, onPageChange, hiddenColumns, onRowClick, defaultSort = null, sort: sortProp, onSortChange, manualSort, expandable, stickyFirst, cards }: {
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
  /** Detail shown under a row when its chevron is opened. */
  expandable?: (r: R) => ReactNode;
  /** Keeps the first column in view while the table scrolls sideways. */
  stickyFirst?: boolean;
  /** Below 640px, shows each row as a card with labelled fields. */
  cards?: boolean;
  onRowClick?: (r: R) => void;
}) {
  const str = useStrings();
  const [ownSort, setOwnSort] = useState<SortState>(defaultSort);
  const sort = sortProp !== undefined ? sortProp : ownSort;
  const setSort = (next: SortState) => { if (sortProp === undefined) setOwnSort(next); onSortChange?.(next); };
  const [ownPage, setOwnPage] = useState(1);
  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sort?.key);
    if (manualSort || !sort || !col || (!col.sort && !col.compare)) return rows;
    const cmp = col.compare ?? ((a: R, b: R) => compareValues(col.sort!(a), col.sort!(b)));
    const sign = sort.dir === "asc" ? 1 : -1;
    // Stable: equal rows keep their original order. Empty sort values stay last in both directions.
    return rows.map((r, i) => [r, i] as const).sort(([a, i], [b, j]) => {
      if (!col.compare) {
        const ea = col.sort!(a), eb = col.sort!(b);
        const ae = ea === null || ea === undefined || ea === "", be = eb === null || eb === undefined || eb === "";
        if (ae !== be) return ae ? 1 : -1;
      }
      return cmp(a, b) * sign || i - j;
    }).map(([r]) => r);
  }, [rows, columns, sort, manualSort]);
  const pages = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const page = Math.min(pageProp ?? ownPage, pages);
  const setPage = (p: number) => { onPageChange ? onPageChange(p) : setOwnPage(p); };
  const view = pageSize ? sorted.slice((page - 1) * pageSize, page * pageSize) : sorted;
  const cols = hiddenColumns?.length ? columns.filter((c) => !hiddenColumns.includes(c.key)) : columns;

  const sel = new Set(selected ?? []);
  const allOn = view.length > 0 && view.every((r) => sel.has(rowKey(r)));
  const some = !allOn && view.some((r) => sel.has(rowKey(r)));
  const toggle = (id: string) => { const n = new Set(sel); n.has(id) ? n.delete(id) : n.add(id); onSelectChange?.([...n]); };
  const toggleAll = () => {
    const n = new Set(sel);
    view.forEach((r) => (allOn ? n.delete(rowKey(r)) : n.add(rowKey(r))));
    onSelectChange?.([...n]);
  };
  const [openRows, setOpenRows] = useState<Set<string>>(new Set());
  const toggleOpen = (id: string) => setOpenRows((o) => { const n = new Set(o); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const span = cols.length + (selectable ? 1 : 0) + (expandable ? 1 : 0);
  const cls = ["tw-table", density === "compact" && "tw-table--dense", stickyFirst && "tw-table--sticky", cards && "tw-table--cards"].filter(Boolean).join(" ");

  return (
    <div className="tw-datatable">
      <div className="tw-table-wrap">
        <table className={cls}>
          <thead>
            <tr>
              {expandable && <th style={{ width: 32 }}><span className="tw-sr">Details</span></th>}
              {selectable && (
                <th style={{ width: 32 }}>
                  <input type="checkbox" className="tw-cb" aria-label={str.selectAll} checked={allOn} ref={(el) => { if (el) el.indeterminate = some; }}
                    onChange={toggleAll} />
                </th>
              )}
              {cols.map((c) => (
                <TableHeader key={c.key} label={c.header} sortable={!!(c.sort || c.compare)} align={c.align}
                  dir={sort?.key === c.key ? sort.dir : null}
                  onSort={() => {
                    // Click cycles: first direction → the other → unsorted.
                    const first = c.firstDir ?? "asc", other = first === "asc" ? "desc" : "asc";
                    setSort(sort?.key !== c.key ? { key: c.key, dir: first } : sort.dir === first ? { key: c.key, dir: other } : null);
                  }} />
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: Math.min(pageSize ?? 4, 6) }, (_, i) => (
              <tr key={`sk${i}`}>{Array.from({ length: span }, (_, j) => <td key={j}><span className="tw-skeleton" style={{ width: j === 0 ? "70%" : "50%", height: 10 }} /></td>)}</tr>
            ))}
            {!loading && view.length === 0 && <tr className="is-empty"><td colSpan={span}>{empty ?? <div className="tw-empty">{str.noRows}</div>}</td></tr>}
            {!loading && view.map((r) => {
              const id = rowKey(r);
              const isOpen = openRows.has(id);
              return (
                <Fragment key={id}>
                  <tr aria-selected={selectable ? sel.has(id) : undefined} className={[onRowClick && "is-clickable", isOpen && "is-open"].filter(Boolean).join(" ") || undefined}
                    onClick={onRowClick && ((e) => { if (!(e.target as HTMLElement).closest("input,button,a,select,.tw-cell-edit")) onRowClick(r); })}>
                    {expandable && (
                      <td className="tw-table__toggle">
                        <button type="button" className="tw-btn tw-btn--ghost tw-btn--icon tw-btn--sm" aria-expanded={isOpen} aria-label={`Details for ${id}`} onClick={() => toggleOpen(id)}>
                          <Icon name={isOpen ? "chevron-down" : "chevron-right"} size={14} />
                        </button>
                      </td>
                    )}
                    {selectable && <td><input type="checkbox" className="tw-cb" aria-label={str.selectRow(id)} checked={sel.has(id)} onChange={() => toggle(id)} /></td>}
                    {cols.map((c) => (
                      <td key={c.key} data-label={c.header} style={{ textAlign: c.align, width: c.width }}>
                        {c.edit ? <EditableCell row={r} col={c} /> : c.render(r)}
                      </td>
                    ))}
                  </tr>
                  {expandable && isOpen && <tr className="tw-table__detail"><td colSpan={span}>{expandable(r)}</td></tr>}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {pageSize && !loading && sorted.length > pageSize && (
        <Pagination page={page} pages={pages} onChange={setPage}
          note={str.showing((page - 1) * pageSize + 1, Math.min(page * pageSize, sorted.length), sorted.length)} />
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
  const keys = (k: React.KeyboardEvent) => {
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
