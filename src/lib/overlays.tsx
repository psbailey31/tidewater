import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as RKeyboardEvent, ReactNode } from "react";
import { Floating, Portal, useEscape, useFocusTrap, usePresence, useScrollLock } from "./a11y";
import { Icon } from "./icons";
import { useStrings } from "./strings";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");

export type MenuItem =
  | { type?: "item"; label: string; onSelect: () => void; shortcut?: string; danger?: boolean; disabled?: boolean; icon?: ReactNode }
  | { type: "divider" }
  | { type: "label"; label: string };

type TriggerProps = { onClick: () => void; "aria-expanded": boolean; "aria-haspopup": "menu" | "dialog" };

/** Action menu opened from any trigger. Arrow keys, Home and End move; Enter selects; Esc closes and refocuses the trigger. */
export function Menu({ trigger, items, align = "start" }: { trigger: (p: TriggerProps) => ReactNode; items: MenuItem[]; align?: "start" | "end" }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) wrap.current?.querySelector<HTMLElement>("[aria-expanded]")?.focus();
  };
  useEscape(open, close);
  useEffect(() => { if (open) list.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus(); }, [open]);
  const onKey = (e: RKeyboardEvent) => {
    const btns = [...(list.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])];
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    const to = e.key === "ArrowDown" ? (i + 1) % btns.length : e.key === "ArrowUp" ? (i - 1 + btns.length) % btns.length
      : e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1 : e.key === "Tab" ? -2 : -1;
    if (to === -2) { close(false); return; }
    if (to < 0) return;
    e.preventDefault();
    btns[to]?.focus();
  };
  return (
    <span className="tw-menu" ref={wrap}>
      {trigger({ onClick: () => setOpen((o) => !o), "aria-expanded": open, "aria-haspopup": "menu" })}
      {open && (
        <>
          <Floating anchor={wrap} align={align} onDismiss={() => close(false)} ref={list} role="menu" className="tw-menu__list" onKeyDown={onKey}>
            {items.map((it, i) =>
              it.type === "divider" ? <div key={i} className="tw-menu__sep" role="separator" />
              : it.type === "label" ? <div key={i} className="tw-menu__label">{it.label}</div>
              : (
                <button key={i} type="button" role="menuitem" disabled={it.disabled} className={cx("tw-menu__item", it.danger && "is-danger")}
                  onClick={() => { close(); it.onSelect(); }}>
                  {it.icon && <span className="tw-menu__icon">{it.icon}</span>}<span>{it.label}</span>{it.shortcut && <kbd className="tw-kbd">{it.shortcut}</kbd>}
                </button>
              ))}
          </Floating>
        </>
      )}
    </span>
  );
}

/** Click-to-open panel anchored to a trigger. */
export function Popover({ trigger, children, align = "start", title }: { trigger: (p: TriggerProps) => ReactNode; children: ReactNode; align?: "start" | "end"; title?: string }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLSpanElement>(null);
  const close = () => setOpen(false);
  useEscape(open, close);
  useFocusTrap(panel, open);
  return (
    <span className="tw-menu" ref={wrap}>
      {trigger({ onClick: () => setOpen((o) => !o), "aria-expanded": open, "aria-haspopup": "dialog" })}
      {open && (
        <>
          <Floating anchor={wrap} align={align} onDismiss={close} ref={panel} tabIndex={-1} role="dialog" aria-label={title} className="tw-popover">
            {title && <div className="tw-popover__title">{title}</div>}{children}
          </Floating>
        </>
      )}
    </span>
  );
}

/** Side panel. Traps focus, locks page scroll, closes on Esc or outside click. */
export function Drawer({ open, title, description, onClose, children, footer, side = "right", width = 420 }: {
  open: boolean; title: string; description?: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; side?: "left" | "right"; width?: number;
}) {
  const str = useStrings();
  const { mounted, state } = usePresence(open, 220);
  const ref = useRef<HTMLElement>(null);
  const titleId = useId();
  useEscape(open, onClose);
  useScrollLock(open);
  useFocusTrap(ref, open && mounted);
  if (!mounted) return null;
  return (
    <Portal>
      <div className={`tw-overlay tw-overlay--drawer tw-overlay--${side}`} data-state={state} onMouseDown={onClose}>
        <aside ref={ref} tabIndex={-1} className={`tw-drawer tw-drawer--${side}`} data-state={state} role="dialog" aria-modal="true" aria-labelledby={titleId}
          style={{ width: `min(${width}px, 92vw)` }} onMouseDown={(e) => e.stopPropagation()}>
          <header className="tw-drawer__head">
            <div><h3 id={titleId} className="tw-modal__title">{title}</h3>{description && <p className="tw-modal__desc">{description}</p>}</div>
            <button type="button" className="tw-btn tw-btn--ghost tw-btn--icon tw-btn--sm" aria-label={str.close} onClick={onClose}><Icon name="x" /></button>
          </header>
          <div className="tw-drawer__body">{children}</div>
          {footer && <footer className="tw-drawer__foot">{footer}</footer>}
        </aside>
      </div>
    </Portal>
  );
}

