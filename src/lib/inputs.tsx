import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ClipboardEvent, InputHTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { Icon } from "./icons";
import { Floating, useEscape } from "./a11y";
import { useStrings } from "./strings";
import { Calendar } from "./date";
import type { DateRange } from "./date";

/* ---------- InputGroup ---------- */
/** Text or a control before and after an input, sharing one border: "€", "https://", ".00". */
export function InputGroup({ prefix, suffix, children, invalid }: { prefix?: ReactNode; suffix?: ReactNode; children: ReactNode; invalid?: boolean }) {
  return (
    <div className="tw-igroup" aria-invalid={invalid || undefined}>
      {prefix !== undefined && <span className="tw-igroup__addon">{prefix}</span>}
      {children}
      {suffix !== undefined && <span className="tw-igroup__addon">{suffix}</span>}
    </div>
  );
}

/* ---------- PasswordInput ---------- */
const score = (v: string) => {
  if (!v) return 0;
  let s = v.length >= 12 ? 2 : v.length >= 8 ? 1 : 0;
  if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
  if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) s++;
  return Math.min(4, Math.max(1, s));
};
const STRENGTH = ["", "Weak", "Fair", "Good", "Strong"];

/** Password field with a show/hide button, a Caps Lock warning and an optional strength meter. Forwards its ref. */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  invalid?: boolean;
  /** Shows a four-step strength meter, for new passwords only. */
  strength?: boolean;
}>(function PasswordInput({ invalid, strength, className, onKeyUp, ...p }, ref) {
  const str = useStrings();
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const value = typeof p.value === "string" ? p.value : "";
  const level = strength ? score(value) : 0;
  return (
    <div className="tw-field">
      <div className={`tw-igroup${className ? ` ${className}` : ""}`} aria-invalid={invalid || undefined}>
        <input ref={ref} {...p} type={show ? "text" : "password"} className="tw-igroup__input" aria-invalid={invalid || undefined}
          onKeyUp={(e) => { setCaps(e.getModifierState("CapsLock")); onKeyUp?.(e); }} onBlur={(e) => { setCaps(false); p.onBlur?.(e); }} />
        <button type="button" className="tw-igroup__btn" aria-label={show ? str.hidePassword : str.showPassword} aria-pressed={show}
          onClick={() => setShow((s) => !s)} disabled={p.disabled}>
          <Icon name="eye" size={14} />
        </button>
      </div>
      {caps && <span className="tw-hint" role="status"><Icon name="warning" size={12} /> {str.capsLock}</span>}
      {strength && value && (
        <div className="tw-strength" data-level={level}>
          <span /><span /><span /><span /><em className="tw-sub">{STRENGTH[level]}</em>
        </div>
      )}
    </div>
  );
});

/* ---------- OtpInput ---------- */
/** One box per digit for verification codes. Typing moves forward, Backspace moves back, pasting fills every box. */
export function OtpInput({ length = 6, value, onChange, onComplete, label, invalid, disabled, autoFocus }: {
  length?: number; value: string; onChange: (v: string) => void; onComplete?: (v: string) => void;
  label: string; invalid?: boolean; disabled?: boolean; autoFocus?: boolean;
}) {
  const str = useStrings();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");
  const set = (next: string) => {
    const clean = next.replace(/\D/g, "").slice(0, length);
    onChange(clean);
    if (clean.length === length) onComplete?.(clean);
  };
  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();
  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i]) { e.preventDefault(); set(value.slice(0, i - 1) + value.slice(i)); focus(i - 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); focus(i - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); focus(i + 1); }
  };
  const onPaste = (e: ClipboardEvent) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!text) return;
    e.preventDefault();
    set(text);
    focus(text.length);
  };
  return (
    <div className="tw-otp" role="group" aria-label={label} onPaste={onPaste}>
      {digits.map((d, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} className="tw-otp__box tw-num" inputMode="numeric" maxLength={1}
          autoComplete={i === 0 ? "one-time-code" : "off"} autoFocus={autoFocus && i === 0} disabled={disabled}
          aria-label={str.digit(i + 1, length)} aria-invalid={invalid || undefined} value={d}
          onFocus={(e) => e.target.select()} onKeyDown={(e) => onKey(i, e)}
          onChange={(e) => {
            const ch = e.target.value.replace(/\D/g, "").slice(-1);
            if (!ch) return;
            set((value.slice(0, i) + ch + value.slice(i + 1)).slice(0, length));
            focus(i + 1);
          }} />
      ))}
    </div>
  );
}

/* ---------- TimeInput ---------- */
const pad = (n: number) => String(n).padStart(2, "0");
/** Reads loose input: "930" → 09:30, "9:5" → 09:05, "14" → 14:00, "2pm" → 14:00. */
export function parseTime(text: string): string | null {
  const t = text.trim().toLowerCase();
  const pm = /p/.test(t), am = /a/.test(t);
  const d = t.replace(/[^\d:]/g, "");
  let h: number, m: number;
  if (d.includes(":")) [h, m] = d.split(":").map((x) => Number(x || 0));
  else if (d.length <= 2) [h, m] = [Number(d), 0];
  else [h, m] = [Number(d.slice(0, d.length - 2)), Number(d.slice(-2))];
  if (Number.isNaN(h) || Number.isNaN(m) || d === "") return null;
  if (pm && h < 12) h += 12;
  if (am && h === 12) h = 0;
  return h > 23 || m > 59 ? null : `${pad(h)}:${pad(m)}`;
}

