import { useId } from "react";
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");

/** Checkbox with label and optional description. Supports `indeterminate`. */
export function Checkbox({ label, description, indeterminate, className, ...p }:
  Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: ReactNode; description?: string; indeterminate?: boolean }) {
  const id = useId();
  return (
    <label htmlFor={p.id ?? id} className={cx("tw-check", p.disabled && "is-disabled", className)}>
      <input {...p} id={p.id ?? id} type="checkbox"
        ref={(el) => { if (el) el.indeterminate = !!indeterminate; }} />
      <span className="tw-check__box" aria-hidden="true" />
      <span><span>{label}</span>{description && <span className="tw-hint" style={{ display: "block" }}>{description}</span>}</span>
    </label>
  );
}

/** Radio group. Pass options and a controlled value. */
export function RadioGroup<T extends string>({ name, label, options, value, onChange, disabled }: {
  name: string; label: string; value: T; onChange: (v: T) => void; disabled?: boolean;
  options: { value: T; label: string; description?: string; disabled?: boolean }[];
}) {
  return (
    <fieldset className="tw-radios" disabled={disabled}>
      <legend className="tw-label">{label}</legend>
      {options.map((o) => (
        <label key={o.value} className={cx("tw-check", "tw-check--radio", (disabled || o.disabled) && "is-disabled")}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} disabled={o.disabled} onChange={() => onChange(o.value)} />
          <span className="tw-check__box" aria-hidden="true" />
          <span><span>{o.label}</span>{o.description && <span className="tw-hint" style={{ display: "block" }}>{o.description}</span>}</span>
        </label>
      ))}
    </fieldset>
  );
}

export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...p} className={cx("tw-input", "tw-textarea", p.className)} />
);

/** Search field with a leading icon and an optional shortcut hint. */
export function SearchInput({ shortcut, className, ...p }: InputHTMLAttributes<HTMLInputElement> & { shortcut?: string }) {
  return (
    <div className={cx("tw-search", className)}>
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
      <input type="search" {...p} className="tw-search__input" />
      {shortcut && <kbd className="tw-kbd">{shortcut}</kbd>}
    </div>
  );
}

/** Range slider showing its current value. */
export function Slider({ label, value, onChange, min = 0, max = 100, step = 1, unit = "", disabled }: {
  label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; unit?: string; disabled?: boolean;
}) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="tw-field">
      <div className="tw-slider__head"><label className="tw-label" htmlFor={id}>{label}</label><span className="tw-sub">{value}{unit}</span></div>
      <input id={id} type="range" className="tw-slider" min={min} max={max} step={step} value={value} disabled={disabled}
        style={{ ["--pct" as string]: `${pct}%` }} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
