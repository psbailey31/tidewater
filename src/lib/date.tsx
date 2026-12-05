import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Icon } from "./icons";
import { Floating, useEscape } from "./a11y";
import { useStrings } from "./strings";

const sameDay = (a: Date | null | undefined, b: Date | null | undefined) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

export type DateRange = { start: Date | null; end: Date | null };

/**
 * Month calendar. Single date (`value`) or range (`range`) mode.
 * Arrow keys move by day and week, PageUp/PageDown by month, Enter picks.
 * `weekStartsOn` 1 = Monday (default), 0 = Sunday. Names come from the locale.
 */
export function Calendar({ value, onChange, range, onRangeChange, min, max, weekStartsOn = 1, locale }: {
  value?: Date | null; onChange?: (d: Date) => void;
  range?: DateRange; onRangeChange?: (r: DateRange) => void;
  min?: Date; max?: Date; weekStartsOn?: 0 | 1; locale?: string;
}) {
  const str = useStrings();
  const anchor = value ?? range?.start ?? new Date();
  const [month, setMonth] = useState(() => startOfMonth(anchor));
  const [focus, setFocus] = useState<Date>(anchor);
  const [hover, setHover] = useState<Date | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const keyed = useRef(false);
  const today = new Date();

  const days = useMemo(() => {
    const first = startOfMonth(month);
    const lead = (first.getDay() - weekStartsOn + 7) % 7;
    return Array.from({ length: 42 }, (_, i) => addDays(first, i - lead));
  }, [month, weekStartsOn]);
  const weekdays = useMemo(() => days.slice(0, 7).map((d) => d.toLocaleDateString(locale, { weekday: "short" }).slice(0, 2)), [days, locale]);
  const title = month.toLocaleDateString(locale, { month: "long", year: "numeric" });

  const disabled = (d: Date) => (!!min && d < new Date(min.getFullYear(), min.getMonth(), min.getDate())) || (!!max && d > max);
  const inRange = (d: Date) => {
    if (!range?.start) return false;
    const end = range.end ?? hover;
    if (!end) return false;
    const [a, b] = range.start <= end ? [range.start, end] : [end, range.start];
    return d >= a && d <= b;
  };
  const pick = (d: Date) => {
    if (disabled(d)) return;
    if (onRangeChange) {
      if (!range?.start || range.end) onRangeChange({ start: d, end: null });
      else onRangeChange(d < range.start ? { start: d, end: range.start } : { start: range.start, end: d });
    } else onChange?.(d);
  };
  const go = (d: Date) => { setFocus(d); if (d.getMonth() !== month.getMonth() || d.getFullYear() !== month.getFullYear()) setMonth(startOfMonth(d)); };
  useEffect(() => {
    if (!keyed.current) return;
    grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus({ preventScroll: true });
  }, [focus, month]);
  const onKey = (e: KeyboardEvent) => {
    keyed.current = true;
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in map) { e.preventDefault(); go(addDays(focus, map[e.key])); }
    else if (e.key === "PageUp" || e.key === "PageDown") { e.preventDefault(); go(new Date(focus.getFullYear(), focus.getMonth() + (e.key === "PageUp" ? -1 : 1), focus.getDate())); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(focus); }
  };

  return (
    <div className="tw-cal">
      <div className="tw-cal__head">
        <button type="button" className="tw-btn tw-btn--ghost tw-btn--icon tw-btn--sm" aria-label={str.previousMonth} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><Icon name="chevron-left" /></button>
        <span className="tw-cal__title" aria-live="polite">{title}</span>
        <button type="button" className="tw-btn tw-btn--ghost tw-btn--icon tw-btn--sm" aria-label={str.nextMonth} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><Icon name="chevron-right" /></button>
      </div>
      <div className="tw-cal__grid" role="grid" aria-label={title} ref={grid} onKeyDown={onKey} onMouseLeave={() => setHover(null)}>
        {weekdays.map((w, i) => <span key={i} className="tw-cal__wd" role="columnheader">{w}</span>)}
        {days.map((d) => {
          const out = d.getMonth() !== month.getMonth();
          const sel = sameDay(d, value) || sameDay(d, range?.start) || sameDay(d, range?.end);
          return (
            <button key={d.toISOString()} type="button" role="gridcell" tabIndex={sameDay(d, focus) ? 0 : -1}
              aria-selected={sel} aria-disabled={disabled(d) || undefined} aria-current={sameDay(d, today) ? "date" : undefined}
              aria-label={d.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              className={["tw-cal__day", out && "is-out", sel && "is-sel", inRange(d) && !sel && "is-range", sameDay(d, today) && "is-today"].filter(Boolean).join(" ")}
              onMouseEnter={() => setHover(d)} onClick={() => { setFocus(d); pick(d); }}>
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Text field that opens a calendar. Shows the date in the user's locale. */
export function DatePicker({ value, onChange, label, placeholder, min, max, locale, disabled, clearable = true }: {
  value: Date | null; onChange: (d: Date | null) => void; label: string; placeholder?: string;
  min?: Date; max?: Date; locale?: string; disabled?: boolean; clearable?: boolean;
}) {
  const str = useStrings();
  placeholder = placeholder ?? str.pickDate;
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); btn.current?.focus(); };
  useEscape(open, close);
  const text = value ? value.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }) : "";
  return (
    <div className="tw-combo">
      <button ref={btn} type="button" className="tw-combo__field tw-date__btn" aria-label={`${label}${text ? `: ${text}` : ""}`} aria-haspopup="dialog" aria-expanded={open}
        disabled={disabled} onClick={() => setOpen((o) => !o)}>
        <Icon name="calendar" className="tw-combo__chev" />
        <span className={text ? undefined : "tw-date__ph"}>{text || placeholder}</span>
        {clearable && value && !disabled && (
          <span role="button" tabIndex={-1} className="tw-combo__btn" aria-label={str.clearDate} onClick={(e) => { e.stopPropagation(); onChange(null); }}><Icon name="x" size={12} /></span>
        )}
      </button>
      {open && (
        <>
          <Floating anchor={btn} onDismiss={() => setOpen(false)} role="dialog" aria-label={label} className="tw-popover tw-date__pop">
            <Calendar value={value} onChange={(d) => { onChange(d); close(); }} min={min} max={max} locale={locale} />
          </Floating>
        </>
      )}
    </div>
  );
}