/** Time field with a list of times every `step` minutes. Type a time freely or pick one. Value is "HH:MM" (24-hour) or null. */
export function TimeInput({ value, onChange, label, step = 15, placeholder, disabled, invalid, min, max }: {
  value: string | null; onChange: (v: string | null) => void; label: string; step?: number;
  placeholder?: string; disabled?: boolean; invalid?: boolean; min?: string; max?: string;
}) {
  const str = useStrings();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const times = useMemo(() => {
    const out: string[] = [];
    for (let m = 0; m < 1440; m += step) {
      const t = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
      if ((!min || t >= min) && (!max || t <= max)) out.push(t);
    }
    return out;
  }, [step, min, max]);
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!open) return;
    const i = Math.max(0, times.findIndex((t) => t >= (value ?? "09:00")));
    setActive(i);
    requestAnimationFrame(() => list.current?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ block: "center" }));
  }, [open, times, value]);
  useEscape(open, () => setOpen(false));
  const commit = () => {
    if (draft !== null) onChange(draft.trim() === "" ? null : parseTime(draft) ?? value);
    setDraft(null);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(times.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (draft !== null) commit(); else if (open && times[active]) onChange(times[active]);
      setOpen(false);
    }
  };
  useEffect(() => { list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);
  return (
    <div className="tw-combo tw-time">
      <div ref={field} className="tw-combo__field" aria-invalid={invalid || undefined}>
        <Icon name="clock" className="tw-combo__chev" />
        <input role="combobox" aria-label={label} aria-expanded={open} aria-controls={id} disabled={disabled}
          aria-activedescendant={open ? `${id}-${active}` : undefined}
          className="tw-combo__input tw-num" placeholder={placeholder ?? str.pickTime} value={draft ?? value ?? ""}
          onFocus={() => setOpen(true)} onBlur={() => { commit(); setOpen(false); }}
          onChange={(e) => { setDraft(e.target.value); setOpen(true); }} onKeyDown={onKey} />
      </div>
      {open && (
        <Floating as="ul" anchor={field} matchWidth ref={list} id={id} role="listbox" className="tw-dd__menu tw-time__list">
          {times.map((t, i) => (
            <li key={t} id={`${id}-${i}`} data-i={i} role="option" aria-selected={t === value}
              className={`tw-menu__item tw-combo__opt tw-num${i === active ? " is-active" : ""}`}
              onMouseMove={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); onChange(t); setDraft(null); setOpen(false); }}>
              <span>{t}</span>{t === value && <Icon name="check" size={14} className="tw-menu__check" />}
            </li>
          ))}
        </Floating>
      )}
    </div>
  );
}

/* ---------- DateRangePicker ---------- */
export type RangePreset = { label: string; range: () => DateRange };
const day = (offset: number) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + offset); return d; };
export const defaultRangePresets: RangePreset[] = [
  { label: "Today", range: () => ({ start: day(0), end: day(0) }) },
  { label: "Last 7 days", range: () => ({ start: day(-6), end: day(0) }) },
  { label: "Last 30 days", range: () => ({ start: day(-29), end: day(0) }) },
  { label: "This month", range: () => { const s = day(0); s.setDate(1); return { start: s, end: day(0) }; } },
  { label: "Last month", range: () => { const s = day(0); s.setDate(1); s.setMonth(s.getMonth() - 1); const e = day(0); e.setDate(0); return { start: s, end: e }; } },
];

/** A field that opens a range calendar with quick presets. */
export function DateRangePicker({ value, onChange, label, presets = defaultRangePresets, placeholder, locale, min, max, disabled }: {
  value: DateRange; onChange: (r: DateRange) => void; label: string; presets?: RangePreset[];
  placeholder?: string; locale?: string; min?: Date; max?: Date; disabled?: boolean;
}) {
  const str = useStrings();
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); btn.current?.focus(); };
  useEscape(open, close);
  const f = (d: Date) => d.toLocaleDateString(locale, { day: "numeric", month: "short" });
  const text = value.start ? `${f(value.start)} – ${value.end ? `${f(value.end)} ${value.end.getFullYear()}` : "…"}` : "";
  return (
    <div className="tw-combo">
      <button ref={btn} type="button" className="tw-combo__field tw-date__btn" aria-haspopup="dialog" aria-expanded={open} disabled={disabled}
        aria-label={`${label}${text ? `: ${text}` : ""}`} onClick={() => setOpen((o) => !o)}>
        <Icon name="calendar" className="tw-combo__chev" />
        <span className={text ? undefined : "tw-date__ph"}>{text || placeholder || str.pickRange}</span>
        {value.start && !disabled && (
          <span role="button" tabIndex={-1} className="tw-combo__btn" aria-label={str.clearDate}
            onClick={(e) => { e.stopPropagation(); onChange({ start: null, end: null }); }}><Icon name="x" size={12} /></span>
        )}
      </button>
      {open && (
        <>
          <Floating anchor={btn} onDismiss={() => setOpen(false)} role="dialog" aria-label={label} className="tw-popover tw-range">
            {presets.length > 0 && (
              <div className="tw-range__presets">
                {presets.map((p) => (
                  <button key={p.label} type="button" className="tw-menu__item" onClick={() => { onChange(p.range()); close(); }}>{p.label}</button>
                ))}
              </div>
            )}
            <Calendar range={value} locale={locale} min={min} max={max}
              onRangeChange={(r) => { onChange(r); if (r.start && r.end) close(); }} />
          </Floating>
        </>
      )}
    </div>
  );
}
