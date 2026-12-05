import type { ImgHTMLAttributes } from "react";
import { COUNTRY_CODES } from "./geo.gen";
import type { Option } from "./combobox";

/* Ready-made option lists for Select, Combobox and MultiSelect.
   Names come from the browser's Intl data, so they follow the user's language with no extra download.
   Pass a locale ("ga-IE", "de-DE") to force one. */

export { COUNTRY_CODES };

/** Intl.supportedValuesOf is newer than the ES2020 lib this kit targets; read it without raising the target. */
const supported = (key: "timeZone" | "currency"): string[] | null => {
  const f = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf;
  return typeof f === "function" ? f(key) : null;
};

const names = (type: "region" | "currency" | "language", locale?: string) => {
  try { return new Intl.DisplayNames(locale ? [locale] : undefined, { type, fallback: "code" }); } catch { return null; }
};
const sortByLabel = <T extends { label: string }>(xs: T[], locale?: string) => {
  const coll = new Intl.Collator(locale, { sensitivity: "base" });
  return xs.sort((a, b) => coll.compare(a.label, b.label));
};

/* ---------- Countries and flags ---------- */
/** Flag emoji for an ISO 3166-1 alpha-2 code, such as "IE" → 🇮🇪. Windows shows the two letters instead of a flag. */
export function flagEmoji(code: string) {
  return /^[A-Za-z]{2}$/.test(code) ? String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "";
}

/** A country's name in the given (or the user's) language. */
export function countryName(code: string, locale?: string) {
  return names("region", locale)?.of(code.toUpperCase()) ?? code.toUpperCase();
}

/** Every country, sorted by its local name. `flags` puts the flag emoji in each option's icon. */
export function countryOptions({ locale, flags = true, codes = COUNTRY_CODES }: { locale?: string; flags?: boolean; codes?: readonly string[] } = {}): Option[] {
  const dn = names("region", locale);
  return sortByLabel(codes.map((c) => ({ value: c, label: dn?.of(c) ?? c, icon: flags ? <span aria-hidden="true">{flagEmoji(c)}</span> : undefined })), locale);
}

/**
 * A flag. By default the emoji. Pass `src` as a URL template with {code} or {CODE} to use images instead,
 * for example "https://flagcdn.com/{code}.svg" or files you host from the MIT-licensed flag-icons package.
 */
export function Flag({ code, src, size = 16, locale, ...p }: { code: string; src?: string; size?: number; locale?: string } & Omit<ImgHTMLAttributes<HTMLImageElement>, "src">) {
  const label = countryName(code, locale);
  if (src) {
    const url = src.replace("{code}", code.toLowerCase()).replace("{CODE}", code.toUpperCase());
    return <img {...p} src={url} alt={label} width={Math.round(size * 1.33)} height={size} className={`tw-flag${p.className ? ` ${p.className}` : ""}`} />;
  }
  return <span role="img" aria-label={label} className="tw-flag" style={{ fontSize: size }}>{flagEmoji(code)}</span>;
}

/* ---------- States, provinces and counties ---------- */
type Region = { code: string; name: string };
const r = (s: string): Region[] => s.split("|").map((x) => { const [code, name] = x.split(":"); return { code, name }; });

