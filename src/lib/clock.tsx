import { useEffect, useMemo, useState } from "react";
import { Icon } from "./icons";

/* ---------- Sun position ---------- */
const RAD = Math.PI / 180;
const wrap180 = (l: number) => ((((l + 180) % 360) + 360) % 360) - 180;

/** Where the sun is overhead at a moment: declination (latitude) and longitude, in degrees. Accurate to about 0.1°. */
export function subsolarPoint(date: Date | number = Date.now()) {
  const d = ((typeof date === "number" ? date : date.getTime()) - Date.UTC(2000, 0, 1, 12)) / 864e5;
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const lat = Math.asin(Math.sin(e) * Math.sin(L)) / RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD;
  const gmst = (18.697374558 + 24.06570982441908 * d) * 15;
  return { lat, lon: wrap180(ra - gmst) };
}

/** Sun height above the horizon in degrees at a place and moment. Below 0 is night. */
export function sunAltitude(lat: number, lon: number, date: Date | number = Date.now()) {
  const s = subsolarPoint(date);
  const h = (lon - s.lon) * RAD;
  return Math.asin(Math.sin(lat * RAD) * Math.sin(s.lat * RAD) + Math.cos(lat * RAD) * Math.cos(s.lat * RAD) * Math.cos(h)) / RAD;
}
export const isDaylight = (lat: number, lon: number, date?: Date | number) => sunAltitude(lat, lon, date) > -0.833;

/**
 * The night side of the earth as a polygon in latitude and longitude, from -180° to 180°.
 * Feed it through a map's projection to shade it.
 */
export function nightPolygon(date: Date | number = Date.now(), step = 2): { lat: number; lon: number }[] {
  const s = subsolarPoint(date);
  const decl = Math.abs(s.lat) < 0.05 ? 0.05 * Math.sign(s.lat || 1) : s.lat;
  const pts: { lat: number; lon: number }[] = [];
  for (let lon = -180; lon <= 180; lon += step) {
    const lat = Math.atan(-Math.cos((lon - s.lon) * RAD) / Math.tan(decl * RAD)) / RAD;
    pts.push({ lat, lon });
  }
  // Northern summer: the night is south of the line, so close the shape along the bottom.
  const pole = decl > 0 ? -90 : 90;
  return [...pts, { lat: pole, lon: 180 }, { lat: pole, lon: -180 }];
}

/* ---------- Time zone maths ---------- */
/** Minutes a time zone is ahead of UTC at a moment (handles daylight saving). */
export function zoneOffset(timeZone: string, date: Date | number = Date.now()) {
  const t = typeof date === "number" ? date : date.getTime();
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })
    .formatToParts(t).reduce<Record<string, number>>((a, p) => (p.type !== "literal" ? { ...a, [p.type]: Number(p.value) } : a), {});
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
  return Math.round((asUtc - Math.floor(t / 60000) * 60000) / 60000);
}
const fmtOffset = (min: number) => `UTC${min < 0 ? "−" : "+"}${Math.floor(Math.abs(min) / 60)}${Math.abs(min) % 60 ? `:${String(Math.abs(min) % 60).padStart(2, "0")}` : ""}`;

export type ClockZone = {
  timeZone: string;
  /** Shown name. Falls back to `name` (so City objects work as-is), then the time zone's city. */
  label?: string; name?: string;
  /** With a position, day and night come from the sun; without, 07:00–19:00 counts as day. */
  lat?: number; lon?: number;
};

const zoneLabel = (z: ClockZone) => z.label ?? z.name ?? z.timeZone.split("/").pop()!.replace(/_/g, " ");

/** The current time re-rendered at each minute change (or each second with `seconds`). */
function useNow(fixed?: Date | number, seconds = false) {
  const [now, setNow] = useState(() => (fixed !== undefined ? new Date(fixed) : new Date()));
  useEffect(() => {
    if (fixed !== undefined) { setNow(new Date(fixed)); return; }
    let t: number;
    const tick = () => {
      const n = new Date();
      setNow(n);
      t = window.setTimeout(tick, seconds ? 1000 - n.getMilliseconds() : 60000 - (n.getSeconds() * 1000 + n.getMilliseconds()));
    };
    tick();
    return () => window.clearTimeout(t);
  }, [fixed, seconds]);
  return now;
}

/**
 * Local time in several places, with the UTC offset, the day compared to yours, day or night, and working hours.
 * `timeline` adds a 24-hour strip per place, lined up to the first place's hours, for finding a meeting time.
 */
