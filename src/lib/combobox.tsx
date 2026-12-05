import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Icon } from "./icons";
import { useEscape } from "./a11y";
import { useStrings } from "./strings";
import { Floating } from "./a11y";

export type Option<T extends string = string> = { value: T; label: string; description?: string; disabled?: boolean; icon?: ReactNode };

const match = (o: Option, q: string) => !q || `${o.label} ${o.description ?? ""}`.toLowerCase().includes(q.toLowerCase());
/* Best matches first: label starts with the query, then a word in the label does, then the label contains it, then the description. */
function ranked<T extends Option>(options: T[], q: string): T[] {
  if (!q) return options;
  const needle = q.toLowerCase();
  const score = (o: Option) => {
    const l = o.label.toLowerCase();
    if (l.startsWith(needle)) return 0;
    if (l.split(/[\s,()\-/]+/).some((w) => w.startsWith(needle))) return 1;
    if (l.includes(needle)) return 2;
    return (o.description ?? "").toLowerCase().includes(needle) ? 3 : 4;
  };
  const buckets: T[][] = [[], [], [], [], []];
  for (const o of options) buckets[score(o)].push(o);
  return buckets.slice(0, 4).flat();
}

/* Shared listbox keyboard logic for Combobox and MultiSelect. */
function useListNav<T extends string>(items: Option<T>[], open: boolean) {
  const [active, setActive] = useState(0);
  useEffect(() => { if (open) setActive(Math.max(0, items.findIndex((i) => !i.disabled))); }, [open, items]);
  const move = (d: 1 | -1) => setActive((a) => {
    for (let k = 1; k <= items.length; k++) { const n = (a + d * k + items.length) % items.length; if (!items[n].disabled) return n; }
    return a;
  });
  return { active, setActive, move };
}

function List<T extends string>({ id, items, active, setActive, onPick, selected, empty, anchor, more = 0 }: {
  anchor: React.RefObject<HTMLElement | null>; id: string; items: Option<T>[]; active: number; setActive: (i: number) => void; onPick: (o: Option<T>) => void; selected: (v: T) => boolean; empty: string; more?: number;
}) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => { ref.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);
  return (
    <Floating as="ul" anchor={anchor} matchWidth ref={ref} id={id} role="listbox" className="tw-dd__menu tw-combo__list">
      {items.length === 0 && <li className="tw-combo__empty">{empty}</li>}
      {items.map((o, i) => (
        <li key={o.value} id={`${id}-${i}`} data-i={i} role="option" aria-selected={selected(o.value)} aria-disabled={o.disabled || undefined}
          className={`tw-menu__item tw-combo__opt${i === active ? " is-active" : ""}`}
          onMouseMove={() => !o.disabled && setActive(i)} onMouseDown={(e) => { e.preventDefault(); if (!o.disabled) onPick(o); }}>
          {o.icon && <span className="tw-menu__icon">{o.icon}</span>}
          <span className="tw-combo__label">{o.label}{o.description && <span className="tw-sub">{o.description}</span>}</span>
          {selected(o.value) && <Icon name="check" size={14} className="tw-menu__check" />}
        </li>
      ))}
      {more > 0 && <li className="tw-combo__empty" role="presentation">{more.toLocaleString()} more. Keep typing to narrow the list.</li>}
    </Floating>
  );
}

