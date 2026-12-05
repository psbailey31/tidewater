import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { Button, IconButton, Segmented } from "./core";
import { Icon } from "./icons";
import { useStrings } from "./strings";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");
const DAY = 864e5;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const diffDays = (a: Date, b: Date) => Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY);
const startOfWeek = (d: Date, weekStartsOn: 0 | 1) => addDays(startOfDay(d), -((d.getDay() - weekStartsOn + 7) % 7));
const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes();

export type ScheduleTone = "accent" | "ok" | "warn" | "bad" | "neutral";

/* ---------- EventCalendar ---------- */

export type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  /** When it ends. Leave it out for a one-hour event, or for an all-day event on its start day. */
  end?: Date;
  /** Shown in the all-day row of the week view, and without a time in the month view. */
  allDay?: boolean;
  tone?: ScheduleTone;
};

/** The days an event touches, as midnight dates. An end at exactly 00:00 does not count as another day. */
function eventDays(e: CalendarEvent): { first: Date; last: Date } {
  const first = startOfDay(e.start);
  let end = e.end ?? e.start;
  if (end < e.start) end = e.start;
  let last = startOfDay(end);
  if (last > first && minutesOf(end) === 0 && !e.allDay) last = addDays(last, -1);
  return { first, last };
}
const touches = (e: CalendarEvent, day: Date) => { const { first, last } = eventDays(e); return day >= first && day <= last; };

/** Places events that overlap in time side by side: returns each event's lane and how many lanes its cluster has. */
function layoutLanes(events: { id: string; from: number; to: number }[]) {
  const sorted = [...events].sort((a, b) => a.from - b.from || b.to - a.to);
  const out = new Map<string, { lane: number; lanes: number }>();
  let cluster: typeof sorted = [], clusterEnd = -1;
  const flush = () => {
    const ends: number[] = [];
    const lanes = new Map<string, number>();
    for (const e of cluster) {
      let l = ends.findIndex((x) => x <= e.from);
      if (l < 0) { l = ends.length; ends.push(e.to); } else ends[l] = e.to;
      lanes.set(e.id, l);
    }
    for (const e of cluster) out.set(e.id, { lane: lanes.get(e.id)!, lanes: ends.length });
    cluster = [];
  };
  for (const e of sorted) {
    if (cluster.length && e.from >= clusterEnd) { flush(); clusterEnd = -1; }
    cluster.push(e);
    clusterEnd = Math.max(clusterEnd, e.to);
  }
  if (cluster.length) flush();
  return out;
}

const fmtTime = (d: Date, locale?: string) => d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });

/**
 * A calendar of events in a month grid or a week with an hour scale. Events are buttons, so they can be
 * focused and opened with the keyboard. It is controlled by `date` and `view` when you pass them, and keeps its own state otherwise.
 * Clicking an empty day calls `onDayClick`; "+N more" in the month view opens that week.
 */