export type Command = { id: string; label: string; group?: string; hint?: string; keywords?: string; icon?: ReactNode; run: () => void };

/** A search that runs elsewhere, such as an API. Return commands; their `run` decides what happens when chosen. */
export type CommandSource = {
  id: string;
  /** Heading for results that have no group of their own. */
  label?: string;
  group?: string;
  /** Called after the person stops typing. Pass `signal` to fetch so stale requests are cancelled. */
  search: (query: string, signal: AbortSignal) => Promise<Command[]>;
  /** Fewest characters before searching. Default 2. */
  minLength?: number;
  /** Wait in ms after the last key press. Default 250. */
  debounce?: number;
};

const NO_SOURCES: CommandSource[] = [];

/* Simple fuzzy score: all query characters in order. Earlier and contiguous matches score higher. */
function score(text: string, q: string) {
  if (!q) return 1;
  const t = text.toLowerCase();
  const direct = t.indexOf(q);
  if (direct >= 0) return 1000 - direct;
  let ti = 0, s = 0;
  for (const ch of q) {
    const f = t.indexOf(ch, ti);
    if (f < 0) return 0;
    s += f === ti ? 3 : 1;
    ti = f + 1;
  }
  return s;
}

/** Command palette with fuzzy search. Arrows move, Enter runs, Esc closes. Open it with `useHotkey("k", ...)`. */
export function CommandPalette({ open, onClose, commands, placeholder, sources = NO_SOURCES, recentKey, maxRecent = 5 }: {
  open: boolean; onClose: () => void; commands: Command[]; placeholder?: string;
  /** Searches that run on the server (people, documents, tickets) as the person types. Results appear under the local commands. */
  sources?: CommandSource[];
  /** localStorage key. When set, the commands people run are remembered and shown under "Recent" while the box is empty. Only commands still present in `commands` (or returned by a source in this visit) can be shown. */
  recentKey?: string;
  /** How many recent commands to show. Default 5. */
  maxRecent?: number;
}) {
  const str = useStrings();
  placeholder = placeholder ?? str.commandPlaceholder;
  const [q, setQ] = useState("");
  const [remote, setRemote] = useState<Command[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const known = useRef(new Map<string, Command>());
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    if (!open || !recentKey) return;
    try { const v = JSON.parse(window.localStorage.getItem(recentKey) ?? "[]"); setRecent(Array.isArray(v) ? v.filter((x) => typeof x === "string") : []); } catch { setRecent([]); }
  }, [open, recentKey]);
  useEffect(() => {
    const query = q.trim();
    const active = sources.filter((s) => query.length >= (s.minLength ?? 2));
    if (!open || active.length === 0) { setRemote([]); setLoading(false); setFailed(false); return; }
    const ac = new AbortController();
    setLoading(true);
    const t = window.setTimeout(() => {
      Promise.allSettled(active.map((s) => s.search(query, ac.signal).then((r) => r.map((c) => ({ ...c, group: c.group ?? s.group ?? s.label })))))
        .then((res) => {
          if (ac.signal.aborted) return;
          const ok = res.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
          ok.forEach((c) => known.current.set(c.id, c));
          setRemote(ok); setFailed(res.some((r) => r.status === "rejected")); setLoading(false);
        });
    }, Math.max(...active.map((s) => s.debounce ?? 250)));
    return () => { window.clearTimeout(t); ac.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, open, sources]);
  const [active, setActive] = useState(0);
  const { mounted, state } = usePresence(open);
  const ref = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  useEscape(open, onClose);
  useScrollLock(open);
  useFocusTrap(ref, open && mounted);
  useEffect(() => { if (open) { setQ(""); setActive(0); } }, [open]);
  const hits = useMemo(() => {
    const query = q.trim().toLowerCase();
    commands.forEach((c) => known.current.set(c.id, c));
    const local = commands.map((c) => ({ c, s: score(`${c.label} ${c.keywords ?? ""} ${c.group ?? ""}`, query) }))
      .filter((h) => h.s > 0).sort((a, b) => (query ? b.s - a.s : 0)).map((h) => h.c);
    if (query) {
      const ids = new Set(local.map((c) => c.id));
      return [...local, ...remote.filter((c) => !ids.has(c.id))];
    }
    const recents = recentKey ? recent.map((id) => known.current.get(id)).filter((c): c is Command => !!c).slice(0, maxRecent) : [];
    const rid = new Set(recents.map((c) => c.id));
    return [...recents.map((c) => ({ ...c, group: "Recent" })), ...local.filter((c) => !rid.has(c.id))];
  }, [commands, q, remote, recent, recentKey, maxRecent]);
  useEffect(() => { listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);
  if (!mounted) return null;
  const run = (c?: Command) => {
    if (!c) return;
    if (recentKey) {
      const next = [c.id, ...recent.filter((x) => x !== c.id)].slice(0, 20);
      try { window.localStorage.setItem(recentKey, JSON.stringify(next)); } catch { /* storage blocked */ }
      setRecent(next);
    }
    onClose(); c.run();
  };
  const groups = q ? [""] : [...new Set(hits.map((h) => h.group ?? ""))];
  return (
    <Portal>
      <div className="tw-overlay tw-overlay--top" data-state={state} onMouseDown={onClose}>
        <div ref={ref} className="tw-card tw-palette tw-modal" data-state={state} role="dialog" aria-modal="true" aria-label={str.commandPalette} onMouseDown={(e) => e.stopPropagation()}>
          <div className="tw-palette__bar">
            <Icon name="search" />
            <input autoFocus className="tw-palette__input" placeholder={placeholder} value={q} role="combobox" aria-expanded="true" aria-controls={listId}
              aria-activedescendant={hits[active] ? `${listId}-${hits[active].id}` : undefined}
              onChange={(e) => { setQ(e.target.value); setActive(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
                if (e.key === "Enter") { e.preventDefault(); run(hits[active]); }
              }} />
            <kbd className="tw-kbd">Esc</kbd>
          </div>
          <div className="tw-palette__list" role="listbox" id={listId} ref={listRef}>
            {hits.length === 0 && !loading && <div className="tw-palette__empty">{str.noMatchesFor(q)}</div>}
            {loading && <div className="tw-palette__empty" role="status">Searching…</div>}
            {failed && !loading && <div className="tw-palette__empty" role="status">Some results could not be loaded.</div>}
            {groups.map((g) => (
              <div key={g || "all"} role="group" aria-label={g || undefined}>
                {g && <div className="tw-menu__label">{g}</div>}
                {hits.filter((h) => !g || (h.group ?? "") === g).map((c) => {
                  const i = hits.indexOf(c);
                  return (
                    <div key={c.id} id={`${listId}-${c.id}`} data-i={i} role="option" aria-selected={i === active} className="tw-menu__item"
                      onMouseMove={() => setActive(i)} onClick={() => run(c)}>
                      {c.icon && <span className="tw-menu__icon">{c.icon}</span>}<span>{c.label}</span>{c.hint && <kbd className="tw-kbd">{c.hint}</kbd>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="tw-palette__foot"><span><kbd className="tw-kbd">↑</kbd><kbd className="tw-kbd">↓</kbd> {str.move}</span><span><kbd className="tw-kbd">↵</kbd> {str.run}</span></div>
        </div>
      </div>
    </Portal>
  );
}

/** A shortcut registered through `useHotkey` with a description. */
export type HotkeyInfo = { key: string; description: string };
const hotkeyList = new Map<number, HotkeyInfo>();
const hotkeyListeners = new Set<() => void>();
let hotkeyId = 0;
const hotkeyChanged = () => hotkeyListeners.forEach((l) => l());
let hotkeySnapshot: HotkeyInfo[] = [];

/** The shortcuts currently registered with a description, for building your own help screen. Re-renders when they change. */
export function useRegisteredHotkeys(): HotkeyInfo[] {
  const [list, setList] = useState<HotkeyInfo[]>(hotkeySnapshot);
  useEffect(() => {
    const l = () => setList(hotkeySnapshot);
    hotkeyListeners.add(l);
    l();
    return () => { hotkeyListeners.delete(l); };
  }, []);
  return list;
}

/**
 * Calls `fn` on Cmd/Ctrl + key. Pass a `description` to list the shortcut in `ShortcutsDialog`.
 */
export function useHotkey(key: string, fn: () => void, description?: string) {
  const cb = useRef(fn);
  cb.current = fn;
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === key.toLowerCase()) { e.preventDefault(); cb.current(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [key]);
  useEffect(() => {
    if (!description) return;
    const id = ++hotkeyId;
    hotkeyList.set(id, { key, description });
    hotkeySnapshot = [...hotkeyList.values()];
    hotkeyChanged();
    return () => { hotkeyList.delete(id); hotkeySnapshot = [...hotkeyList.values()]; hotkeyChanged(); };
  }, [key, description]);
}
