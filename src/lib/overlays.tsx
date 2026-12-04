import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

function useEscape(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, close]);
}

export type MenuItem =
  | { type?: "item"; label: string; onSelect: () => void; shortcut?: string; danger?: boolean; disabled?: boolean; icon?: ReactNode }
  | { type: "divider" }
  | { type: "label"; label: string };

/** Action menu opened from any trigger element. Arrow keys move, Enter selects, Esc closes. */
export function Menu({ trigger, items, align = "start" }: { trigger: (p: { onClick: () => void; "aria-expanded": boolean; "aria-haspopup": "menu" }) => ReactNode; items: MenuItem[]; align?: "start" | "end" }) {
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  useEscape(open, close);
  useEffect(() => { if (open) list.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus(); }, [open]);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const btns = [...(list.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])];
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    btns[(i + (e.key === "ArrowDown" ? 1 : -1) + btns.length) % btns.length]?.focus();
  };
  return (
    <span className="tw-menu">
      {trigger({ onClick: () => setOpen((o) => !o), "aria-expanded": open, "aria-haspopup": "menu" })}
      {open && (
        <>
          <span className="tw-scrim" onMouseDown={close} />
          <div ref={list} role="menu" className={`tw-menu__list tw-menu__list--${align}`} onKeyDown={onKey}>
            {items.map((it, i) =>
              it.type === "divider" ? <div key={i} className="tw-menu__sep" role="separator" />
              : it.type === "label" ? <div key={i} className="tw-menu__label">{it.label}</div>
              : (
                <button key={i} role="menuitem" disabled={it.disabled} className={`tw-menu__item${it.danger ? " is-danger" : ""}`}
                  onClick={() => { it.onSelect(); close(); }}>
                  {it.icon}<span>{it.label}</span>{it.shortcut && <kbd className="tw-kbd">{it.shortcut}</kbd>}
                </button>
              ))}
          </div>
        </>
      )}
    </span>
  );
}

/** Click-to-open panel anchored to a trigger. */
export function Popover({ trigger, children, align = "start" }: { trigger: (p: { onClick: () => void; "aria-expanded": boolean }) => ReactNode; children: ReactNode; align?: "start" | "end" }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  useEscape(open, close);
  return (
    <span className="tw-menu">
      {trigger({ onClick: () => setOpen((o) => !o), "aria-expanded": open })}
      {open && <><span className="tw-scrim" onMouseDown={close} /><div role="dialog" className={`tw-popover tw-menu__list--${align}`}>{children}</div></>}
    </span>
  );
}

/** Side panel sliding in from the right. */
export function Drawer({ open, title, onClose, children, footer }: { open: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  useEscape(open, onClose);
  if (!open) return null;
  return (
    <div className="tw-overlay tw-overlay--drawer" onMouseDown={onClose}>
      <aside className="tw-drawer" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <header className="tw-drawer__head"><h3 className="tw-card__title">{title}</h3>
          <button className="tw-btn tw-btn--ghost tw-btn--icon" aria-label="Close" onClick={onClose}>×</button></header>
        <div className="tw-drawer__body">{children}</div>
        {footer && <footer className="tw-drawer__foot">{footer}</footer>}
      </aside>
    </div>
  );
}

export type Command = { id: string; label: string; group?: string; hint?: string; run: () => void };

/** Command palette. Filters as you type; arrows move, Enter runs. Open it with useHotkey("k"). */
export function CommandPalette({ open, onClose, commands, placeholder = "Type a command or search…" }: { open: boolean; onClose: () => void; commands: Command[]; placeholder?: string }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  useEscape(open, onClose);
  useEffect(() => { if (open) { setQ(""); setActive(0); } }, [open]);
  const hits = useMemo(() => commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase())), [commands, q]);
  if (!open) return null;
  const run = (c?: Command) => { if (c) { c.run(); onClose(); } };
  const groups = [...new Set(hits.map((h) => h.group ?? ""))];
  return (
    <div className="tw-overlay tw-overlay--top" onMouseDown={onClose}>
      <div className="tw-card tw-palette" role="dialog" aria-modal="true" aria-label="Command palette" onMouseDown={(e) => e.stopPropagation()}>
        <input autoFocus className="tw-palette__input" placeholder={placeholder} value={q} aria-label="Search commands"
          onChange={(e) => { setQ(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            if (e.key === "Enter") run(hits[active]);
          }} />
        <div className="tw-palette__list" role="listbox">
          {hits.length === 0 && <div className="tw-empty">No matches for “{q}”</div>}
          {groups.map((g) => (
            <div key={g}>
              {g && <div className="tw-menu__label">{g}</div>}
              {hits.filter((h) => (h.group ?? "") === g).map((c) => {
                const i = hits.indexOf(c);
                return (
                  <button key={c.id} role="option" aria-selected={i === active} className="tw-menu__item"
                    onMouseEnter={() => setActive(i)} onClick={() => run(c)}>
                    <span>{c.label}</span>{c.hint && <kbd className="tw-kbd">{c.hint}</kbd>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Calls `fn` on Cmd/Ctrl + key. */
export function useHotkey(key: string, fn: () => void) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === key.toLowerCase()) { e.preventDefault(); fn(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [key, fn]);
}
