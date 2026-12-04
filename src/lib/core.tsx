import { createContext, useCallback, useContext, useEffect, useId, useState } from "react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");

/* Button */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary" | "ghost" | "danger";
  size?: "md" | "sm";
  loading?: boolean;
  icon?: ReactNode;
};
export function Button({ variant = "default", size = "md", loading, icon, className, children, disabled, ...p }: BtnProps) {
  return (
    <button
      {...p}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx("tw-btn", variant !== "default" && `tw-btn--${variant}`, size === "sm" && "tw-btn--sm", className)}
    >
      {loading ? <span className="tw-spinner tw-spinner--sm" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}

/** Square button for a single icon. `label` is required for screen readers. */
export function IconButton({ label, children, ...p }: Omit<BtnProps, "icon"> & { label: string }) {
  return <Button {...p} aria-label={label} title={label} className={cx("tw-btn--icon", p.className)}>{children}</Button>;
}

/* Card */
export function Card({ title, actions, children }: { title?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="tw-card">
      {(title || actions) && (
        <header className="tw-card__head">
          <h3 className="tw-card__title">{title}</h3>
          {actions}
        </header>
      )}
      <div className="tw-card__body">{children}</div>
    </section>
  );
}

/* Badge, Kbd, Avatar */
export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "ok" | "warn" | "bad" | "accent"; children: ReactNode }) {
  return <span className={cx("tw-badge", tone !== "neutral" && `tw-badge--${tone}`)}>{children}</span>;
}
export const Kbd = ({ children }: { children: ReactNode }) => <kbd className="tw-kbd">{children}</kbd>;
export const Avatar = ({ name }: { name: string }) => (
  <span className="tw-avatar" aria-label={name}>{name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
);

/* Form controls */
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="tw-field">
      <label className="tw-label" htmlFor={id}>{label}</label>
      {children(id)}
      {(error || hint) && <span className={cx("tw-hint", error && "tw-hint--error")}>{error ?? hint}</span>}
    </div>
  );
}
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx("tw-input", p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cx("tw-select", p.className)} />;
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button role="switch" aria-checked={checked} aria-label={label} className="tw-switch" onClick={() => onChange(!checked)} />;
}

/* Tabs and segmented control */
export function Tabs<T extends string>({ items, value, onChange }: { items: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="tw-tabs" role="tablist">
      {items.map((i) => (
        <button key={i.id} role="tab" aria-selected={value === i.id} className="tw-tab" onClick={() => onChange(i.id)}>
          {i.label}
        </button>
      ))}
    </div>
  );
}
export function Segmented<T extends string>({ items, value, onChange }: { items: { id: T; label: ReactNode }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="tw-seg">
      {items.map((i) => (
        <button key={i.id} aria-pressed={value === i.id} onClick={() => onChange(i.id)}>{i.label}</button>
      ))}
    </div>
  );
}

/* Table */
export type Column<R> = { key: string; header: string; render: (row: R) => ReactNode };
export function Table<R>({ columns, rows, rowKey, empty }: { columns: Column<R>[]; rows: R[]; rowKey: (r: R) => string; empty?: ReactNode }) {
  if (!rows.length) return <>{empty ?? <EmptyState title="Nothing here" hint="No rows match." />}</>;
  return (
    <table className="tw-table">
      <thead><tr>{columns.map((c) => <th key={c.key}>{c.header}</th>)}</tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={rowKey(r)}>{columns.map((c) => <td key={c.key}>{c.render(r)}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );
}

export const EmptyState = ({ title, hint }: { title: string; hint?: string }) => (
  <div className="tw-empty"><strong>{title}</strong>{hint}</div>
);

/* Modal */
export function Modal({ open, title, onClose, children, actions }: { open: boolean; title: string; onClose: () => void; children: ReactNode; actions?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="tw-overlay" onMouseDown={onClose}>
      <div className="tw-card tw-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <h3 className="tw-card__title">{title}</h3>
        <div style={{ marginTop: 10, color: "var(--muted)" }}>{children}</div>
        <div className="tw-modal__actions">{actions}</div>
      </div>
    </div>
  );
}

/* Toasts */
type Toast = { id: number; text: string };
const ToastCtx = createContext<(t: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, text }]);
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="tw-toasts" role="status" aria-live="polite">
        {items.map((t) => <div key={t.id} className="tw-toast">{t.text}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}

/* Dropdown (grouped menu) */
export type MenuGroup<T extends string> = { group: string; items: { id: T; label: string }[] };
export function Dropdown<T extends string>({ label, value, groups, onChange }: { label: string; value: T; groups: MenuGroup<T>[]; onChange: (v: T) => void }) {
  const [open, setOpen] = useState(false);
  const current = groups.flatMap((g) => g.items).find((i) => i.id === value)?.label;
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open]);
  return (
    <div className="tw-dd">
      <button className="tw-dd__btn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => setOpen((o) => !o)}>
        <span className="tw-dd__label">{label}</span>{current}<span aria-hidden="true">▾</span>
      </button>
      {open && (
        <>
          <div className="tw-dd__scrim" onMouseDown={() => setOpen(false)} />
          <ul className="tw-dd__menu" role="listbox">
            {groups.map((g) => (
              <li key={g.group} role="presentation">
                <div className="tw-dd__group">{g.group}</div>
                {g.items.map((i) => (
                  <button key={i.id} role="option" aria-selected={i.id === value} className="tw-dd__item"
                    onClick={() => { onChange(i.id); setOpen(false); }}>
                    {i.label}{i.id === value && <span aria-hidden="true">✓</span>}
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
