import { useEffect, useId, useRef, useState } from "react";
import type { DragEvent, KeyboardEvent, ReactNode } from "react";
import { Icon } from "./icons";
import { useStrings } from "./strings";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");

/** Moves `from` to position `to` in a copy of the list. Use it to build your own reorder handlers. */
export function reorderList<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, item);
  return next;
}

/* ---------- KanbanBoard ---------- */

/** One column of a board. `items` is that column's cards, in order. */
export type KanbanColumn<T> = {
  id: string;
  title: ReactNode;
  /** Plain-text name used by screen readers when `title` is not a string. Defaults to `title`. */
  label?: string;
  items: T[];
  /** Most cards the column takes. A full column refuses more, and its count turns red when it is over. */
  limit?: number;
};

type Pos = { col: number; index: number };

/** Returns the columns with the card with this key taken out and put at `to`. Returns the input when the card is not found. */
export function moveCard<T>(columns: KanbanColumn<T>[], itemKey: (item: T) => string, key: string, to: Pos): KanbanColumn<T>[] {
  let item: T | undefined, from: Pos | null = null;
  columns.forEach((c, ci) => c.items.forEach((it, ii) => { if (itemKey(it) === key) { item = it; from = { col: ci, index: ii }; } }));
  if (!from || item === undefined) return columns;
  const f: Pos = from;
  return columns.map((c, ci) => {
    let items = c.items;
    if (ci === f.col) items = items.filter((_, i) => i !== f.index);
    if (ci === to.col) {
      // Dropping lower in the same column: the removal above shifts the target up by one.
      const at = ci === f.col && to.index > f.index ? to.index - 1 : to.index;
      items = items.slice();
      items.splice(Math.max(0, Math.min(at, items.length)), 0, item as T);
    }
    return items === c.items ? c : { ...c, items };
  });
}

const where = (col: KanbanColumn<unknown>) => col.label ?? (typeof col.title === "string" ? col.title : col.id);

/**
 * Columns of cards that move between columns by drag and drop or by keyboard.
 * Keyboard: focus a card, press Space to pick it up, move it with the arrow keys
 * (up and down inside a column, left and right between columns), Space to drop, Esc to put it back.
 * Every step is announced to screen readers. The board is controlled: it calls `onChange` with the new columns.
 * Mouse drag uses the browser's drag and drop, which does not work on touch screens; the keyboard route
 * and your own "Move to…" menu are the way there.
 */
