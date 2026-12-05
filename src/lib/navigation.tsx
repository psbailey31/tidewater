import { useState } from "react";
import type { MouseEvent, ReactNode, ThHTMLAttributes } from "react";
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
  /** Shown in group subtotal rows and the totals row, for example the sum of a column. Receives every row of the group (or of the table). */
  total?: (rows: R[]) => ReactNode;
  /** Set to false to stop this column being resized when the table is `resizable`. */
  resizable?: boolean;
  /** Set to false to keep this column where it is when the table is `reorderable`. It can still be moved past by others. */
  movable?: boolean;
  align?: "left" | "right"; width?: number | string;
};
export type SortKey = { key: string; dir: "asc" | "desc" };
export type SortState = SortKey | null;

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
export function compareValues(x: unknown, y: unknown) {
  const empty = (v: unknown) => v === null || v === undefined || v === "";
  if (empty(x) || empty(y)) return empty(x) === empty(y) ? 0 : empty(x) ? 1 : -1;
  if (x instanceof Date && y instanceof Date) return x.getTime() - y.getTime();
  if (typeof x === "number" && typeof y === "number") return x - y;
  return collator.compare(String(x), String(y));
}

/** Table header cell that toggles sort direction. Usable on its own in any table. */
export function TableHeader({ label, sortable, dir, onSort, align, priority, children, thProps }: {
  label: string; sortable?: boolean; dir?: "asc" | "desc" | null; onSort?: (e: MouseEvent<HTMLButtonElement>) => void; align?: "left" | "right";
  /** Position in a multi-column sort (1, 2, 3…). Shown as a small number next to the arrow. */
  priority?: number;
  /** Extra controls placed after the label, such as a resize handle. */
  children?: ReactNode;
  /** Extra attributes for the <th>. */
  thProps?: ThHTMLAttributes<HTMLTableCellElement> & { [data: `data-${string}`]: string | undefined };
}) {
  const style = { textAlign: align, ...thProps?.style };
  if (!sortable) return <th {...thProps} style={style}>{label}{children}</th>;
  return (
    <th {...thProps} aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"} style={style}>
      <button className="tw-th-sort" onClick={onSort}>{label}<Icon name={dir === "asc" ? "arrow-up" : dir === "desc" ? "arrow-down" : "chevrons-up-down"} size={12} className={dir ? undefined : "tw-th-sort__idle"} />
        {priority !== undefined && <span className="tw-th-sort__n" aria-label={`sort ${priority}`}>{priority}</span>}
      </button>
      {children}
    </th>
  );
}

