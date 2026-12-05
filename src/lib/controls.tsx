import { forwardRef, useId, useRef, useState } from "react";
import type { DragEvent, InputHTMLAttributes, ReactNode } from "react";
import { Icon } from "./icons";
import type { IconName } from "./icons";
import { useStrings } from "./strings";

/* ---------- NumberInput ---------- */
/** Number field with step buttons. Arrow Up/Down step; Shift steps by 10×. The value is clamped on blur. */
export const NumberInput = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  value: number | null; onChange: (v: number | null) => void; min?: number; max?: number; step?: number; unit?: string; invalid?: boolean;
}>(function NumberInput({ value, onChange, min = -Infinity, max = Infinity, step = 1, unit, invalid, disabled, className, ...p }, ref) {
  const str = useStrings();
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const bump = (d: number) => onChange(clamp((value ?? (Number.isFinite(min) ? min : 0)) + d));
  return (
    <div className={`tw-num-input${className ? ` ${className}` : ""}`} aria-invalid={invalid || undefined} data-disabled={disabled || undefined}>
      <button type="button" tabIndex={-1} className="tw-num-input__btn" aria-label={str.decrease} disabled={disabled || (value ?? 0) <= min} onClick={() => bump(-step)}><Icon name="minus" size={14} /></button>
      <input ref={ref} {...p} inputMode="decimal" disabled={disabled} className="tw-num-input__field tw-num"
        value={draft ?? (value ?? "")}
        onChange={(e) => { setDraft(e.target.value); const n = Number(e.target.value); if (e.target.value === "") onChange(null); else if (Number.isFinite(n)) onChange(n); }}
        onBlur={() => { setDraft(null); if (value !== null) onChange(clamp(value)); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); bump((e.key === "ArrowUp" ? 1 : -1) * step * (e.shiftKey ? 10 : 1)); setDraft(null); }
        }}
        role="spinbutton" aria-valuenow={value ?? undefined} aria-valuemin={Number.isFinite(min) ? min : undefined} aria-valuemax={Number.isFinite(max) ? max : undefined} />
      {unit && <span className="tw-num-input__unit">{unit}</span>}
      <button type="button" tabIndex={-1} className="tw-num-input__btn" aria-label={str.increase} disabled={disabled || (value ?? 0) >= max} onClick={() => bump(step)}><Icon name="plus" size={14} /></button>
    </div>
  );
});

/* ---------- ToggleGroup ---------- */
/** Several independent on/off buttons, for filters and formatting. Use Segmented for one-of-many. */
export function ToggleGroup<T extends string>({ items, value, onChange, label }: {
  items: { id: T; label: ReactNode; icon?: IconName; disabled?: boolean }[]; value: T[]; onChange: (v: T[]) => void; label: string;
}) {
  return (
    <div className="tw-toggles" role="group" aria-label={label}>
      {items.map((i) => {
        const on = value.includes(i.id);
        return (
          <button key={i.id} type="button" aria-pressed={on} disabled={i.disabled} className="tw-toggle"
            onClick={() => onChange(on ? value.filter((v) => v !== i.id) : [...value, i.id])}>
            {i.icon && <Icon name={i.icon} size={14} />}{i.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Accordion ---------- */
export type AccordionItem = { id: string; title: ReactNode; content: ReactNode; meta?: ReactNode; disabled?: boolean };
/** Disclosure list. `multiple` lets several sections stay open. */
export function Accordion({ items, multiple = false, defaultOpen = [] }: { items: AccordionItem[]; multiple?: boolean; defaultOpen?: string[] }) {
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const base = useId();
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : multiple ? [...o, id] : [id]));
  return (
    <div className="tw-accordion">
      {items.map((it) => {
        const isOpen = open.includes(it.id);
        return (
          <div key={it.id} className="tw-accordion__item" data-open={isOpen || undefined}>
            <h3 className="tw-accordion__h">
              <button type="button" className="tw-accordion__btn" aria-expanded={isOpen} aria-controls={`${base}-${it.id}`} disabled={it.disabled} onClick={() => toggle(it.id)}>
                <Icon name="chevron-right" size={14} className="tw-accordion__chev" />
                <span className="tw-accordion__title">{it.title}</span>
                {it.meta && <span className="tw-sub">{it.meta}</span>}
              </button>
            </h3>
            <div id={`${base}-${it.id}`} role="region" className="tw-accordion__panel" hidden={!isOpen}>{it.content}</div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- FileDrop ---------- */
const fmtSize = (b: number) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1048576).toFixed(1)} MB`);

/** Drop zone with a browse button and a file list. Rejects files over `maxSize` bytes or outside `accept`. */
export function FileDrop({ files, onChange, accept, multiple = true, maxSize, hint }: {
  files: File[]; onChange: (f: File[]) => void; accept?: string; multiple?: boolean; maxSize?: number; hint?: string;
}) {
  const str = useStrings();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const okType = (f: File) => !accept || accept.split(",").map((s) => s.trim().toLowerCase()).some((a) =>
    a.startsWith(".") ? f.name.toLowerCase().endsWith(a) : a.endsWith("/*") ? f.type.startsWith(a.slice(0, -1)) : f.type === a);
  const add = (list: FileList | null) => {
    if (!list) return;
    const incoming = [...list];
    const bad = incoming.filter((f) => !okType(f) || (maxSize !== undefined && f.size > maxSize));
    setError(bad.length ? str.notAdded(bad.map((f) => f.name)) : null);
    const good = incoming.filter((f) => !bad.includes(f));
    onChange(multiple ? [...files, ...good] : good.slice(0, 1));
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); };
  return (
    <div className="tw-filedrop-wrap">
      <div className="tw-filedrop" data-over={over || undefined}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={onDrop}>
        <Icon name="upload" size={20} className="tw-filedrop__icon" />
        <div><strong>{str.dropFiles}</strong> {str.or}{" "}
          <button type="button" className="tw-filedrop__browse" onClick={() => input.current?.click()}>{str.browse}</button>
        </div>
        {(hint || maxSize) && <span className="tw-sub">{hint ?? str.upTo(fmtSize(maxSize!))}</span>}
        <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </div>
      {error && <div className="tw-hint tw-hint--error" role="alert">{error}</div>}
      {files.length > 0 && (
        <ul className="tw-filelist">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`}>
              <Icon name="file" size={14} /><span className="tw-filelist__name">{f.name}</span><span className="tw-sub tw-num">{fmtSize(f.size)}</span>
              <button type="button" className="tw-tag__x" aria-label={str.remove(f.name)} onClick={() => onChange(files.filter((_, k) => k !== i))}><Icon name="x" size={12} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
