import { forwardRef, useId } from "react";
import type { InputHTMLAttributes, ReactNode, Ref, TextareaHTMLAttributes } from "react";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");
function setRef<T>(r: Ref<T> | undefined, v: T) { if (typeof r === "function") r(v); else if (r) (r as { current: T }).current = v; }

/** Checkbox with label and optional description. Supports `indeterminate`. Forwards its ref to the input. */
export const Checkbox = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: ReactNode; description?: string; indeterminate?: boolean }>(
  function Checkbox({ label, description, indeterminate, className, ...p }, ref) {
    const auto = useId();
    const id = p.id ?? auto;
    return (
      <label htmlFor={id} className={cx("tw-check", p.disabled && "is-disabled", className)}>
        <input {...p} id={id} type="checkbox"
          ref={(el) => { if (el) el.indeterminate = !!indeterminate; setRef(ref, el); }} />
        <span className="tw-check__box" aria-hidden="true" />
        <span className="tw-check__text"><span>{label}</span>{description && <span className="tw-hint">{description}</span>}</span>
      </label>
    );
  });

/** Radio group. Pass options and a controlled value. */
export function RadioGroup<T extends string>({ name, label, options, value, onChange, disabled, direction = "column" }: {
  name: string; label: string; value: T; onChange: (v: T) => void; disabled?: boolean; direction?: "row" | "column";
  options: { value: T; label: string; description?: string; disabled?: boolean }[];
}) {
  return (
    <fieldset className={cx("tw-radios", direction === "row" && "tw-radios--row")} disabled={disabled}>
      <legend className="tw-label">{label}</legend>
      {options.map((o) => (
        <label key={o.value} className={cx("tw-check", "tw-check--radio", (disabled || o.disabled) && "is-disabled")}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} disabled={o.disabled} onChange={() => onChange(o.value)} />
          <span className="tw-check__box" aria-hidden="true" />
          <span className="tw-check__text"><span>{o.label}</span>{o.description && <span className="tw-hint">{o.description}</span>}</span>
        </label>
      ))}
    </fieldset>
  );
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(
  function Textarea({ className, invalid, ...p }, ref) {
    return <textarea ref={ref} {...p} aria-invalid={invalid || p["aria-invalid"] || undefined} className={cx("tw-input", "tw-textarea", className)} />;
  });

/** Search field with a leading icon, optional shortcut hint and a clear button when it has a value. */
export const SearchInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { shortcut?: string; onClear?: () => void }>(
  function SearchInput({ shortcut, onClear, className, ...p }, ref) {
    const hasValue = p.value !== undefined && p.value !== "";
    return (
      <div className={cx("tw-search", className)}>
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <input ref={ref} type="search" {...p} className="tw-search__input" />
        {hasValue && onClear ? <button type="button" className="tw-search__clear" aria-label="Clear search" onClick={onClear}>×</button>
          : shortcut && <kbd className="tw-kbd">{shortcut}</kbd>}
      </div>
    );
  });

/** Range slider showing its current value. */
export function Slider({ label, value, onChange, min = 0, max = 100, step = 1, unit = "", disabled }: {
  label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; unit?: string; disabled?: boolean;
}) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="tw-field">
      <div className="tw-slider__head"><label className="tw-label" htmlFor={id}>{label}</label><output htmlFor={id} className="tw-sub">{value}{unit}</output></div>
      <input id={id} type="range" className="tw-slider" min={min} max={max} step={step} value={value} disabled={disabled}
        style={{ ["--pct" as string]: `${pct}%` }} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