export function WorldClock({ zones, now: fixedNow, reference, hour12, locale, workHours = [9, 17], timeline = false, seconds = false, title = "World clock" }: {
  zones: ClockZone[];
  /** Freeze the clock at a moment (for reports and tests). Live when left out. */
  now?: Date | number;
  /** Time zone that "Today" and "Tomorrow" are relative to, and the timeline lines up with. Defaults to the first zone. */
  reference?: string;
  hour12?: boolean; locale?: string;
  /** Local working hours [start, end), on weekdays. Pass null to hide. */
  workHours?: [number, number] | null;
  timeline?: boolean;
  seconds?: boolean;
  title?: string;
}) {
  const now = useNow(fixedNow, seconds);
  const ref = reference ?? zones[0]?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const refOffset = zoneOffset(ref, now);
  const dayKey = (tz: string) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const timeFmt = useMemo(() => (tz: string) => new Intl.DateTimeFormat(locale, { timeZone: tz, hour: "2-digit", minute: "2-digit", second: seconds ? "2-digit" : undefined, hour12 }).format(now), [locale, hour12, seconds, now]);
  const rel = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const refDay = dayKey(ref);
  // Hour (0–23, fractional) in the reference zone now, for the timeline's "now" mark.
  const refHour = ((now.getUTCHours() * 60 + now.getUTCMinutes() + refOffset) / 60 + 24) % 24;

  return (
    <div className={`tw-clock${timeline ? " tw-clock--timeline" : ""}`} role="group" aria-label={title}>
      {zones.map((z) => {
        const off = zoneOffset(z.timeZone, now);
        const d = dayKey(z.timeZone);
        const diffDays = Math.round((Date.parse(d) - Date.parse(refDay)) / 864e5);
        const parts = new Intl.DateTimeFormat("en-US", { timeZone: z.timeZone, hourCycle: "h23", hour: "numeric", weekday: "short" }).formatToParts(now);
        const hour = Number(parts.find((p) => p.type === "hour")?.value);
        const weekday = parts.find((p) => p.type === "weekday")?.value ?? "";
        const day = z.lat !== undefined && z.lon !== undefined ? isDaylight(z.lat, z.lon, now) : hour >= 7 && hour < 19;
        const working = !!workHours && !["Sat", "Sun"].includes(weekday) && hour >= workHours[0] && hour < workHours[1];
        const delta = off - refOffset;
        const label = zoneLabel(z);
        const dayText = diffDays === 0 ? null : rel.format(diffDays, "day");
        return (
          <div key={`${z.timeZone}-${label}`} className="tw-clock__row">
            <span className={`tw-clock__sky${day ? " is-day" : " is-night"}`} title={day ? "Daytime" : "Night-time"}>
              <Icon name={day ? "sun" : "moon"} size={14} /><span className="tw-sr">{day ? "Daytime" : "Night-time"}</span>
            </span>
            <span className="tw-clock__place">
              <span className="tw-clock__name">{label}</span>
              <span className="tw-sub">{fmtOffset(off)}{z.timeZone !== ref && ` · ${delta === 0 ? "same time" : `${delta > 0 ? "+" : "−"}${Math.abs(delta) / 60}h`}`}{dayText && ` · ${dayText}`}</span>
            </span>
            {working && <span className="tw-clock__work">Working hours</span>}
            <time className="tw-clock__time tw-num" dateTime={now.toISOString()}>{timeFmt(z.timeZone)}</time>
            {timeline && (
              <span className="tw-clock__strip" aria-hidden="true">
                {Array.from({ length: 24 }, (_, h) => {
                  const local = ((h + delta / 60) % 24 + 24) % 24;
                  const cls = workHours && local >= workHours[0] && local < workHours[1] ? "is-work" : local >= 7 && local < 22 ? "is-day" : "is-night";
                  return <i key={h} className={cls} title={`${String(h).padStart(2, "0")}:00 here → ${String(Math.floor(local)).padStart(2, "0")}:${local % 1 ? "30" : "00"} in ${label}`} />;
                })}
                <b className="tw-clock__now" style={{ left: `${(refHour / 24) * 100}%` }} />
              </span>
            )}
          </div>
        );
      })}
      {timeline && (
        <div className="tw-clock__axis tw-sub" aria-hidden="true">
          <span>00</span><span>06</span><span>12</span><span>18</span><span>24</span>
          <span className="tw-clock__axis-note">Hours in {zoneLabel(zones.find((z) => z.timeZone === ref) ?? { timeZone: ref })}</span>
        </div>
      )}
    </div>
  );
}
