import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { formatRelative } from "./format";
import { usePolling } from "./hooks";

const reducedMotion = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Numbers that glide to their new values instead of jumping (ease-out, `ms` long).
 * The first render shows the values as they are. A change of length, or reduced motion, snaps straight to the new values.
 */
export function useTweened(values: number[], ms = 450): number[] {
  const [shown, setShown] = useState(values);
  const current = useRef(values);
  const key = values.join(",");
  useEffect(() => {
    const from = current.current;
    if (ms <= 0 || from.length !== values.length || reducedMotion() || typeof requestAnimationFrame === "undefined") {
      current.current = values; setShown(values); return;
    }
    if (from.every((v, i) => v === values[i])) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 3;
      const next = values.map((v, i) => from[i] + (v - from[i]) * e);
      current.current = next; setShown(next);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ms]);
  // Until the effect runs after a length change, show the new values rather than a mismatched array.
  return shown.length === values.length ? shown : values;
}

/**
 * A number that counts to its new value when it changes, for KPIs and stat tiles.
 * Screen readers get the final value once, not every step.
 */
export function AnimatedNumber({ value, format = (v: number) => Math.round(v).toLocaleString(), duration = 600, className }: {
  value: number; format?: (v: number) => string; duration?: number; className?: string;
}) {
  const [v] = useTweened([value], duration);
  return (
    <span className={className ? `tw-num ${className}` : "tw-num"}>
      <span aria-hidden="true">{format(v)}</span><span className="tw-sr">{format(value)}</span>
    </span>
  );
}

/** The current time, updated every `ms`. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), ms); return () => window.clearInterval(t); }, [ms]);
  return now;
}

export type LiveData<T> = {
  data: T | undefined; error: Error | null;
  /** When the last successful load finished. */
  updatedAt: number | null;
  /** True once `staleAfter` has passed since the last success: the data may be out of date. */
  stale: boolean;
  /** First load, nothing to show yet. */
  loading: boolean;
  /** A reload is in progress while older data is shown. */
  refreshing: boolean;
  refresh: () => Promise<void>;
};

/**
 * Loads data now and every `interval`, pausing in background tabs. Keeps showing the last good data
 * when a reload fails, and marks it stale after `staleAfter`. Older requests are cancelled by a newer one.
 */
export function useLiveData<T>(load: (signal: AbortSignal) => Promise<T>, { interval = 30000, staleAfter, enabled = true }: {
  interval?: number; staleAfter?: number; enabled?: boolean;
} = {}): LiveData<T> {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<Error | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const fn = useRef(load); fn.current = load;
  const ctl = useRef<AbortController | null>(null);
  const run = useCallback(async () => {
    ctl.current?.abort();
    const c = new AbortController(); ctl.current = c;
    setBusy(true);
    try {
      const d = await fn.current(c.signal);
      if (c.signal.aborted) return;
      setData(d); setError(null); setUpdatedAt(Date.now());
    } catch (e) {
      if (!c.signal.aborted) setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      if (ctl.current === c) setBusy(false);
    }
  }, []);
  useEffect(() => () => ctl.current?.abort(), []);
  usePolling(run, enabled ? interval : null);
  const limit = staleAfter ?? interval * 2.5;
  const now = useNow(Math.min(5000, limit / 2));
  return { data, error, updatedAt, stale: updatedAt !== null && now - updatedAt > limit, loading: busy && updatedAt === null, refreshing: busy && updatedAt !== null, refresh: run };
}

/* "just now", "12 s ago", "3 min ago". */
function ago(t: number, now: number, locale?: string) {
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 5) return "just now";
  if (s < 60) return new Intl.RelativeTimeFormat(locale, { style: "short" }).format(-s, "second");
  return formatRelative(t, { locale, now, style: "short" });
}

/**
 * How fresh the data is: "Updated 12 s ago", ticking. After `staleAfter` it says so in the warning colour.
 * With onRefresh it adds a refresh button that spins while `refreshing`.
 */
export function Freshness({ updatedAt, staleAfter = 120000, refreshing = false, onRefresh, error, locale, compact = false }: {
  updatedAt: Date | number | null; staleAfter?: number; refreshing?: boolean; onRefresh?: () => void;
  /** The last load failed: shown next to the time, since the data is older than it looks. */
  error?: Error | string | null;
  locale?: string;
  /** Just the time, for tight spaces such as widget headers. */
  compact?: boolean;
}) {
  const t = updatedAt === null ? null : +updatedAt;
  const age = t === null ? 0 : Date.now() - t;
  const now = useNow(age < 60000 ? 1000 : 15000);
  const stale = t !== null && now - t > staleAfter;
  const failed = !!error;
  const text = t === null ? (refreshing ? "Loading…" : "Not loaded yet") : `${compact ? "" : stale ? "Stale · updated " : "Updated "}${ago(t, now, locale)}`;
  return (
    <span className={`tw-fresh${stale ? " is-stale" : ""}${failed ? " is-failed" : ""}${compact ? " tw-fresh--compact" : ""}`}>
      {(stale || failed) && <Icon name="warning" size={12} />}
      <time dateTime={t === null ? undefined : new Date(t).toISOString()} title={t === null ? undefined : new Date(t).toLocaleString(locale)}>{text}</time>
      {failed && <span className="tw-fresh__err">· {typeof error === "string" ? error : "last refresh failed"}</span>}
      {onRefresh && (
        <button type="button" className="tw-fresh__btn" onClick={onRefresh} disabled={refreshing} aria-label={refreshing ? "Refreshing" : "Refresh now"}>
          <Icon name="refresh" size={12} loop={refreshing} animate={!refreshing} />
        </button>
      )}
      {/* Announce only the change to stale or failed, not every tick. */}
      <span className="tw-sr" aria-live="polite">{stale ? "Data is out of date" : failed ? "Refresh failed" : ""}</span>
    </span>
  );
}
