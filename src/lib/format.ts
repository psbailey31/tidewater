/* Formatting helpers. All use the browser's Intl data, so they follow the user's language,
   or the locale you pass ("en-IE", "de-DE"). */

const nf = (locale: string | undefined, o: Intl.NumberFormatOptions) => new Intl.NumberFormat(locale, o);

/** 1234.5 → "1,234.5" (or "1.234,5" in German). */
export const formatNumber = (n: number, { locale, decimals }: { locale?: string; decimals?: number } = {}) =>
  nf(locale, { maximumFractionDigits: decimals ?? 2, minimumFractionDigits: decimals }).format(n);

/** 1234 → "1.2K", 2_500_000 → "2.5M". */
export const formatCompact = (n: number, { locale, decimals = 1 }: { locale?: string; decimals?: number } = {}) =>
  nf(locale, { notation: "compact", maximumFractionDigits: decimals }).format(n);

/** 7420 → "€7,420.00". `currency` is an ISO 4217 code. */
export const formatCurrency = (n: number, currency = "EUR", { locale, decimals, compact }: { locale?: string; decimals?: number; compact?: boolean } = {}) =>
  nf(locale, { style: "currency", currency, notation: compact ? "compact" : "standard", maximumFractionDigits: decimals, minimumFractionDigits: decimals }).format(n);

/** 0.994 → "99.4%". Pass `fromPercent` when the value is already 0–100. */
export const formatPercent = (n: number, { locale, decimals = 1, fromPercent }: { locale?: string; decimals?: number; fromPercent?: boolean } = {}) =>
  nf(locale, { style: "percent", maximumFractionDigits: decimals }).format(fromPercent ? n / 100 : n);

/** Signed change: 0.204 → "+20.4%", -3 → "−3". */
export function formatDelta(n: number, { locale, percent = false, decimals = 1 }: { locale?: string; percent?: boolean; decimals?: number } = {}) {
  return nf(locale, { style: percent ? "percent" : "decimal", maximumFractionDigits: decimals, signDisplay: "exceptZero" }).format(n).replace("-", "−");
}

/** 1536 → "1.5 KB". Binary units (1 KB = 1024 bytes). */
export function formatBytes(bytes: number, { locale, decimals = 1 }: { locale?: string; decimals?: number } = {}) {
  const units = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte", "petabyte"];
  let i = 0, v = Math.abs(bytes);
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  return nf(locale, { style: "unit", unit: units[i], unitDisplay: "short", maximumFractionDigits: i === 0 ? 0 : decimals }).format(Math.sign(bytes) * v);
}

/** Milliseconds → "2h 14m", "4.1 s", "850 ms". `style: "clock"` gives "1:02:05". */
export function formatDuration(ms: number, { style = "short" }: { style?: "short" | "clock" } = {}) {
  const s = Math.abs(ms) / 1000, sign = ms < 0 ? "−" : "";
  if (style === "clock") {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
    return sign + (h ? `${h}:${String(m).padStart(2, "0")}` : `${m}`) + `:${String(sec).padStart(2, "0")}`;
  }
  if (s < 1) return `${sign}${Math.round(Math.abs(ms))} ms`;
  if (s < 60) return `${sign}${s < 10 ? s.toFixed(1) : Math.round(s)} s`;
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  const parts = d ? [`${d}d`, h && `${h}h`] : h ? [`${h}h`, m && `${m}m`] : [`${m}m`, sec && `${sec}s`];
  return sign + parts.filter(Boolean).join(" ");
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [["year", 31536e6], ["month", 2592e6], ["week", 6048e5], ["day", 864e5], ["hour", 36e5], ["minute", 6e4], ["second", 1e3]];

/** "3 minutes ago", "in 2 days", "yesterday". Pass `now` to format against another moment. */
export function formatRelative(date: Date | number, { locale, now = Date.now(), style = "long" }: { locale?: string; now?: Date | number; style?: "long" | "short" | "narrow" } = {}) {
  const diff = +date - +now;
  if (Math.abs(diff) < 45e3) return new Intl.RelativeTimeFormat(locale, { numeric: "auto", style }).format(0, "second");
  const [unit, ms] = UNITS.find(([, v]) => Math.abs(diff) >= v) ?? ["second", 1e3];
  return new Intl.RelativeTimeFormat(locale, { numeric: "auto", style }).format(Math.round(diff / ms), unit);
}

/** A date in a few common shapes: "4 Dec 2026", "Friday 4 December 2026", "09:40", "4 Dec, 09:40". */
export function formatDate(date: Date | number, style: "short" | "long" | "time" | "datetime" = "short", { locale, timeZone }: { locale?: string; timeZone?: string } = {}) {
  const o: Record<string, Intl.DateTimeFormatOptions> = {
    short: { day: "numeric", month: "short", year: "numeric" },
    long: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
    time: { hour: "2-digit", minute: "2-digit" },
    datetime: { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" },
  };
  return new Intl.DateTimeFormat(locale, { ...o[style], timeZone }).format(date);
}

/** "1–7 Dec 2026", "28 Nov – 4 Dec 2026". Shares the parts both dates have in common. */
export function formatDateRange(start: Date | number, end: Date | number, { locale }: { locale?: string } = {}) {
  const f = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }) as Intl.DateTimeFormat & { formatRange?: (a: Date | number, b: Date | number) => string };
  return f.formatRange ? f.formatRange(start, end) : `${f.format(start)} – ${f.format(end)}`;
}

/** ["Dana", "Priya", "Tomás"] → "Dana, Priya and Tomás". */
export function formatList(items: string[], { locale, type = "conjunction" }: { locale?: string; type?: "conjunction" | "disjunction" } = {}) {
  // Intl.ListFormat is ES2021; read it without raising the kit's ES2020 target.
  const LF = (Intl as unknown as { ListFormat?: new (l?: string, o?: object) => { format: (x: string[]) => string } }).ListFormat;
  if (LF) return new LF(locale, { style: "long", type }).format(items);
  const word = type === "conjunction" ? "and" : "or";
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${word} ${items[items.length - 1]}`;
}