export function KanbanBoard<T>({ columns, onChange, itemKey, itemLabel, renderCard, label = "Board", empty }: {
  columns: KanbanColumn<T>[];
  onChange: (columns: KanbanColumn<T>[]) => void;
  /** A stable unique id for a card. */
  itemKey: (item: T) => string;
  /** Plain-text name of a card, used for its accessible name and for announcements. */
  itemLabel: (item: T) => string;
  /** The card's content. */
  renderCard: (item: T) => ReactNode;
  /** Accessible name of the board. */
  label?: string;
  /** Shown in a column with no cards. */
  empty?: ReactNode;
}) {
  const str = useStrings();
  const hintId = useId();
  const root = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<Pos | null>(null);
  const [grab, setGrab] = useState<{ key: string; snapshot: KanbanColumn<T>[] } | null>(null);
  const [say, setSay] = useState("");

  const find = (key: string): Pos | null => {
    for (let c = 0; c < columns.length; c++) {
      const i = columns[c].items.findIndex((it) => itemKey(it) === key);
      if (i >= 0) return { col: c, index: i };
    }
    return null;
  };
  const full = (to: Pos, key: string) => {
    const col = columns[to.col];
    const from = find(key);
    return col.limit !== undefined && from?.col !== to.col && col.items.length >= col.limit;
  };
  // Keep keyboard focus on the card as it moves between columns.
  useEffect(() => {
    if (!grab) return;
    const el = [...(root.current?.querySelectorAll<HTMLElement>("[data-tw-key]") ?? [])].find((n) => n.dataset.twKey === grab.key);
    if (el && document.activeElement !== el) el.focus({ preventScroll: false });
  }, [grab, columns]);

  const labelOf = (key: string) => { const p = find(key); return p ? itemLabel(columns[p.col].items[p.index]) : ""; };

  const onKey = (e: KeyboardEvent, key: string) => {
    const p = find(key);
    if (!p) return;
    if (!grab) {
      if (e.key === " ") {
        e.preventDefault();
        setGrab({ key, snapshot: columns });
        setSay(str.grabbed(labelOf(key), p.index + 1, columns[p.col].items.length));
      }
      return;
    }
    if (grab.key !== key) return;
    const name = labelOf(key);
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setGrab(null);
      setSay(str.dropped(name, p.index + 1, columns[p.col].items.length, where(columns[p.col])));
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onChange(grab.snapshot);
      setGrab(null);
      setSay(str.cancelledMove(name));
    } else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      let to: Pos = p;
      if (e.key === "ArrowUp") to = { col: p.col, index: Math.max(0, p.index - 1) };
      if (e.key === "ArrowDown") to = { col: p.col, index: Math.min(columns[p.col].items.length - 1, p.index + 1) };
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        // Step over columns that are full, so one full column does not block the way to the next.
        const dir = e.key === "ArrowLeft" ? -1 : 1;
        let c = p.col + dir;
        let blocked: number | null = null;
        while (c >= 0 && c < columns.length && full({ col: c, index: 0 }, key)) { blocked ??= c; c += dir; }
        if (c < 0 || c >= columns.length) {
          if (blocked !== null) setSay(`${where(columns[blocked])}: ${str.limitOf(columns[blocked].items.length, columns[blocked].limit!)}`);
          return;
        }
        to = { col: c, index: Math.min(p.index, columns[c].items.length) };
      }
      if (to.col === p.col && to.index === p.index) return;
      const next = moveCard(columns, itemKey, key, to.col === p.col && to.index > p.index ? { col: to.col, index: to.index + 1 } : to);
      onChange(next);
      setSay(str.movedTo(name, to.index + 1, next[to.col].items.length, to.col === p.col ? undefined : where(next[to.col])));
    }
  };

  const overList = (e: DragEvent, col: number, index: number) => {
    if (!drag) return;
    e.preventDefault();
    e.stopPropagation();
    let at = index;
    const t = e.currentTarget as HTMLElement;
    if (index < columns[col].items.length) {
      const r = t.getBoundingClientRect();
      at = e.clientY > r.top + r.height / 2 ? index + 1 : index;
    }
    setOver((o) => (o && o.col === col && o.index === at ? o : { col, index: at }));
  };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    if (drag && over && !full(over, drag)) onChange(moveCard(columns, itemKey, drag, over));
    setDrag(null);
    setOver(null);
  };

  return (
    <div className="tw-kan" ref={root} role="group" aria-label={label}
      onBlur={(e) => {
        // Drop the card when focus goes to something else. A null target is the card being re-mounted in another column.
        const t = e.relatedTarget as HTMLElement | null;
        if (grab && t && t.dataset.twKey !== grab.key) setGrab(null);
      }}>
      <p id={hintId} className="tw-sr">{str.grabHint}</p>
      <div className="tw-sr" role="status" aria-live="assertive">{say}</div>
      {columns.map((col, ci) => {
        const count = col.items.length;
        const isOver = over?.col === ci && drag !== null;
        return (
          <section key={col.id} className={cx("tw-kan__col", isOver && "is-over", col.limit !== undefined && count > col.limit && "is-full")} aria-label={where(col)}>
            <header className="tw-kan__head">
              <h3 className="tw-kan__title">{col.title}</h3>
              <span className={cx("tw-kan__count", col.limit !== undefined && count > col.limit && "is-bad")}>
                {col.limit !== undefined ? str.limitOf(count, col.limit) : count}
              </span>
            </header>
            <ul className="tw-kan__list" role="list"
              onDragOver={(e) => overList(e, ci, count)} onDrop={drop}>
              {col.items.map((it, ii) => {
                const key = itemKey(it);
                return (
                  <li key={key} className={cx("tw-kan__card", drag === key && "is-dragging", grab?.key === key && "is-grabbed")}
                    data-tw-key={key} tabIndex={0} draggable aria-describedby={hintId} aria-roledescription="draggable card"
                    aria-label={itemLabel(it)} aria-grabbed={grab?.key === key || undefined}
                    onKeyDown={(e) => onKey(e, key)}
                    onDragStart={(e) => { setDrag(key); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", key); }}
                    onDragEnd={() => { setDrag(null); setOver(null); }}
                    onDragOver={(e) => overList(e, ci, ii)} onDrop={drop}>
                    {over?.col === ci && over.index === ii && drag && drag !== key && <span className="tw-kan__line" aria-hidden="true" />}
                    {renderCard(it)}
                  </li>
                );
              })}
              {over?.col === ci && over.index >= count && drag && <li className="tw-kan__tail" aria-hidden="true"><span className="tw-kan__line" /></li>}
              {count === 0 && <li className="tw-kan__empty">{empty ?? str.emptyColumn}</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* ---------- SortableList ---------- */

/**
 * A list people can put in order by dragging a row or by keyboard: focus the grip, press Space,
 * move with the up and down arrows, Space to drop, Esc to cancel. Controlled: it calls `onChange` with the new order.
 */
export function SortableList<T>({ items, onChange, itemKey, itemLabel, renderItem, label = "List", className }: {
  items: T[];
  onChange: (items: T[]) => void;
  /** A stable unique id for an item. */
  itemKey: (item: T) => string;
  /** Plain-text name of an item, for the grip's accessible name and for announcements. */
  itemLabel: (item: T) => string;
  /** The row's content. The grip is added for you. */
  renderItem: (item: T, index: number) => ReactNode;
  /** Accessible name of the list. */
  label?: string;
  className?: string;
}) {
  const str = useStrings();
  const hintId = useId();
  const root = useRef<HTMLUListElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [grab, setGrab] = useState<{ index: number; snapshot: T[] } | null>(null);
  const [say, setSay] = useState("");

  useEffect(() => {
    if (!grab) return;
    const el = root.current?.querySelectorAll<HTMLElement>("[data-tw-grip]")[grab.index];
    if (el && document.activeElement !== el) el.focus();
  }, [grab, items]);

  const onKey = (e: KeyboardEvent, i: number) => {
    const name = itemLabel(items[i]);
    if (!grab) {
      if (e.key === " ") { e.preventDefault(); setGrab({ index: i, snapshot: items }); setSay(str.grabbed(name, i + 1, items.length)); }
      return;
    }
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); setGrab(null); setSay(str.dropped(name, i + 1, items.length)); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onChange(grab.snapshot); setGrab(null); setSay(str.cancelledMove(name)); }
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const to = Math.max(0, Math.min(items.length - 1, i + (e.key === "ArrowUp" ? -1 : 1)));
      if (to === i) return;
      onChange(reorderList(items, i, to));
      setGrab({ ...grab, index: to });
      setSay(str.movedTo(name, to + 1, items.length));
    }
  };
  const drop = () => {
    if (drag !== null && over !== null) onChange(reorderList(items, drag, over > drag ? over - 1 : over));
    setDrag(null);
    setOver(null);
  };

  return (
    <>
      <p id={hintId} className="tw-sr">{str.grabHint}</p>
      <div className="tw-sr" role="status" aria-live="assertive">{say}</div>
      <ul ref={root} className={cx("tw-sort", className)} aria-label={label}
        onDragOver={(e) => { if (drag !== null) { e.preventDefault(); setOver(items.length); } }} onDrop={(e) => { e.preventDefault(); drop(); }}>
        {items.map((it, i) => (
          <li key={itemKey(it)} className={cx("tw-sort__row", drag === i && "is-dragging", grab?.index === i && "is-grabbed", over === i && drag !== null && drag !== i && "is-target")}
            draggable onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", itemKey(it)); }}
            onDragEnd={() => { setDrag(null); setOver(null); }}
            onDragOver={(e) => {
              if (drag === null) return;
              e.preventDefault(); e.stopPropagation();
              const r = e.currentTarget.getBoundingClientRect();
              setOver(e.clientY > r.top + r.height / 2 ? i + 1 : i);
            }}
            onDrop={(e) => { e.preventDefault(); e.stopPropagation(); drop(); }}>
            <span className="tw-sort__grip" role="button" tabIndex={0} data-tw-grip="" aria-label={str.dragHandle(itemLabel(it))}
              aria-describedby={hintId} aria-pressed={grab?.index === i}
              onKeyDown={(e) => onKey(e, i)}
              onBlur={(e) => { const t = e.relatedTarget as HTMLElement | null; if (grab?.index === i && t && t !== e.currentTarget) setGrab(null); }}>
              <Icon name="grip" size={16} />
            </span>
            <div className="tw-sort__body">{renderItem(it, i)}</div>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ---------- Checklist ---------- */

export type ChecklistItem = {
  id: string;
  label: string;
  /** A sentence under the label. */
  description?: string;
  done: boolean;
  /** A button or link for the step, shown on the right while it is not done. */
  action?: ReactNode;
};

/**
 * A "Get started" panel: a title, progress bar and a list of steps people tick off.
 * Controlled: `onToggle` is called with the step id and the new state. Leave `onToggle` out when steps complete by themselves.
 * It collapses to its header, and `onDismiss` adds a close button.
 */
export function Checklist({ title = "Get started", items, onToggle, onDismiss, defaultOpen = true, doneMessage }: {
  title?: ReactNode;
  items: ChecklistItem[];
  onToggle?: (id: string, done: boolean) => void;
  /** Adds a close button. Hide the panel yourself and remember that it was dismissed. */
  onDismiss?: () => void;
  defaultOpen?: boolean;
  /** Shown in place of the list when every step is done. */
  doneMessage?: ReactNode;
}) {
  const str = useStrings();
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const done = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;
  const complete = items.length > 0 && done === items.length;
  return (
    <section className="tw-todo" aria-labelledby={`${id}-t`}>
      <header className="tw-todo__head">
        <div className="tw-todo__titles">
          <h3 id={`${id}-t`} className="tw-todo__title">{title}</h3>
          <span className="tw-sub">{str.stepsDone(done, items.length)}</span>
        </div>
        <div className="tw-todo__tools">
          <button type="button" className="tw-todo__toggle" aria-expanded={open} aria-controls={`${id}-l`}
            aria-label={open ? str.hideChecklist : str.showChecklist} onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? "chevron-up" : "chevron-down"} size={16} />
          </button>
          {onDismiss && <button type="button" className="tw-todo__toggle" aria-label={str.dismiss} onClick={onDismiss}><Icon name="x" size={16} /></button>}
        </div>
      </header>
      <div className="tw-progress" role="progressbar" aria-label={typeof title === "string" ? title : undefined} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <span className={cx("tw-progress__bar", complete && "tw-progress__bar--ok")} style={{ width: `${pct}%` }} />
      </div>
      <div id={`${id}-l`} hidden={!open}>
        {complete && doneMessage ? <p className="tw-todo__done">{doneMessage}</p> : (
          <ul className="tw-todo__list" role="list">
            {items.map((it) => (
              <li key={it.id} className={cx("tw-todo__item", it.done && "is-done")}>
                {onToggle ? (
                  <label className="tw-todo__row">
                    <input type="checkbox" className="tw-todo__box" checked={it.done} onChange={(e) => onToggle(it.id, e.target.checked)} />
                    <span className="tw-todo__mark" aria-hidden="true">{it.done && <Icon name="check" size={12} />}</span>
                    <span className="tw-todo__text">
                      <span className="tw-todo__label">{it.label}</span>
                      {it.description && <span className="tw-sub">{it.description}</span>}
                    </span>
                  </label>
                ) : (
                  <div className="tw-todo__row">
                    <span className="tw-todo__mark" aria-hidden="true">{it.done && <Icon name="check" size={12} />}</span>
                    <span className="tw-todo__text">
                      <span className="tw-todo__label">{it.label}<span className="tw-sr">{it.done ? ", done" : ", to do"}</span></span>
                      {it.description && <span className="tw-sub">{it.description}</span>}
                    </span>
                  </div>
                )}
                {!it.done && it.action && <span className="tw-todo__action">{it.action}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
