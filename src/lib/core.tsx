import { createContext, forwardRef, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, KeyboardEvent, ReactNode, SelectHTMLAttributes } from "react";
import { Floating, Portal, useEscape, useFocusTrap, usePresence, useScrollLock } from "./a11y";
import { Icon } from "./icons";
import { useStrings } from "./strings";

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
export type Presence = "online" | "away" | "busy" | "offline";
const PRESENCE: Record<Presence, string> = { online: "online", away: "away", busy: "busy", offline: "offline" };

/** Up to two initials: "Aoife Byrne" → "AB", "Ó Súilleabháin" → "ÓS", "cian" → "C". */
export function initialsOf(name: string) {
  const words = name.trim().split(/[\s\-_.]+/).filter(Boolean);
  const first = (w: string) => [...w][0] ?? "";
  const out = words.length > 1 ? first(words[0]) + first(words[words.length - 1]) : first(words[0] ?? "");
  return out.toLocaleUpperCase() || "?";
}
/** The colour an avatar gets for a name, so the same person always looks the same. */
export const avatarHue = (name: string) => HUES[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % HUES.length];

export type AvatarProps = {
  /** The person's or team's name. Used for the initials, the colour and the accessible name. */
  name: string;
  /** Photo URL. Initials show while it loads and stay if it fails. */
  src?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** circle for people, square for teams, organisations and apps. */
  shape?: "circle" | "square";
  /** A dot in the corner. Each state has its own shape as well as colour. */
  status?: Presence;
  /** Replaces the status in the accessible name, e.g. "in a meeting until 3pm". */
  statusLabel?: string;
  className?: string;
};

export function Avatar({ name, src, size = "md", shape = "circle", status, statusLabel, className }: AvatarProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<string | null>(null);
  const showImg = !!src && failed !== src;
  const label = status ? `${name}, ${statusLabel ?? PRESENCE[status]}` : name;
  return (
    <span className={cx("tw-avatar", size !== "md" && `tw-avatar--${size}`, shape === "square" && "tw-avatar--square", className)}
      role="img" aria-label={label} title={statusLabel ? label : undefined} style={{ ["--av-h" as string]: avatarHue(name) }}>
      {(!showImg || loaded !== src) && <span className="tw-avatar__initials" aria-hidden="true">{initialsOf(name)}</span>}
      {showImg && (
        <img src={src} alt="" loading="lazy" decoding="async" className={loaded === src ? "is-loaded" : undefined}
          onLoad={() => setLoaded(src)} onError={() => setFailed(src)} />
      )}
      {status && <span className={`tw-avatar__status tw-avatar__status--${status}`} aria-hidden="true" />}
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
  const str = useStrings();
  if (!rows.length) return <>{empty ?? <EmptyState title={str.nothingHere} hint={str.noRows} />}</>;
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
  const str = useStrings();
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
        <div className="tw-toasts" role="region" aria-label={str.notifications}>
          {items.map((t) => (
            <div key={t.id} className={cx("tw-toast", t.tone && t.tone !== "neutral" && `tw-toast--${t.tone}`)} data-state={t.leaving ? "closed" : "open"}
              role={t.tone === "bad" ? "alert" : "status"}>
              <ToneIcon tone={t.tone} className="tw-toast__icon" />
              <div className="tw-toast__text"><strong>{t.text}</strong>{t.description && <span>{t.description}</span>}</div>
              {t.action && <button type="button" className="tw-toast__action" onClick={() => { t.action!.onClick(); dismiss(t.id); }}>{t.action.label}</button>}
              <button type="button" className="tw-toast__x" aria-label={str.dismiss} onClick={() => dismiss(t.id)}><Icon name="x" size={14} /></button>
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
        <Icon name="chevron-down" size={14} />
      </button>
      {open && (
        <>
          <Floating as="ul" anchor={btn} placement={placement} onDismiss={() => setOpen(false)} ref={list} className="tw-dd__menu" role="listbox" aria-label={label} onKeyDown={onKey}>
            {groups.map((g) => (
              <li key={g.group} role="presentation">
                <div className="tw-menu__label">{g.group}</div>
                {g.items.map((i) => (
                  <button key={i.id} type="button" role="option" aria-selected={i.id === value} className="tw-menu__item"
                    onClick={() => { onChange(i.id); close(); }}>
                    <span>{i.label}</span>{i.id === value && <Icon name="check" size={14} className="tw-menu__check" />}
                  </button>
                ))}
              </li>
            ))}
          </Floating>
        </>
      )}
    </div>
  );
}

/* Tone icons. Each tone has its own shape, so tone reads without colour. */
const TONE_ICON = { ok: "success", bad: "error", warn: "warning", neutral: "info", accent: "info" } as const;
export function ToneIcon({ tone = "neutral", className }: { tone?: "neutral" | "ok" | "warn" | "bad" | "accent"; className?: string }) {
  return <Icon name={TONE_ICON[tone]} className={className} />;
}