/** First-level divisions for common countries, keyed by country code. Codes follow ISO 3166-2 where one exists. */
export const REGIONS: Record<string, Region[]> = {
  US: r("AL:Alabama|AK:Alaska|AZ:Arizona|AR:Arkansas|CA:California|CO:Colorado|CT:Connecticut|DE:Delaware|DC:District of Columbia|FL:Florida|GA:Georgia|HI:Hawaii|ID:Idaho|IL:Illinois|IN:Indiana|IA:Iowa|KS:Kansas|KY:Kentucky|LA:Louisiana|ME:Maine|MD:Maryland|MA:Massachusetts|MI:Michigan|MN:Minnesota|MS:Mississippi|MO:Missouri|MT:Montana|NE:Nebraska|NV:Nevada|NH:New Hampshire|NJ:New Jersey|NM:New Mexico|NY:New York|NC:North Carolina|ND:North Dakota|OH:Ohio|OK:Oklahoma|OR:Oregon|PA:Pennsylvania|RI:Rhode Island|SC:South Carolina|SD:South Dakota|TN:Tennessee|TX:Texas|UT:Utah|VT:Vermont|VA:Virginia|WA:Washington|WV:West Virginia|WI:Wisconsin|WY:Wyoming"),
  CA: r("AB:Alberta|BC:British Columbia|MB:Manitoba|NB:New Brunswick|NL:Newfoundland and Labrador|NS:Nova Scotia|NT:Northwest Territories|NU:Nunavut|ON:Ontario|PE:Prince Edward Island|QC:Quebec|SK:Saskatchewan|YT:Yukon"),
  AU: r("ACT:Australian Capital Territory|NSW:New South Wales|NT:Northern Territory|QLD:Queensland|SA:South Australia|TAS:Tasmania|VIC:Victoria|WA:Western Australia"),
  IE: r("CW:Carlow|CN:Cavan|CE:Clare|CO:Cork|DL:Donegal|D:Dublin|G:Galway|KY:Kerry|KE:Kildare|KK:Kilkenny|LS:Laois|LM:Leitrim|LK:Limerick|LD:Longford|LH:Louth|MO:Mayo|MH:Meath|MN:Monaghan|OY:Offaly|RN:Roscommon|SO:Sligo|TA:Tipperary|WD:Waterford|WH:Westmeath|WX:Wexford|WW:Wicklow"),
  GB: r("ENG:England|NIR:Northern Ireland|SCT:Scotland|WLS:Wales"),
  DE: r("BW:Baden-Württemberg|BY:Bavaria|BE:Berlin|BB:Brandenburg|HB:Bremen|HH:Hamburg|HE:Hesse|NI:Lower Saxony|MV:Mecklenburg-Vorpommern|NW:North Rhine-Westphalia|RP:Rhineland-Palatinate|SL:Saarland|SN:Saxony|ST:Saxony-Anhalt|SH:Schleswig-Holstein|TH:Thuringia"),
  NZ: r("AUK:Auckland|BOP:Bay of Plenty|CAN:Canterbury|GIS:Gisborne|HKB:Hawke's Bay|MBH:Marlborough|MWT:Manawatū-Whanganui|NSN:Nelson|NTL:Northland|OTA:Otago|STL:Southland|TKI:Taranaki|TAS:Tasman|WKO:Waikato|WGN:Wellington|WTC:West Coast|CIT:Chatham Islands"),
  IN: r("AP:Andhra Pradesh|AR:Arunachal Pradesh|AS:Assam|BR:Bihar|CT:Chhattisgarh|GA:Goa|GJ:Gujarat|HR:Haryana|HP:Himachal Pradesh|JH:Jharkhand|KA:Karnataka|KL:Kerala|MP:Madhya Pradesh|MH:Maharashtra|MN:Manipur|ML:Meghalaya|MZ:Mizoram|NL:Nagaland|OR:Odisha|PB:Punjab|RJ:Rajasthan|SK:Sikkim|TN:Tamil Nadu|TG:Telangana|TR:Tripura|UP:Uttar Pradesh|UT:Uttarakhand|WB:West Bengal|AN:Andaman and Nicobar Islands|CH:Chandigarh|DH:Dadra and Nagar Haveli and Daman and Diu|DL:Delhi|JK:Jammu and Kashmir|LA:Ladakh|LD:Lakshadweep|PY:Puducherry"),
};

/** Options for a country's states, provinces or counties. Returns [] when the country is not in REGIONS. */
export function regionOptions(country: string): Option[] {
  return (REGIONS[country.toUpperCase()] ?? []).map((x) => ({ value: x.code, label: x.name }));
}

/* ---------- Time zones ---------- */
const FALLBACK_ZONES = ["UTC", "Europe/Dublin", "Europe/London", "Europe/Paris", "Europe/Berlin", "Europe/Madrid", "Europe/Rome", "Europe/Warsaw", "Europe/Athens", "Europe/Istanbul",
  "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "America/Toronto", "America/Mexico_City", "America/Sao_Paulo", "Africa/Lagos", "Africa/Johannesburg",
  "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "Asia/Shanghai", "Asia/Tokyo", "Australia/Sydney", "Pacific/Auckland"];

/* Browsers still report some zones by their old IANA names. Both forms work in Intl; show the current one. */
const RENAMED: Record<string, string> = {
  "Asia/Calcutta": "Asia/Kolkata", "Asia/Saigon": "Asia/Ho_Chi_Minh", "Asia/Katmandu": "Asia/Kathmandu", "Asia/Rangoon": "Asia/Yangon",
  "Europe/Kiev": "Europe/Kyiv", "America/Godthab": "America/Nuuk", "Atlantic/Faeroe": "Atlantic/Faroe", "Pacific/Truk": "Pacific/Chuuk",
  "Pacific/Ponape": "Pacific/Pohnpei", "Pacific/Enderbury": "Pacific/Kanton", "Asia/Ulan_Bator": "Asia/Ulaanbaatar",
  "America/Buenos_Aires": "America/Argentina/Buenos_Aires", "America/Indianapolis": "America/Indiana/Indianapolis",
  "America/Louisville": "America/Kentucky/Louisville", "Africa/Asmera": "Africa/Asmara", "Asia/Dacca": "Asia/Dhaka", "Asia/Thimbu": "Asia/Thimphu",
};
/** The current IANA name for a zone, such as "Asia/Calcutta" → "Asia/Kolkata". */
export const canonicalTimeZone = (zone: string) => RENAMED[zone] ?? zone;

/** Offset of a time zone from UTC in minutes, right now. */
export function timeZoneOffset(zone: string, at = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at);
  const v = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour, +v.minute);
  return Math.round((asUtc - Math.floor(at.getTime() / 60000) * 60000) / 60000);
}
const fmtOffset = (m: number) => `UTC${m < 0 ? "−" : "+"}${String(Math.floor(Math.abs(m) / 60)).padStart(2, "0")}:${String(Math.abs(m) % 60).padStart(2, "0")}`;