export function EventCalendar({ events, date, defaultDate, onDateChange, view, defaultView = "month", onViewChange, onEventClick, onDayClick, weekStartsOn = 1, locale, startHour = 7, endHour = 20, maxPerDay = 3 }: {
  events: CalendarEvent[];
  /** The day being shown (the month or week containing it). */
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  view?: "month" | "week";
  defaultView?: "month" | "week";
  onViewChange?: (view: "month" | "week") => void;
  onEventClick?: (event: CalendarEvent) => void;
  /** Called with a day (at midnight) when someone clicks its number or an empty part of it. In the week view an empty hour passes that hour. */
  onDayClick?: (day: Date) => void;
  /** 1 = Monday (default), 0 = Sunday. */
  weekStartsOn?: 0 | 1;
  locale?: string;
  /** First and last hour shown in the week view. Events outside it are clipped. */
  startHour?: number;
  endHour?: number;
  /** Events a month cell shows before "+N more". */
  maxPerDay?: number;
}) {
  const str = useStrings();
  const [ownDate, setOwnDate] = useState(() => defaultDate ?? new Date());
  const [ownView, setOwnView] = useState(defaultView);
  const cur = date ?? ownDate;
  const mode = view ?? ownView;
  const setDate = (d: Date) => { setOwnDate(d); onDateChange?.(d); };
  const setView = (v: "month" | "week") => { setOwnView(v); onViewChange?.(v); };
  const today = new Date();

  const step = (dir: -1 | 1) => setDate(mode === "month" ? new Date(cur.getFullYear(), cur.getMonth() + dir, 1) : addDays(cur, dir * 7));
  const monthDays = useMemo(() => {
    const first = new Date(cur.getFullYear(), cur.getMonth(), 1);
    const gridStart = startOfWeek(first, weekStartsOn);
    const last = new Date(cur.getFullYear(), cur.getMonth() + 1, 0);
    const n = Math.ceil((diffDays(gridStart, last) + 1) / 7) * 7;
    return Array.from({ length: n }, (_, i) => addDays(gridStart, i));
  }, [cur, weekStartsOn]);
  const weekDays = useMemo(() => { const s = startOfWeek(cur, weekStartsOn); return Array.from({ length: 7 }, (_, i) => addDays(s, i)); }, [cur, weekStartsOn]);
  const title = mode === "month"
    ? cur.toLocaleDateString(locale, { month: "long", year: "numeric" })
    : `${weekDays[0].toLocaleDateString(locale, { day: "numeric", month: "short" })} – ${weekDays[6].toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })}`;
  const dayName = (d: Date, w: "short" | "long" = "short") => d.toLocaleDateString(locale, { weekday: w });
  const dayLabel = (d: Date) => d.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
  const byStart = (a: CalendarEvent, b: CalendarEvent) => a.start.getTime() - b.start.getTime();

  const chip = (e: CalendarEvent, day: Date, showTime: boolean) => {
    const { first } = eventDays(e);
    const cont = !sameDay(first, day);
    return (
      <button key={e.id} type="button" className={cx("tw-ev", `tw-ev--${e.tone ?? "accent"}`, cont && "is-cont")}
        onClick={() => onEventClick?.(e)}
        aria-label={`${e.title}${e.allDay ? `, ${str.allDay}` : `, ${fmtTime(e.start, locale)}`}`}>
        {showTime && !e.allDay && !cont && <span className="tw-ev__time">{fmtTime(e.start, locale)}</span>}
        <span className="tw-ev__title">{e.title}</span>
      </button>
    );
  };

  const hours = Math.max(1, endHour - startHour);
  const hourRows = Array.from({ length: hours }, (_, i) => startHour + i);

  return (
    <section className="tw-cal2" aria-label={title}>
      <header className="tw-cal2__bar">
        <div className="tw-cal2__nav">
          <IconButton label={str.previous} size="sm" onClick={() => step(-1)}><Icon name="chevron-left" size={16} /></IconButton>
          <IconButton label={str.next} size="sm" onClick={() => step(1)}><Icon name="chevron-right" size={16} /></IconButton>
          <Button size="sm" onClick={() => setDate(new Date())}>{str.today}</Button>
        </div>
        <h3 className="tw-cal2__title" aria-live="polite">{title}</h3>
        <Segmented size="sm" label={str.calendarViews} value={mode} onChange={setView}
          items={[{ id: "month", label: str.monthView }, { id: "week", label: str.weekView }]} />
      </header>

      {mode === "month" ? (
        <div className="tw-cal2__month">
          <div className="tw-cal2__heads" aria-hidden="true">{monthDays.slice(0, 7).map((d) => <span key={d.getDay()}>{dayName(d)}</span>)}</div>
          <div className="tw-cal2__cells">
            {monthDays.map((d) => {
              const list = events.filter((e) => touches(e, d)).sort(byStart);
              const shown = list.slice(0, maxPerDay);
              return (
                <div key={d.getTime()} className={cx("tw-cal2__cell", d.getMonth() !== cur.getMonth() && "is-out", sameDay(d, today) && "is-today")}>
                  <button type="button" className="tw-cal2__num" aria-label={onDayClick ? str.newEventOn(dayLabel(d)) : dayLabel(d)}
                    aria-current={sameDay(d, today) ? "date" : undefined} onClick={() => onDayClick?.(d)} disabled={!onDayClick}>{d.getDate()}</button>
                  <div className="tw-cal2__events">
                    {shown.map((e) => chip(e, d, true))}
                    {list.length > shown.length && (
                      <button type="button" className="tw-cal2__more" onClick={() => { setView("week"); setDate(d); }}>{str.moreEvents(list.length - shown.length)}</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="tw-cal2__week">
          <div className="tw-cal2__wk-head">
            <span />
            {weekDays.map((d) => (
              <span key={d.getTime()} className={cx("tw-cal2__wk-day", sameDay(d, today) && "is-today")} aria-current={sameDay(d, today) ? "date" : undefined}>
                <span className="tw-sub">{dayName(d)}</span> <span className="tw-cal2__wk-num">{d.getDate()}</span>
              </span>
            ))}
          </div>
          <div className="tw-cal2__allday">
            <span className="tw-sub">{str.allDay}</span>
            {weekDays.map((d) => (
              <div key={d.getTime()} className="tw-cal2__allcell">
                {events.filter((e) => touches(e, d) && (e.allDay || eventDays(e).last > eventDays(e).first)).sort(byStart).map((e) => chip(e, d, false))}
              </div>
            ))}
          </div>
          <div className="tw-cal2__grid" style={{ ["--hours" as string]: hours }}>
            <div className="tw-cal2__scale" aria-hidden="true">
              {hourRows.map((h) => <span key={h}>{String(h).padStart(2, "0")}:00</span>)}
            </div>
            {weekDays.map((d) => {
              const timed = events.filter((e) => !e.allDay && touches(e, d) && eventDays(e).last.getTime() === eventDays(e).first.getTime()).sort(byStart);
              const spans = timed.map((e) => ({ id: e.id, from: minutesOf(e.start), to: Math.max(minutesOf(e.start) + 30, e.end ? minutesOf(e.end) || 1440 : minutesOf(e.start) + 60) }));
              const lanes = layoutLanes(spans);
              return (
                <div key={d.getTime()} className={cx("tw-cal2__col", sameDay(d, today) && "is-today")}>
                  {hourRows.map((h) => {
                    const slot = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h);
                    return <button key={h} type="button" className="tw-cal2__slot" tabIndex={-1} disabled={!onDayClick}
                      aria-label={str.newEventOn(`${dayLabel(d)} ${String(h).padStart(2, "0")}:00`)} onClick={() => onDayClick?.(slot)} />;
                  })}
                  {timed.map((e) => {
                    const sp = spans.find((s) => s.id === e.id)!;
                    const from = Math.max(sp.from, startHour * 60), to = Math.min(sp.to, endHour * 60);
                    if (to <= from) return null;
                    const l = lanes.get(e.id)!;
                    return (
                      <button key={e.id} type="button" className={cx("tw-ev", "tw-ev--block", `tw-ev--${e.tone ?? "accent"}`)}
                        style={{ top: `${((from - startHour * 60) / (hours * 60)) * 100}%`, height: `${((to - from) / (hours * 60)) * 100}%`, left: `${(l.lane / l.lanes) * 100}%`, width: `${100 / l.lanes}%` }}
                        onClick={() => onEventClick?.(e)} aria-label={`${e.title}, ${fmtTime(e.start, locale)}${e.end ? ` – ${fmtTime(e.end, locale)}` : ""}`}>
                        <span className="tw-ev__time">{fmtTime(e.start, locale)}</span>
                        <span className="tw-ev__title">{e.title}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}
      {events.length === 0 && <p className="tw-sub tw-cal2__empty">{str.noEvents}</p>}
    </section>
  );
}

/* ---------- Gantt ---------- */

export type GanttTask = {
  id: string;
  name: string;
  /** First day of the task. */
  start: Date;
  /** Last day of the task, included. */
  end: Date;
  /** 0 to 100. Fills part of the bar. */
  progress?: number;
  /** Ids of tasks that must finish first. An arrow is drawn from each to this task. */
  deps?: string[];
  tone?: ScheduleTone;
};

const ZOOM_PX = { day: 34, week: 14, month: 5 } as const;
const ROW = 36;

/**
 * Tasks as bars on a timeline, with dependency arrows and a line for today.
 * Drag a bar to move it and drag its ends to change its length, or use the keyboard:
 * focus a bar, then the left and right arrows move it by a day and Shift with the arrows moves its end.
 * Controlled: it calls `onChange` with the full updated list. Leave `onChange` out for a read-only chart.
 */
export function Gantt({ tasks, onChange, zoom, defaultZoom = "week", onZoomChange, onTaskClick, label = "Timeline", locale }: {
  tasks: GanttTask[];
  onChange?: (tasks: GanttTask[]) => void;
  zoom?: "day" | "week" | "month";
  defaultZoom?: "day" | "week" | "month";
  onZoomChange?: (zoom: "day" | "week" | "month") => void;
  onTaskClick?: (task: GanttTask) => void;
  /** Accessible name of the chart. */
  label?: string;
  locale?: string;
}) {
  const str = useStrings();
  const [ownZoom, setOwnZoom] = useState(defaultZoom);
  const z = zoom ?? ownZoom;
  const px = ZOOM_PX[z];
  const [drag, setDrag] = useState<{ id: string; mode: "move" | "start" | "end"; x0: number; delta: number } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const today = startOfDay(new Date());
  const editable = !!onChange;

  // While dragging, show the task where it would land.
  const shown = useMemo(() => tasks.map((t) => {
    if (!drag || drag.id !== t.id || !drag.delta) return t;
    if (drag.mode === "move") return { ...t, start: addDays(t.start, drag.delta), end: addDays(t.end, drag.delta) };
    if (drag.mode === "start") return { ...t, start: addDays(t.start, Math.min(drag.delta, diffDays(t.start, t.end))) };
    return { ...t, end: addDays(t.end, Math.max(drag.delta, -diffDays(t.start, t.end))) };
  }), [tasks, drag]);

  const range = useMemo(() => {
    const dates = [...shown.flatMap((t) => [t.start, t.end]), today];
    const lo = new Date(Math.min(...dates.map((d) => d.getTime())));
    const hi = new Date(Math.max(...dates.map((d) => d.getTime())));
    const from = startOfWeek(addDays(lo, -3), 1);
    return { from, days: diffDays(from, addDays(hi, 10)) + 1 };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, today.getTime()]);
  const width = range.days * px;
  const x = (d: Date) => diffDays(range.from, d) * px;
  const fmt = (d: Date) => d.toLocaleDateString(locale, { day: "numeric", month: "short" });

  const months = useMemo(() => {
    const out: { label: string; left: number; width: number }[] = [];
    for (let i = 0; i < range.days; i++) {
      const d = addDays(range.from, i);
      if (!out.length || d.getDate() === 1) out.push({ label: d.toLocaleDateString(locale, { month: "long", year: "numeric" }), left: i * px, width: 0 });
      const m = out[out.length - 1];
      m.width = (i + 1) * px - m.left;
    }
    return out;
  }, [range, px, locale]);
  const ticks = useMemo(() => {
    const out: { label: string; left: number }[] = [];
    for (let i = 0; i < range.days; i++) {
      const d = addDays(range.from, i);
      if (z === "day") out.push({ label: String(d.getDate()), left: i * px });
      else if (z === "week" && d.getDay() === 1) out.push({ label: String(d.getDate()), left: i * px });
    }
    return out;
  }, [range, px, z]);

  const update = (id: string, patch: Partial<GanttTask>) => onChange?.(tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const onKey = (e: KeyboardEvent, t: GanttTask) => {
    if (e.key === "Enter" || e.key === " ") { if (onTaskClick) { e.preventDefault(); onTaskClick(t); } return; }
    if (!editable || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    const n = e.key === "ArrowLeft" ? -1 : 1;
    if (e.shiftKey) { if (diffDays(t.start, t.end) + n >= 0) update(t.id, { end: addDays(t.end, n) }); }
    else update(t.id, { start: addDays(t.start, n), end: addDays(t.end, n) });
  };

  const down = (e: PointerEvent, t: GanttTask, mode: "move" | "start" | "end") => {
    if (!editable || e.button !== 0) return;
    e.stopPropagation();
    const x0 = e.clientX;
    let delta = 0;
    setDrag({ id: t.id, mode, x0, delta: 0 });
    const move = (ev: globalThis.PointerEvent) => { delta = Math.round((ev.clientX - x0) / px); setDrag({ id: t.id, mode, x0, delta }); };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDrag(null);
      if (!delta) { onTaskClick?.(t); return; }
      if (mode === "move") update(t.id, { start: addDays(t.start, delta), end: addDays(t.end, delta) });
      else if (mode === "start") update(t.id, { start: addDays(t.start, Math.min(delta, diffDays(t.start, t.end))) });
      else update(t.id, { end: addDays(t.end, Math.max(delta, -diffDays(t.start, t.end))) });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  // Start with today (or the first task) in view.
  useEffect(() => {
    const el = scroller.current;
    if (el && el.scrollLeft === 0) el.scrollLeft = Math.max(0, x(shown[0]?.start ?? today) - 40);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [z]);

  const rowOf = new Map(shown.map((t, i) => [t.id, i]));
  const byId = new Map(shown.map((t) => [t.id, t]));
  const arrows = shown.flatMap((t) => (t.deps ?? []).flatMap((id) => {
    const from = byId.get(id);
    if (!from) return [];
    const x1 = x(addDays(from.end, 1)), y1 = rowOf.get(id)! * ROW + ROW / 2;
    const x2 = x(t.start), y2 = rowOf.get(t.id)! * ROW + ROW / 2;
    const mid = Math.max(x1 + 8, Math.min(x2 - 8, x1 + 8));
    const d = x2 >= x1 + 12
      ? `M${x1},${y1} H${mid} V${y2} H${x2 - 1}`
      : `M${x1},${y1} H${x1 + 6} V${(y1 + y2) / 2} H${x2 - 8} V${y2} H${x2 - 1}`;
    return [{ key: `${id}>${t.id}`, d }];
  }));
  const todayX = x(today) + px / 2;

  return (
    <section className="tw-gantt" aria-label={label}>
      <header className="tw-gantt__bar">
        <span className="tw-sub">{editable ? str.ganttHint : ""}</span>
        <Segmented size="sm" label={str.ganttTasks} value={z} onChange={(v) => { setOwnZoom(v); onZoomChange?.(v); }}
          items={[{ id: "day", label: str.dayZoom }, { id: "week", label: str.weekZoom }, { id: "month", label: str.monthZoom }]} />
      </header>
      <div className="tw-gantt__body">
        <div className="tw-gantt__names" style={{ ["--row" as string]: `${ROW}px` }}>
          <div className="tw-gantt__corner">{str.ganttTasks}</div>
          {shown.map((t) => (
            <div key={t.id} className="tw-gantt__name">
              <span className="tw-gantt__nm">{t.name}</span>
              <span className="tw-sub">{fmt(t.start)} – {fmt(t.end)}</span>
            </div>
          ))}
        </div>
        <div className="tw-gantt__scroll" ref={scroller}>
          <div className="tw-gantt__inner" style={{ width, ["--row" as string]: `${ROW}px` }}>
            <div className="tw-gantt__head" aria-hidden="true">
              <div className="tw-gantt__months">{months.map((m) => <span key={m.left} style={{ left: m.left, width: m.width }}>{m.width > 70 ? m.label : ""}</span>)}</div>
              <div className="tw-gantt__ticks">{ticks.map((t) => <span key={t.left} style={{ left: t.left }}>{t.label}</span>)}</div>
            </div>
            <div className="tw-gantt__rows" style={{ height: shown.length * ROW }}>
              {shown.map((t, i) => <div key={t.id} className="tw-gantt__row" style={{ top: i * ROW, height: ROW }} />)}
              {z !== "month" && ticks.map((t) => <i key={t.left} className="tw-gantt__gridline" style={{ left: t.left }} />)}
              <i className="tw-gantt__today" style={{ left: todayX }} aria-hidden="true" />
              <svg className="tw-gantt__arrows" width={width} height={shown.length * ROW} aria-hidden="true">
                <defs><marker id="tw-gantt-head" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor" /></marker></defs>
                {arrows.map((a) => <path key={a.key} d={a.d} markerEnd="url(#tw-gantt-head)" />)}
              </svg>
              {shown.map((t, i) => {
                const left = x(t.start), w = Math.max(px, (diffDays(t.start, t.end) + 1) * px);
                const deps = (t.deps ?? []).map((id) => byId.get(id)?.name).filter(Boolean).join(", ");
                return (
                  <div key={t.id} role="button" tabIndex={0} data-task={t.id}
                    className={cx("tw-gbar", `tw-gbar--${t.tone ?? "accent"}`, editable && "is-editable", drag?.id === t.id && "is-drag")}
                    style={{ top: i * ROW + 6, height: ROW - 12, left, width: w }}
                    aria-label={`${str.ganttTask(t.name, fmt(t.start), fmt(t.end), t.progress)}${deps ? `. ${str.dependsOn(deps)}` : ""}`}
                    onKeyDown={(e) => onKey(e, t)} onPointerDown={(e) => down(e, t, "move")} onClick={editable ? undefined : () => onTaskClick?.(t)}>
                    {t.progress !== undefined && <span className="tw-gbar__fill" style={{ width: `${Math.max(0, Math.min(100, t.progress))}%` }} />}
                    {w > 60 && <span className="tw-gbar__text">{t.name}</span>}
                    {editable && <span className="tw-gbar__grip tw-gbar__grip--s" onPointerDown={(e) => down(e, t, "start")} aria-hidden="true" />}
                    {editable && <span className="tw-gbar__grip tw-gbar__grip--e" onPointerDown={(e) => down(e, t, "end")} aria-hidden="true" />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
