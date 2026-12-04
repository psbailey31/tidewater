import { createContext, forwardRef, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, KeyboardEvent, ReactNode, SelectHTMLAttributes } from "react";
import { Portal, useEscape, useFocusTrap, usePresence, useScrollLock } from "./a11y";

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");
export type Tone = "neutral" | "ok" | "warn" | "bad" | "accent";

/* ---------- Button ---------- */
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary" | "accent" | "soft" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  block?: boolean;
};
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "default", size = "md", loading, icon, iconRight, block, className, children, disabled, type = "button", ...p }, ref) {
  return (
    <button ref={ref} type={type} {...p} disabled={disabled || loading} aria-busy={loading || undefined}
      className={cx("tw-btn", variant !== "default" && `tw-btn--${variant}`, size !== "md" && `tw-btn--${size}`, block && "tw-btn--block", className)}>
      {loading ? <span className="tw-spinner tw-spinner--sm" aria-hidden="true" /> : icon}
      {children !== undefined && children !== null && <span className="tw-btn__text">{children}</span>}
      {iconRight}
    </button>
  );
});

/** Square button for a single icon. `label` is read by screen readers and shown as a native tooltip. */
export const IconButton = forwardRef<HTMLButtonElement, Omit<ButtonProps, "icon" | "iconRight"> & { label: string }>(
  function IconButton({ label, children, className, ...p }, ref) {
    return <Button ref={ref} {...p} aria-label={label} title={label} className={cx("tw-btn--icon", className)} icon={children} />;
  });

/* ---------- Card ---------- */
export type CardProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title?: ReactNode; subtitle?: ReactNode; actions?: ReactNode; footer?: ReactNode;
  padding?: "none" | "sm" | "md"; interactive?: boolean; variant?: "outline" | "filled" | "raised";
};
export function Card({ title, subtitle, actions, footer, children, padding = "md", interactive, variant = "outline", className, ...p }: CardProps) {
  return (
    <section tabIndex={interactive ? 0 : undefined} {...p}
      className={cx("tw-card", variant !== "outline" && `tw-card--${variant}`, interactive && "tw-card--interactive", className)}>
      {(title || actions) && (
        <header className="tw-card__head">
          <div>{title && <h3 className="tw-card__title">{title}</h3>}{subtitle && <div className="tw-card__sub">{subtitle}</div>}</div>
          {actions && <div className="tw-card__actions">{actions}</div>}
        </header>
      )}
      <div className={cx("tw-card__body", padding !== "md" && `tw-card__body--${padding}`)}>{children}</div>
      {footer && <footer className="tw-card__foot">{footer}</footer>}
    </section>
  );
}

/* ---------- Badge / Kbd / Avatar ---------- */
/** Small label. Tones carry meaning; use `dot` only when the badge reports a live state. */
export function Badge({ tone = "neutral", variant = "soft", dot = false, children, className }: { tone?: Tone; variant?: "soft" | "outline"; dot?: boolean; children: ReactNode; className?: string }) {
  return <span className={cx("tw-badge", tone !== "neutral" && `tw-badge--${tone}`, variant === "outline" && "tw-badge--outline", dot && "tw-badge--dot", className)}>{children}</span>;
}
export const Kbd = ({ children }: { children: ReactNode }) => <kbd className="tw-kbd">{children}</kbd>;

const HUES = [168, 228, 38, 8, 280, 130];
export function Avatar({ name, src, size = "md" }: { name: string; src?: string; size?: "sm" | "md" | "lg" }) {
  const initials = name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const hue = HUES[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % HUES.length];
  return (
    <span className={cx("tw-avatar", size !== "md" && `tw-avatar--${size}`)} role="img" aria-label={name}
      style={src ? undefined : { ["--av-h" as string]: hue }}>
      {src ? <img src={src} alt="" /> : initials}
    </span>
  );
}

/* ---------- Form controls ---------- */
export function Field({ label, hint, error, required, children }: { label: string; hint?: string; error?: string; required?: boolean; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className={cx("tw-field", error && "is-invalid")}>
      <label className="tw-label" htmlFor={id}>{label}{required && <span className="tw-req" aria-hidden="true"> *</span>}</label>
      {children(id)}
      {(error || hint) && <span id={`${id}-msg`} className={cx("tw-hint", error && "tw-hint--error")} role={error ? "alert" : undefined}>{error ?? hint}</span>}
    </div>
  );
}
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(
  function Input({ className, invalid, ...p }, ref) {
    return <input ref={ref} {...p} aria-invalid={invalid || p["aria-invalid"] || undefined} className={cx("tw-input", className)} />;
  });
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }>(
  function Select({ className, invalid, ...p }, ref) {
    return <select ref={ref} {...p} aria-invalid={invalid || p["aria-invalid"] || undefined} className={cx("tw-select", className)} />;
  });