/** Searchable single select. Type to filter, arrows to move, Enter to choose, Esc to close. */
export function Combobox<T extends string>({ options, value, onChange, placeholder, label, disabled, invalid, emptyText, limit = 100 }: {
  options: Option<T>[]; value: T | null; onChange: (v: T | null) => void; placeholder?: string; label: string;
  disabled?: boolean; invalid?: boolean; emptyText?: string;
  /** Most matches listed at once, so long lists (thousands of cities) stay fast. Typing narrows them. */
  limit?: number;
}) {
  const str = useStrings();
  placeholder = placeholder ?? str.select;
  emptyText = emptyText ?? str.noMatches;
  const id = useId();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value);
  const matches = useMemo(() => ranked(options, q), [options, q]);
  const items = useMemo(() => matches.slice(0, limit), [matches, limit]);
  const { active, setActive, move } = useListNav(items, open);
  const close = () => { setOpen(false); setQ(""); };
  useEscape(open, close);
  const pick = (o: Option<T>) => { onChange(o.value); close(); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); open ? move(1) : setOpen(true); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Enter" && open && items[active]) { e.preventDefault(); pick(items[active]); }
  };
  return (
    <div className={`tw-combo${disabled ? " is-disabled" : ""}`}>
      <div ref={field} className="tw-combo__field" aria-invalid={invalid || undefined} onMouseDown={(e) => { if (e.target !== input.current) { e.preventDefault(); input.current?.focus(); setOpen(true); } }}>
        {current?.icon && !q && <span className="tw-menu__icon">{current.icon}</span>}
        <input ref={input} role="combobox" aria-label={label} aria-expanded={open} aria-controls={id} aria-autocomplete="list" disabled={disabled}
          aria-activedescendant={open && items[active] ? `${id}-${active}` : undefined}
          className="tw-combo__input" placeholder={current?.label ?? placeholder} value={q}
          onFocus={() => setOpen(true)} onBlur={close} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onKeyDown={onKey}
          style={current && !q ? { ["--ph" as string]: "var(--text)" } : undefined} />
        {value !== null && !disabled
          ? <button type="button" className="tw-combo__btn" aria-label={str.clear} onMouseDown={(e) => { e.preventDefault(); onChange(null); }}><Icon name="x" size={12} /></button>
          : <Icon name="chevrons-up-down" size={14} className="tw-combo__chev" />}
      </div>
      {open && <List anchor={field} id={id} items={items} active={active} setActive={setActive} onPick={pick} selected={(v) => v === value} empty={emptyText} more={matches.length - items.length} />}
    </div>
  );
}

/** Multi select shown as removable tags inside the field. Backspace on an empty field removes the last tag. */
export function MultiSelect<T extends string>({ options, value, onChange, placeholder, label, disabled, max }: {
  options: Option<T>[]; value: T[]; onChange: (v: T[]) => void; placeholder?: string; label: string; disabled?: boolean; max?: number;
}) {
  const str = useStrings();
  placeholder = placeholder ?? str.add;
  const id = useId();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const items = useMemo(() => ranked(options, q), [options, q]);
  const { active, setActive, move } = useListNav(items, open);
  const full = max !== undefined && value.length >= max;
  const toggle = (o: Option<T>) => {
    const has = value.includes(o.value);
    if (!has && full) return;
    onChange(has ? value.filter((v) => v !== o.value) : [...value, o.value]);
    setQ("");
  };
  useEscape(open, () => setOpen(false));
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); open ? move(1) : setOpen(true); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Enter" && open && items[active]) { e.preventDefault(); toggle(items[active]); }
    else if (e.key === "Backspace" && !q && value.length) onChange(value.slice(0, -1));
  };
  return (
    <div className={`tw-combo${disabled ? " is-disabled" : ""}`}>
      <div className="tw-combo__field tw-combo__field--multi" onMouseDown={(e) => { if (e.target !== input.current) { e.preventDefault(); input.current?.focus(); setOpen(true); } }}>
        {value.map((v) => {
          const o = options.find((x) => x.value === v);
          return (
            <span key={v} className="tw-tag">{o?.label ?? v}
              <button type="button" className="tw-tag__x" aria-label={str.remove(o?.label ?? v)} disabled={disabled}
                onMouseDown={(e) => { e.preventDefault(); onChange(value.filter((x) => x !== v)); }}><Icon name="x" size={12} /></button>
            </span>
          );
        })}
        <input ref={input} role="combobox" aria-label={label} aria-expanded={open} aria-controls={id} aria-autocomplete="list" disabled={disabled}
          aria-activedescendant={open && items[active] ? `${id}-${active}` : undefined}
          className="tw-combo__input" placeholder={value.length ? "" : placeholder} value={q}
          onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onKeyDown={onKey} />
      </div>
      {open && <List anchor={field} id={id} items={items.map((o) => (full && !value.includes(o.value) ? { ...o, disabled: true } : o))}
        active={active} setActive={setActive} onPick={toggle} selected={(v) => value.includes(v)} empty={str.noMatches} />}
    </div>
  );
}
