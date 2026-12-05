import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { Floating, Portal, useEscape } from "./a11y";
import { Button, Modal } from "./core";
import { useStrings } from "./strings";
import type { MenuItem } from "./overlays";

/* ---------- confirm() ---------- */
export type ConfirmOptions = {
  title: string; description?: ReactNode;
  confirmLabel?: string; cancelLabel?: string;
  /** Styles the confirm button red, for deletes. */
  danger?: boolean;
};
type ConfirmFn = (o: ConfirmOptions) => Promise<boolean>;
const ConfirmCtx = createContext<ConfirmFn | null>(null);

/** `if (await confirm({ title: "Delete?", danger: true })) …`. Needs <ConfirmProvider> (ThemeProvider includes it). */
export function useConfirm(): ConfirmFn {
  const fn = useContext(ConfirmCtx);
  if (!fn) throw new Error("useConfirm must be used inside <ThemeProvider> or <ConfirmProvider>");
  return fn;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const str = useStrings();
  const [state, setState] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const [open, setOpen] = useState(false);
  const confirm = useCallback<ConfirmFn>((o) => new Promise((resolve) => { setState({ ...o, resolve }); setOpen(true); }), []);
  const finish = (v: boolean) => { state?.resolve(v); setOpen(false); };
  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      {state && (
        <Modal open={open} size="sm" title={state.title} description={state.description} onClose={() => finish(false)}
          actions={<>
            <Button onClick={() => finish(false)}>{state.cancelLabel ?? str.cancel}</Button>
            <Button variant={state.danger ? "danger" : "primary"} onClick={() => finish(true)} autoFocus>{state.confirmLabel ?? str.confirm}</Button>
          </>} />
      )}
    </ConfirmCtx.Provider>
  );
}

/* ---------- ContextMenu ---------- */
/** Right-click (or Shift+F10 / the Menu key) on the wrapped area opens a menu at the pointer. */
export function ContextMenu({ items, children, disabled }: { items: MenuItem[]; children: ReactNode; disabled?: boolean }) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const close = () => { setAt(null); area.current?.focus(); };
  useEscape(!!at, close);
  useEffect(() => {
    if (!at || !list.current) return;
    const r = list.current.getBoundingClientRect();
    const x = Math.min(at.x, window.innerWidth - r.width - 8), y = Math.min(at.y, window.innerHeight - r.height - 8);
    if (x !== at.x || y !== at.y) setAt({ x, y });
    list.current.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
  }, [at]);
  const openAt = (e: MouseEvent) => { if (disabled) return; e.preventDefault(); setAt({ x: e.clientX, y: e.clientY }); };
  const onKey = (e: React.KeyboardEvent) => {
    const btns = [...(list.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])];
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); btns[(i + (e.key === "ArrowDown" ? 1 : -1) + btns.length) % btns.length]?.focus(); }
    if (e.key === "Tab") { e.preventDefault(); close(); }
  };
  return (
    <div ref={area} className="tw-ctx-area" tabIndex={-1} onContextMenu={openAt}
      onKeyDown={(e) => {
        if ((e.shiftKey && e.key === "F10") || e.key === "ContextMenu") {
          e.preventDefault();
          const r = (e.target as HTMLElement).getBoundingClientRect();
          setAt({ x: r.left + 8, y: r.bottom });
        }
      }}>
      {children}
      {at && (
        <Portal>
          <div className="tw-scrim" onMouseDown={() => setAt(null)} onContextMenu={(e) => { e.preventDefault(); setAt(null); }} />
          <div ref={list} role="menu" className="tw-menu__list tw-ctxmenu" style={{ left: at.x, top: at.y }} onKeyDown={onKey}>
            {items.map((it, i) =>
              it.type === "divider" ? <div key={i} className="tw-menu__sep" role="separator" />
              : it.type === "label" ? <div key={i} className="tw-menu__label">{it.label}</div>
              : (
                <button key={i} type="button" role="menuitem" disabled={it.disabled} className={`tw-menu__item${it.danger ? " is-danger" : ""}`}
                  onClick={() => { close(); it.onSelect(); }}>
                  {it.icon && <span className="tw-menu__icon">{it.icon}</span>}<span>{it.label}</span>{it.shortcut && <kbd className="tw-kbd">{it.shortcut}</kbd>}
                </button>
              ))}
          </div>
        </Portal>
      )}
    </div>
  );
}

/* ---------- HoverCard ---------- */
/** A preview card shown after hovering or focusing the trigger for `delay` ms. Put only extra detail in it, never the only copy. */
export function HoverCard({ trigger, children, delay = 350, side = "bottom" }: { trigger: ReactNode; children: ReactNode; delay?: number; side?: "top" | "bottom" }) {
  const [open, setOpen] = useState(false);
  const t = useRef<number>();
  const wrap = useRef<HTMLSpanElement>(null);
  const show = () => { window.clearTimeout(t.current); t.current = window.setTimeout(() => setOpen(true), delay); };
  const hide = () => { window.clearTimeout(t.current); t.current = window.setTimeout(() => setOpen(false), 120); };
  useEscape(open, () => setOpen(false));
  useEffect(() => () => window.clearTimeout(t.current), []);
  return (
    <span ref={wrap} className="tw-hovercard" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {trigger}
      {open && <Floating as="span" anchor={wrap} placement={side} offset={6} className="tw-hovercard__panel" role="tooltip" onMouseEnter={show} onMouseLeave={hide}>{children}</Floating>}
    </span>
  );
}