export function Switch({ checked, onChange, label, disabled, size = "md" }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; size?: "sm" | "md" }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled}
    className={cx("tw-switch", size === "sm" && "tw-switch--sm")} onClick={() => onChange(!checked)} />;
}

/* Arrow-key movement shared by Tabs and Segmented (roving tabindex). */
function useRoving<T extends string>(ids: T[], value: T, onChange: (v: T) => void) {
  const refs = useRef(new Map<T, HTMLButtonElement>());
  const onKeyDown = (e: KeyboardEvent) => {
    const i = ids.indexOf(value);
    const next = e.key === "ArrowRight" ? ids[(i + 1) % ids.length] : e.key === "ArrowLeft" ? ids[(i - 1 + ids.length) % ids.length]
      : e.key === "Home" ? ids[0] : e.key === "End" ? ids[ids.length - 1] : null;
    if (!next) return;
    e.preventDefault();
    onChange(next);
    refs.current.get(next)?.focus();
  };
  const bind = (id: T) => ({ ref: (el: HTMLButtonElement | null) => { if (el) refs.current.set(id, el); }, tabIndex: id === value ? 0 : -1 });
  return { onKeyDown, bind };
}

/* ---------- Tabs ---------- */
export type TabItem<T extends string> = { id: T; label: ReactNode; count?: number; disabled?: boolean };
export function Tabs<T extends string>({ items, value, onChange, label = "Tabs" }: { items: TabItem<T>[]; value: T; onChange: (v: T) => void; label?: string }) {
  const { onKeyDown, bind } = useRoving(items.filter((i) => !i.disabled).map((i) => i.id), value, onChange);
  return (
    <div className="tw-tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {items.map((i) => (
        <button key={i.id} type="button" role="tab" aria-selected={value === i.id} disabled={i.disabled} className="tw-tab" {...bind(i.id)} onClick={() => onChange(i.id)}>
          {i.label}{i.count !== undefined && <span className="tw-tab__count">{i.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------- Segmented ---------- */
export function Segmented<T extends string>({ items, value, onChange, label = "Options", size = "md" }: { items: { id: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; label?: string; size?: "sm" | "md" }) {
  const { onKeyDown, bind } = useRoving(items.map((i) => i.id), value, onChange);
  const idx = Math.max(0, items.findIndex((i) => i.id === value));
  return (
    <div className={cx("tw-seg", size === "sm" && "tw-seg--sm")} role="radiogroup" aria-label={label} onKeyDown={onKeyDown}
      style={{ ["--n" as string]: items.length, ["--i" as string]: idx }}>
      <span className="tw-seg__thumb" aria-hidden="true" />
      {items.map((i) => (
        <button key={i.id} type="button" role="radio" aria-checked={value === i.id} {...bind(i.id)} onClick={() => onChange(i.id)}>{i.label}</button>
      ))}
    </div>
  );
}

/* ---------- Table ---------- */
export type Column<R> = { key: string; header: string; render: (row: R) => ReactNode; align?: "left" | "right" };
export function Table<R>({ columns, rows, rowKey, empty, onRowClick }: { columns: Column<R>[]; rows: R[]; rowKey: (r: R) => string; empty?: ReactNode; onRowClick?: (r: R) => void }) {
  if (!rows.length) return <>{empty ?? <EmptyState title="Nothing here" hint="No rows match." />}</>;
  return (
    <div className="tw-table-wrap">
      <table className="tw-table">
        <thead><tr>{columns.map((c) => <th key={c.key} style={{ textAlign: c.align }}>{c.header}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={rowKey(r)} className={onRowClick ? "is-clickable" : undefined} onClick={onRowClick && (() => onRowClick(r))}>
              {columns.map((c) => <td key={c.key} style={{ textAlign: c.align }}>{c.render(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EmptyState({ title, hint, icon, action }: { title: string; hint?: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="tw-empty">
      {icon && <span className="tw-empty__icon" aria-hidden="true">{icon}</span>}
      <strong>{title}</strong>{hint && <span>{hint}</span>}
      {action && <div className="tw-empty__action">{action}</div>}
    </div>
  );
}

/* ---------- Modal ---------- */
export function Modal({ open, title, description, onClose, children, actions, size = "md" }: {
  open: boolean; title: string; description?: ReactNode; onClose: () => void; children?: ReactNode; actions?: ReactNode; size?: "sm" | "md" | "lg";
}) {
  const { mounted, state } = usePresence(open);
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEscape(open, onClose);
  useScrollLock(open);
  useFocusTrap(ref, open && mounted);
  if (!mounted) return null;
  return (
    <Portal>
      <div className="tw-overlay" data-state={state} onMouseDown={onClose}>
        <div ref={ref} tabIndex={-1} className={cx("tw-card", "tw-modal", `tw-modal--${size}`)} role="dialog" aria-modal="true" aria-labelledby={titleId}
          data-state={state} onMouseDown={(e) => e.stopPropagation()}>
          <h3 id={titleId} className="tw-modal__title">{title}</h3>
          {description && <p className="tw-modal__desc">{description}</p>}
          {children && <div className="tw-modal__body">{children}</div>}
          {actions && <div className="tw-modal__actions">{actions}</div>}
        </div>
      </div>
    </Portal>
  );
}

/* ---------- Toasts ---------- */
export type ToastOptions = { tone?: "neutral" | "ok" | "bad" | "warn"; description?: string; action?: { label: string; onClick: () => void }; duration?: number };
type ToastItem = ToastOptions & { id: number; text: string; leaving?: boolean };
type ToastFn = (text: string, opts?: ToastOptions) => void;
const ToastCtx = createContext<ToastFn>(() => {});

/** `toast("Saved")` or `toast("Run failed", { tone: "bad", action: { label: "Retry", onClick } })`. */
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const dismiss = useCallback((id: number) => {
    setItems((x) => x.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 180);
  }, []);
  const push = useCallback<ToastFn>((text, opts = {}) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x.slice(-3), { id, text, ...opts }]);
    setTimeout(() => dismiss(id), opts.duration ?? (opts.action ? 6000 : 3600));
  }, [dismiss]);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <Portal>
        <div className="tw-toasts" role="region" aria-label="Notifications">
          {items.map((t) => (
            <div key={t.id} className={cx("tw-toast", t.tone && t.tone !== "neutral" && `tw-toast--${t.tone}`)} data-state={t.leaving ? "closed" : "open"}
              role={t.tone === "bad" ? "alert" : "status"}>
              <ToneIcon tone={t.tone} className="tw-toast__icon" />
              <div className="tw-toast__text"><strong>{t.text}</strong>{t.description && <span>{t.description}</span>}</div>
              {t.action && <button type="button" className="tw-toast__action" onClick={() => { t.action!.onClick(); dismiss(t.id); }}>{t.action.label}</button>}
              <button type="button" className="tw-toast__x" aria-label="Dismiss" onClick={() => dismiss(t.id)}>×</button>
            </div>
          ))}
        </div>
      </Portal>
    </ToastCtx.Provider>
  );
}

/* ---------- Dropdown (grouped single-select) ---------- */
export type MenuGroup<T extends string> = { group: string; items: { id: T; label: string }[] };
export function Dropdown<T extends string>({ label, value, groups, onChange, placement = "bottom" }: {
  label: string; value: T; groups: MenuGroup<T>[]; onChange: (v: T) => void; placement?: "top" | "bottom";
}) {
  const [open, setOpen] = useState(false);
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const current = flat.find((i) => i.id === value)?.label;
  const list = useRef<HTMLUListElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); btn.current?.focus(); };
  useEscape(open, close);
  useEffect(() => { if (open) list.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus(); }, [open]);
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const opts = [...(list.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [])];
    const i = opts.indexOf(document.activeElement as HTMLButtonElement);
    opts[(i + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length]?.focus();
  };
  return (
    <div className="tw-dd">
      <button ref={btn} type="button" className="tw-dd__btn" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="tw-dd__label">{label}</span><span className="tw-dd__value">{current}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
      </button>
      {open && (
        <>
          <div className="tw-scrim" onMouseDown={() => setOpen(false)} />
          <ul ref={list} className={cx("tw-dd__menu", `tw-dd__menu--${placement}`)} role="listbox" aria-label={label} onKeyDown={onKey}>
            {groups.map((g) => (
              <li key={g.group} role="presentation">
                <div className="tw-menu__label">{g.group}</div>
                {g.items.map((i) => (
                  <button key={i.id} type="button" role="option" aria-selected={i.id === value} className="tw-menu__item"
                    onClick={() => { onChange(i.id); close(); }}>
                    <span>{i.label}</span>{i.id === value && <span aria-hidden="true" className="tw-menu__check">✓</span>}
                  </button>
                ))}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/* Small line icons for tones. Shape differs per tone so colour is not the only signal. */
export function ToneIcon({ tone = "neutral", className }: { tone?: "neutral" | "ok" | "warn" | "bad" | "accent"; className?: string }) {
  const common = { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, className };
  if (tone === "ok") return <svg {...common}><circle cx="8" cy="8" r="6.25" /><path d="M5.5 8.2l1.8 1.8 3.2-3.6" /></svg>;
  if (tone === "bad") return <svg {...common}><circle cx="8" cy="8" r="6.25" /><path d="M8 4.8v3.7M8 10.9v.1" /></svg>;
  if (tone === "warn") return <svg {...common}><path d="M8 2.2l6.2 11H1.8z" /><path d="M8 6.5v3M8 11.3v.1" /></svg>;
  return <svg {...common}><circle cx="8" cy="8" r="6.25" /><path d="M8 7.3v3.9M8 4.9v.1" /></svg>;
}
