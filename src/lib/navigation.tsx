import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "./icons";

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
export type DataColumn<R> = { key: string; header: string; render: (r: R) => ReactNode; sort?: (r: R) => string | number; align?: "left" | "right"; width?: number | string };
type SortState = { key: string; dir: "asc" | "desc" } | null;

/** Table header cell that toggles sort direction. Usable on its own in any table. */
export function TableHeader({ label, sortable, dir, onSort, align }: { label: string; sortable?: boolean; dir?: "asc" | "desc" | null; onSort?: () => void; align?: "left" | "right" }) {
  if (!sortable) return <th style={{ textAlign: align }}>{label}</th>;
  return (
    <th aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"} style={{ textAlign: align }}>
      <button className="tw-th-sort" onClick={onSort}>{label}<Icon name={dir === "asc" ? "arrow-up" : dir === "desc" ? "arrow-down" : "chevrons-up-down"} size={12} className={dir ? undefined : "tw-th-sort__idle"} /></button>
    </th>
  );
}

export function DataTable<R>({ columns, rows, rowKey, selectable, selected, onSelectChange, density = "comfortable", empty, loading }: {
  columns: DataColumn<R>[]; rows: R[]; rowKey: (r: R) => string;
  selectable?: boolean; selected?: string[]; onSelectChange?: (ids: string[]) => void;
  density?: "comfortable" | "compact"; empty?: ReactNode; loading?: boolean;
}) {
  const [sort, setSort] = useState<SortState>(null);
  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sort?.key);
    if (!col?.sort || !sort) return rows;
    const f = col.sort;
    return [...rows].sort((a, b) => { const x = f(a), y = f(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.dir === "asc" ? 1 : -1); });
  }, [rows, columns, sort]);
  const sel = new Set(selected ?? []);
  const allOn = rows.length > 0 && rows.every((r) => sel.has(rowKey(r)));
  const some = !allOn && rows.some((r) => sel.has(rowKey(r)));
  const toggle = (id: string) => { const n = new Set(sel); n.has(id) ? n.delete(id) : n.add(id); onSelectChange?.([...n]); };
  const span = columns.length + (selectable ? 1 : 0);

  return (
    <table className={`tw-table${density === "compact" ? " tw-table--dense" : ""}`}>
      <thead>
        <tr>
          {selectable && (
            <th style={{ width: 32 }}>
              <input type="checkbox" className="tw-cb" aria-label="Select all" checked={allOn} ref={(el) => { if (el) el.indeterminate = some; }}
                onChange={() => onSelectChange?.(allOn ? [] : rows.map(rowKey))} />
            </th>
          )}
          {columns.map((c) => (
            <TableHeader key={c.key} label={c.header} sortable={!!c.sort} align={c.align}
              dir={sort?.key === c.key ? sort.dir : null}
              onSort={() => setSort((s) => (s?.key !== c.key ? { key: c.key, dir: "asc" } : s.dir === "asc" ? { key: c.key, dir: "desc" } : null))} />
          ))}
        </tr>
      </thead>
      <tbody>
        {loading && Array.from({ length: 4 }, (_, i) => (
          <tr key={`sk${i}`}>{Array.from({ length: span }, (_, j) => <td key={j}><span className="tw-skeleton" style={{ width: j === 0 ? "70%" : "50%", height: 10 }} /></td>)}</tr>
        ))}
        {!loading && sorted.length === 0 && <tr className="is-empty"><td colSpan={span}>{empty ?? <div className="tw-empty">No rows</div>}</td></tr>}
        {!loading && sorted.map((r) => {
          const id = rowKey(r);
          return (
            <tr key={id} aria-selected={selectable ? sel.has(id) : undefined}>
              {selectable && <td><input type="checkbox" className="tw-cb" aria-label={`Select ${id}`} checked={sel.has(id)} onChange={() => toggle(id)} /></td>}
              {columns.map((c) => <td key={c.key} style={{ textAlign: c.align, width: c.width }}>{c.render(r)}</td>)}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
