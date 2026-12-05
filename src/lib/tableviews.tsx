import { useState } from "react";
import type { FormEvent } from "react";
import { Button, IconButton, Input } from "./core";
import { Icon } from "./icons";
import { useLocalStorage } from "./hooks";
import { Popover } from "./overlays";
import { useStrings } from "./strings";

/** A named table setup: whatever you need to bring a table back to how it looked, such as sort, hidden columns, widths, order, filters and search. */
export type SavedView<V> = { id: string; name: string; state: V };

/* Same value, ignoring key order in objects. */
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a).filter((k) => (a as Record<string, unknown>)[k] !== undefined);
  const kb = Object.keys(b).filter((k) => (b as Record<string, unknown>)[k] !== undefined);
  return ka.length === kb.length && ka.every((k) => same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

/** Saved views kept in localStorage under `storageKey`. Spread the result into <SavedViews>. */
export function useSavedViews<V>(storageKey: string, initial: SavedView<V>[] = []) {
  const [views, setViews] = useLocalStorage<SavedView<V>[]>(`tw-views:${storageKey}`, initial);
  const onSave = (name: string, state: V) => {
    const id = `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    setViews((v) => [...v, { id, name, state }]);
    return id;
  };
  const onUpdate = (id: string, state: V) => setViews((v) => v.map((x) => (x.id === id ? { ...x, state } : x)));
  const onDelete = (id: string) => setViews((v) => v.filter((x) => x.id !== id));
  return { views, onSave, onUpdate, onDelete };
}

/** A Views button. People pick a saved setup, save the current one under a name, or update or delete one. */
export function SavedViews<V>({ views, current, onApply, onSave, onUpdate, onDelete, defaultState }: {
  views: SavedView<V>[];
  /** The table's setup right now. It is compared with the active view to show when it has changed. */
  current: V;
  /** Called when someone picks a view. Put its state back into your table props. `view` is null for the default. */
  onApply: (state: V, view: SavedView<V> | null) => void;
  /** Called with a name and the current state. Return the new id so the view becomes the active one. */
  onSave: (name: string, state: V) => string | void;
  onUpdate?: (id: string, state: V) => void;
  onDelete?: (id: string) => void;
  /** Adds a "Default view" entry that applies this state. */
  defaultState?: V;
}) {
  const str = useStrings();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const active = views.find((v) => v.id === activeId) ?? null;
  const base = active ? active.state : defaultState;
  const changed = base !== undefined && !same(base, current);
  const apply = (view: SavedView<V> | null) => { setActiveId(view?.id ?? null); onApply(view ? view.state : (defaultState as V), view); };
  const save = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    const id = onSave(n, current);
    if (typeof id === "string") setActiveId(id);
    setName("");
  };
  return (
    <Popover align="end" title={str.views}
      trigger={(p) => (
        <Button {...p} size="sm" icon={<Icon name="filter" />}>
          {str.views}: {active?.name ?? str.defaultView}{changed && <span className="tw-sub"> · {str.viewModified}</span>}
        </Button>
      )}>
      <div className="tw-views">
        {(defaultState !== undefined || views.length > 0) ? (
          <ul className="tw-views__list">
            {defaultState !== undefined && (
              <li><button type="button" className="tw-views__pick" aria-current={active === null ? "true" : undefined} onClick={() => apply(null)}>
                <span className="tw-views__check">{active === null && <Icon name="check" size={14} />}</span>{str.defaultView}
              </button></li>
            )}
            {views.map((v) => (
              <li key={v.id}>
                <button type="button" className="tw-views__pick" aria-current={v.id === activeId ? "true" : undefined} onClick={() => apply(v)}>
                  <span className="tw-views__check">{v.id === activeId && <Icon name="check" size={14} />}</span>{v.name}
                </button>
                {onDelete && (
                  <IconButton label={str.deleteView(v.name)} size="sm" variant="ghost" onClick={() => { onDelete(v.id); if (v.id === activeId) setActiveId(null); }}>
                    <Icon name="trash" size={14} />
                  </IconButton>
                )}
              </li>
            ))}
          </ul>
        ) : <p className="tw-sub">{str.noViews}</p>}
        {active && changed && onUpdate && (
          <Button size="sm" block onClick={() => onUpdate(active.id, current)}>{str.updateView(active.name)}</Button>
        )}
        <form className="tw-views__save" onSubmit={save}>
          <Input aria-label={str.viewName} placeholder={str.viewName} value={name} onChange={(e) => setName(e.target.value)} />
          <Button type="submit" size="sm" variant="primary" disabled={!name.trim()}>{str.saveView}</Button>
        </form>
      </div>
    </Popover>
  );
}
