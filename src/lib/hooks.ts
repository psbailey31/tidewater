import { useCallback, useEffect, useRef, useState } from "react";

/** True while the media query matches, e.g. useMediaQuery("(max-width: 760px)"). */
export function useMediaQuery(query: string) {
  const get = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches;
  const [match, setMatch] = useState(get);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia(query);
    const h = () => setMatch(mq.matches);
    h();
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, [query]);
  return match;
}

/** State saved in localStorage under `key`, shared with other tabs. Falls back to memory when storage is blocked. */
export function useLocalStorage<T>(key: string, initial: T) {
  const read = (): T => {
    try { const v = window.localStorage.getItem(key); return v === null ? initial : (JSON.parse(v) as T); } catch { return initial; }
  };
  const [value, setValue] = useState<T>(read);
  const set = useCallback((v: T | ((p: T) => T)) => {
    setValue((prev) => {
      const next = typeof v === "function" ? (v as (p: T) => T)(prev) : v;
      try { window.localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage blocked: keep in memory */ }
      return next;
    });
  }, [key]);
  useEffect(() => {
    const h = (e: StorageEvent) => { if (e.key === key) setValue(read()); };
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return [value, set] as const;
}

/** copy(text) puts text on the clipboard; `copied` is true for `resetMs` afterwards. */
export function useClipboard(resetMs = 1500) {
  const [copied, setCopied] = useState(false);
  const t = useRef<number>();
  const copy = useCallback(async (text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(true); window.clearTimeout(t.current); t.current = window.setTimeout(() => setCopied(false), resetMs); return true; }
    catch { return false; }
  }, [resetMs]);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return { copy, copied };
}

/**
 * Calls `fn` every `ms` while the tab is visible, and once straight away. Pauses in background tabs
 * and resumes on return. Pass null to stop. Returns `refresh` to run it now.
 */
export function usePolling(fn: () => void | Promise<void>, ms: number | null) {
  const cb = useRef(fn);
  cb.current = fn;
  const [lastRun, setLastRun] = useState<Date | null>(null);
  const run = useCallback(async () => { await cb.current(); setLastRun(new Date()); }, []);
  useEffect(() => {
    if (ms === null) return;
    let id: number | undefined;
    const start = () => { stop(); id = window.setInterval(() => { if (document.visibilityState === "visible") run(); }, ms); };
    const stop = () => window.clearInterval(id);
    const onVis = () => { if (document.visibilityState === "visible") { run(); start(); } else stop(); };
    run(); start();
    document.addEventListener("visibilitychange", onVis);
    return () => { stop(); document.removeEventListener("visibilitychange", onVis); };
  }, [ms, run]);
  return { refresh: run, lastRun };
}

/** A value that only updates after it has stopped changing for `ms`, e.g. for search boxes. */
export function useDebounced<T>(value: T, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = window.setTimeout(() => setV(value), ms); return () => window.clearTimeout(t); }, [value, ms]);
  return v;
}
