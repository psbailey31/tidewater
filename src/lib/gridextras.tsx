import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Icon } from "./icons";
import { Modal } from "./core";
import { Portal, useEscape, useFocusTrap, useScrollLock } from "./a11y";
import type { GridItem } from "./grid";

/* ---------- Add widget ---------- */
export type WidgetChoice = { id: string; title: string; description?: ReactNode; /** A small preview, such as a Sparkline. */ preview?: ReactNode };

/**
 * A button that opens a list of widgets people can add to a dashboard. Widgets already on the dashboard
 * (`added`) are marked and cannot be added twice unless `allowDuplicates` is set.
 * Call your own state setter in `onAdd`; DashboardGrid places a widget without a layout entry below the others.
 */
export function WidgetPicker({ catalog, added = [], onAdd, label = "Add widget", title = "Add a widget", allowDuplicates = false }: {
  catalog: WidgetChoice[];
  /** Ids of the widgets already shown. */
  added?: string[];
  onAdd: (id: string) => void;
  label?: string;
  title?: string;
  allowDuplicates?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="tw-btn tw-btn--sm" onClick={() => setOpen(true)}><Icon name="plus" size={14} />{label}</button>
      <Modal open={open} title={title} onClose={() => setOpen(false)}>
        {catalog.length === 0 ? <p className="tw-sub">Nothing to add.</p> : (
          <ul className="tw-picker">
            {catalog.map((c) => {
              const has = added.includes(c.id);
              return (
                <li key={c.id} className="tw-picker__item">
                  {c.preview && <div className="tw-picker__preview" aria-hidden="true">{c.preview}</div>}
                  <div className="tw-picker__text">
                    <strong>{c.title}</strong>
                    {c.description && <span className="tw-sub">{c.description}</span>}
                  </div>
                  <button type="button" className="tw-btn tw-btn--sm" disabled={has && !allowDuplicates} aria-label={has && !allowDuplicates ? `${c.title} is already on the dashboard` : `Add ${c.title}`}
                    onClick={() => { onAdd(c.id); setOpen(false); }}>
                    {has && !allowDuplicates ? "Added" : "Add"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Modal>
    </>
  );
}

/* ---------- Saved layouts as tabs ---------- */
export type LayoutTab = { id: string; name: string; layout: GridItem[]; /** Widget ids shown on this tab, when each tab has its own set. */ widgets?: string[] };
type TabsState = { tabs: LayoutTab[]; active: string };

/**
 * Several named dashboard layouts, saved in localStorage under `key`.
 *   const lt = useLayoutTabs("ops", [{ id: "main", name: "Overview", layout: DEFAULT }]);
 *   <LayoutTabs {...lt} />   <DashboardGrid layout={lt.current.layout} onLayoutChange={lt.setLayout} … />
 */
export function useLayoutTabs(key: string | null, initial: LayoutTab[]) {
  const read = (): TabsState => {
    const fallback = { tabs: initial, active: initial[0]?.id ?? "" };
    if (!key) return fallback;
    try {
      const v = window.localStorage.getItem(key);
      if (!v) return fallback;
      const s = JSON.parse(v) as TabsState;
      return s.tabs?.length && s.tabs.some((t) => t.id === s.active) ? s : fallback;
    } catch { return fallback; }
  };
  const [state, setRaw] = useState<TabsState>(read);
  const set = useCallback((fn: (s: TabsState) => TabsState) => setRaw((s) => {
    const n = fn(s);
    if (key) try { window.localStorage.setItem(key, JSON.stringify(n)); } catch { /* storage blocked */ }
    return n;
  }), [key]);
  const current = state.tabs.find((t) => t.id === state.active) ?? state.tabs[0];
  return {
    tabs: state.tabs,
    active: current?.id ?? "",
    current,
    select: (id: string) => set((s) => (s.tabs.some((t) => t.id === id) ? { ...s, active: id } : s)),
    /** Saves the layout of the current tab. */
    setLayout: (layout: GridItem[]) => set((s) => ({ ...s, tabs: s.tabs.map((t) => (t.id === s.active ? { ...t, layout } : t)) })),
    setWidgets: (widgets: string[]) => set((s) => ({ ...s, tabs: s.tabs.map((t) => (t.id === s.active ? { ...t, widgets } : t)) })),
    /** New tab, copied from the current one unless `layout` is given. Becomes the active tab. */
    add: (name: string, layout?: GridItem[]) => set((s) => {
      const id = `tab-${Date.now().toString(36)}${Math.floor(Math.random() * 1e3)}`;
      const from = s.tabs.find((t) => t.id === s.active);
      return { tabs: [...s.tabs, { id, name: name.trim() || "Untitled", layout: layout ?? from?.layout ?? [], widgets: from?.widgets }], active: id };
    }),
    rename: (id: string, name: string) => set((s) => ({ ...s, tabs: s.tabs.map((t) => (t.id === id ? { ...t, name: name.trim() || t.name } : t)) })),
    /** Removes a tab. The last tab cannot be removed. */
    remove: (id: string) => set((s) => {
      if (s.tabs.length < 2) return s;
      const tabs = s.tabs.filter((t) => t.id !== id);
      return { tabs, active: s.active === id ? tabs[0].id : s.active };
    }),
    reset: () => set(() => ({ tabs: initial, active: initial[0]?.id ?? "" })),
  };
}

/** The tab strip for useLayoutTabs. Arrow keys move between tabs, F2 or double-click renames, and the + button saves the current layout as a new tab. */
export function LayoutTabs({ tabs, active, select, add, rename, remove, editable = true, label = "Dashboard layouts" }: {
  tabs: LayoutTab[]; active: string;
  select: (id: string) => void;
  add?: (name: string) => void;
  rename?: (id: string, name: string) => void;
  remove?: (id: string) => void;
  /** Show the add, rename and remove controls. */
  editable?: boolean;
  label?: string;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const [announce, setAnnounce] = useState("");
  const begin = (t: LayoutTab) => { if (!editable || !rename) return; setDraft(t.name); setEditing(t.id); };
  const finish = (save: boolean) => { if (editing && save && draft.trim()) rename?.(editing, draft); setEditing(null); };
  const onKey = (e: KeyboardEvent, i: number) => {
    const to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
    if (to >= 0) { e.preventDefault(); const t = tabs[(to + tabs.length) % tabs.length]; select(t.id); refs.current.get(t.id)?.focus(); }
    else if (e.key === "F2") { e.preventDefault(); begin(tabs[i]); }
    else if (e.key === "Delete" && editable && remove && tabs.length > 1) { e.preventDefault(); const name = tabs[i].name; remove(tabs[i].id); setAnnounce(`Removed ${name}`); }
  };
  useEffect(() => { if (editing === null) refs.current.get(active)?.focus({ preventScroll: true }); }, [editing, active]);
  return (
    <div className="tw-ltabs">
      <div role="tablist" aria-label={label} className="tw-ltabs__list">
        {tabs.map((t, i) => (
          editing === t.id ? (
            <input key={t.id} autoFocus className="tw-ltabs__edit" aria-label="Tab name" value={draft} maxLength={40} onChange={(e) => setDraft(e.target.value)} onBlur={() => finish(true)}
              onKeyDown={(e) => { if (e.key === "Enter") finish(true); if (e.key === "Escape") finish(false); }} />
          ) : (
            <button key={t.id} ref={(el) => { if (el) refs.current.set(t.id, el); else refs.current.delete(t.id); }} type="button" role="tab" aria-selected={t.id === active} tabIndex={t.id === active ? 0 : -1}
              className="tw-ltabs__tab" onClick={() => select(t.id)} onDoubleClick={() => begin(t)} onKeyDown={(e) => onKey(e, i)}>{t.name}</button>
          )
        ))}
        {editable && add && (
          <button type="button" className="tw-ltabs__add" aria-label="Save layout as a new tab" onClick={() => { add(`Layout ${tabs.length + 1}`); setAnnounce("Added a new layout tab"); }}><Icon name="plus" size={14} /></button>
        )}
      </div>
      <span className="tw-sr" aria-live="polite">{announce}</span>
    </div>
  );
}

/* ---------- Full-screen widget ---------- */
/** Shows `children` over the whole page with a title and a Close button. Used by DashboardGrid's "Full screen" item. */
export function FullScreenPanel({ title, subtitle, onClose, children }: { title: string; subtitle?: ReactNode; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useEscape(true, onClose);
  useScrollLock(true);
  useFocusTrap(ref, true);
  return (
    <Portal>
      <div ref={ref} className="tw-fullw" role="dialog" aria-modal="true" aria-labelledby={id}>
        <header className="tw-fullw__head">
          <div><h2 id={id} className="tw-fullw__title">{title}</h2>{subtitle && <span className="tw-sub">{subtitle}</span>}</div>
          <button type="button" className="tw-btn tw-btn--sm" onClick={onClose}><Icon name="minimize" size={14} />Close</button>
        </header>
        <div className="tw-fullw__body">{children}</div>
      </div>
    </Portal>
  );
}