/**
 * Every IANA time zone the browser knows, labelled "Europe/Dublin" with "UTC+00:00 · 14:05" as the description.
 * `sort: "offset"` orders west to east, which is easier to scan than alphabetical.
 */
export function timeZoneOptions({ sort = "name", locale }: { sort?: "name" | "offset"; locale?: string } = {}): Option[] {
  const zones = [...new Set((supported("timeZone") ?? FALLBACK_ZONES).map(canonicalTimeZone))];
  const now = new Date();
  const time = (z: string) => new Intl.DateTimeFormat(locale, { timeZone: z, hour: "2-digit", minute: "2-digit" }).format(now);
  const list = zones.map((z) => ({ z, off: timeZoneOffset(z, now) }));
  list.sort((a, b) => (sort === "offset" ? a.off - b.off : 0) || a.z.localeCompare(b.z));
  return list.map(({ z, off }) => ({ value: z, label: z.replace(/_/g, " "), description: `${fmtOffset(off)} · ${time(z)}` }));
}

/** The user's own time zone, such as "Europe/Dublin". */
export const localTimeZone = () => canonicalTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);

/* ---------- Currencies and languages ---------- */
const COMMON_CURRENCIES = ["EUR", "USD", "GBP", "CHF", "SEK", "NOK", "DKK", "PLN", "CZK", "HUF", "CAD", "AUD", "NZD", "JPY", "CNY", "HKD", "SGD", "INR", "BRL", "MXN", "ZAR", "AED", "SAR", "KRW", "TRY", "ILS"];

/** Currencies labelled "Euro" with "EUR · €" as the description. `all` lists every ISO 4217 code the browser knows. */
export function currencyOptions({ locale, all = false }: { locale?: string; all?: boolean } = {}): Option[] {
  const codes: string[] = (all && supported("currency")) || COMMON_CURRENCIES;
  const dn = names("currency", locale);
  const symbol = (c: string) => {
    try { return new Intl.NumberFormat(locale, { style: "currency", currency: c, currencyDisplay: "narrowSymbol" }).formatToParts(0).find((p) => p.type === "currency")?.value ?? c; }
    catch { return c; }
  };
  return sortByLabel(codes.map((c) => ({ value: c, label: dn?.of(c) ?? c, description: `${c} · ${symbol(c)}` })), locale);
}

const COMMON_LANGUAGES = ["en", "ga", "fr", "de", "es", "it", "pt", "nl", "sv", "da", "nb", "fi", "pl", "cs", "hu", "ro", "el", "tr", "ru", "uk", "ar", "he", "hi", "bn", "zh", "ja", "ko", "vi", "th", "id", "ms", "sw", "cy", "gd"];

/** Languages by BCP 47 code. `native` adds each language's name in itself, such as "Irish" with "Gaeilge". */
export function languageOptions({ locale, codes = COMMON_LANGUAGES, native = true }: { locale?: string; codes?: string[]; native?: boolean } = {}): Option[] {
  const dn = names("language", locale);
  return sortByLabel(codes.map((c) => ({ value: c, label: dn?.of(c) ?? c, description: native ? names("language", c)?.of(c) ?? undefined : undefined })), locale);
}

/* ---------- Months and weekdays ---------- */
/** Month names in order: January…December. */
export function monthNames(locale?: string, style: "long" | "short" = "long") {
  const f = new Intl.DateTimeFormat(locale, { month: style, timeZone: "UTC" });
  return Array.from({ length: 12 }, (_, m) => f.format(new Date(Date.UTC(2026, m, 1))));
}
/** Weekday names starting from Monday (1, default) or Sunday (0). */
export function weekdayNames(locale?: string, style: "long" | "short" | "narrow" = "long", weekStartsOn: 0 | 1 = 1) {
  const f = new Intl.DateTimeFormat(locale, { weekday: style, timeZone: "UTC" });
  return Array.from({ length: 7 }, (_, i) => f.format(new Date(Date.UTC(2026, 0, 4 + weekStartsOn + i)))); // 4 Jan 2026 is a Sunday
}
export const monthOptions = (locale?: string): Option[] => monthNames(locale).map((label, i) => ({ value: String(i + 1), label }));
export const weekdayOptions = (locale?: string, weekStartsOn: 0 | 1 = 1): Option[] =>
  weekdayNames(locale, "long", weekStartsOn).map((label, i) => ({ value: String((i + weekStartsOn) % 7), label }));
