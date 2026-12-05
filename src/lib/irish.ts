/* Validators and formatters for Irish and EU identifiers. Pure functions, no React. */

const strip = (s: string) => s.replace(/[\s\-.]/g, "").toUpperCase();

/* ---------- Eircode ---------- */

const EIRCODE_KEY = /^(?:[ACDEFHKNPRTVWXY]\d{2}|D6W)$/;
const EIRCODE_UNIQUE = /^[0-9ACDEFHKNPRTVWXY]{4}$/;

/** Removes spaces and upper-cases an Eircode: "d02 x285" becomes "D02X285". */
export const normalizeEircode = (s: string) => strip(s);

/**
 * True when the text has the shape of an Eircode: a routing key (a letter and two digits, or D6W)
 * and a four-character unique identifier. Eircode letters are limited to A C D E F H K N P R T V W X Y.
 * This checks the format only. It cannot tell whether the address exists.
 */
export function isEircode(s: string): boolean {
  const v = strip(s);
  return v.length === 7 && EIRCODE_KEY.test(v.slice(0, 3)) && EIRCODE_UNIQUE.test(v.slice(3));
}

/** Formats as it is written on an address: "D02 X285". Partial input is kept, with the space after the routing key. */
export function formatEircode(s: string): string {
  const v = strip(s).slice(0, 7);
  return v.length > 3 ? `${v.slice(0, 3)} ${v.slice(3)}` : v;
}

/* ---------- IBAN and BIC ---------- */

/** Length of an IBAN for each country that uses one in Europe. */
export const IBAN_LENGTHS: Record<string, number> = {
  AD: 24, AT: 20, BE: 16, BG: 22, CH: 21, CY: 28, CZ: 24, DE: 22, DK: 18, EE: 20, ES: 24, FI: 18, FO: 18, FR: 27,
  GB: 22, GI: 23, GL: 18, GR: 27, HR: 21, HU: 28, IE: 22, IS: 26, IT: 27, LI: 21, LT: 20, LU: 20, LV: 21, MC: 27,
  MT: 31, NL: 18, NO: 15, PL: 28, PT: 25, RO: 24, SE: 24, SI: 19, SK: 24, SM: 27, VA: 22,
};

/** Removes spaces and upper-cases an IBAN. */
export const normalizeIban = (s: string) => strip(s);

/** Remainder of the IBAN digits divided by 97, worked through in pieces so the number never gets too big. */
function mod97(iban: string): number {
  const moved = iban.slice(4) + iban.slice(0, 4);
  let rem = 0;
  for (const ch of moved) {
    const n = ch >= "A" ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of n) rem = (rem * 10 + Number(d)) % 97;
  }
  return rem;
}

/** True when the IBAN has the right length for its country and passes the mod-97 check. Catches nearly every typing mistake. */
export function isIban(s: string): boolean {
  const v = strip(s);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(v)) return false;
  const len = IBAN_LENGTHS[v.slice(0, 2)];
  return len !== undefined && v.length === len && mod97(v) === 1;
}

/** Groups an IBAN in fours: "IE29 AIBK 9311 5212 3456 78". */
export function formatIban(s: string): string {
  return strip(s).slice(0, 34).replace(/(.{4})(?=.)/g, "$1 ");
}

/** True for a BIC (SWIFT code): 4 letters of bank, 2 of country, 2 of place, and an optional 3 of branch. */
export function isBic(s: string): boolean {
  const v = strip(s);
  return /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}(?:[A-Z0-9]{3})?$/.test(v);
}

/** Upper-cases a BIC and cuts it to 11 characters. */
export const formatBic = (s: string) => strip(s).slice(0, 11);

/* ---------- VAT ---------- */

const IE_LETTERS = "WABCDEFGHIJKLMNOPQRSTUV";

/** Checks the Irish VAT number rule: seven digits, a check letter, and an optional second letter. Old-style numbers (a digit, a letter or + *, five digits, a letter) are also accepted. */
function irishVat(v: string): boolean {
  let body = v;
  // Old format: 1 digit, a letter or + or *, 5 digits, 1 letter. It is turned into the new form before checking.
  if (/^\d[A-Z+*]\d{5}[A-W]$/.test(body)) body = `0${body.slice(2, 7)}${body[0]}${body[7]}`;
  const m = /^(\d{7})([A-W])([A-IW])?$/.exec(body);
  if (!m) return false;
  const second = m[3] ? (m[3] === "W" ? 0 : m[3].charCodeAt(0) - 64) : 0;
  let sum = second * 9;
  for (let i = 0; i < 7; i++) sum += Number(m[1][i]) * (8 - i);
  return IE_LETTERS[sum % 23] === m[2];
}

/** Number formats by country code. Only the Irish number has its check letter verified; the rest are checked for shape. */
const VAT_FORMATS: Record<string, RegExp> = {
  AT: /^U\d{8}$/, BE: /^[01]\d{9}$/, BG: /^\d{9,10}$/, CY: /^\d{8}[A-Z]$/, CZ: /^\d{8,10}$/, DE: /^\d{9}$/, DK: /^\d{8}$/,
  EE: /^\d{9}$/, ES: /^[A-Z0-9]\d{7}[A-Z0-9]$/, FI: /^\d{8}$/, FR: /^[A-Z0-9]{2}\d{9}$/, GR: /^\d{9}$/, EL: /^\d{9}$/, HR: /^\d{11}$/,
  HU: /^\d{8}$/, IT: /^\d{11}$/, LT: /^(?:\d{9}|\d{12})$/, LU: /^\d{8}$/, LV: /^\d{11}$/, MT: /^\d{8}$/, NL: /^\d{9}B\d{2}$/,
  PL: /^\d{10}$/, PT: /^\d{9}$/, RO: /^\d{2,10}$/, SE: /^\d{12}$/, SI: /^\d{8}$/, SK: /^\d{10}$/, XI: /^(?:\d{9}|\d{12}|GD\d{3}|HA\d{3})$/,
};

/** Country codes whose VAT numbers `isVatNumber` knows. */
export const VAT_COUNTRIES = ["IE", ...Object.keys(VAT_FORMATS)].sort();

/** Splits "IE 6388047V" into the country prefix and the rest. Falls back to `fallback` when the text has no prefix. */
export function splitVat(s: string, fallback = "IE"): { country: string; number: string } {
  const v = strip(s);
  const prefix = v.slice(0, 2);
  if (/^[A-Z]{2}/.test(v) && (prefix === "IE" || prefix in VAT_FORMATS)) return { country: prefix, number: v.slice(2) };
  return { country: fallback, number: v };
}

/**
 * True when the VAT number is valid for its country prefix. Pass the number with its prefix ("IE6388047V"),
 * or without one and give `country`. Irish numbers have their check letter verified. Other countries are checked
 * for length and shape only, so a well-formed number can still be one nobody holds. Use VIES to confirm registration.
 */
export function isVatNumber(s: string, country?: string): boolean {
  const { country: c, number } = country ? { country: country.toUpperCase(), number: strip(s).replace(new RegExp(`^${country.toUpperCase()}`), "") } : splitVat(s);
  if (c === "IE") return irishVat(number);
  const re = VAT_FORMATS[c];
  return !!re && re.test(number);
}

/** Upper-cases a VAT number and removes separators: "ie 6388047 v" becomes "IE6388047V". */
export const formatVat = (s: string) => strip(s).slice(0, 14);

/* ---------- Phone ---------- */

/** Calling codes for Ireland, the UK, the rest of the EU and a few common others. */
export const CALLING_CODES: Record<string, string> = {
  IE: "353", GB: "44", AT: "43", BE: "32", BG: "359", HR: "385", CY: "357", CZ: "420", DK: "45", EE: "372", FI: "358",
  FR: "33", DE: "49", GR: "30", HU: "36", IT: "39", LV: "371", LT: "370", LU: "352", MT: "356", NL: "31", PL: "48",
  PT: "351", RO: "40", SK: "421", SI: "386", ES: "34", SE: "46", CH: "41", NO: "47", IS: "354", US: "1", CA: "1",
  AU: "61", NZ: "64", IN: "91", PK: "92", NG: "234", ZA: "27", PH: "63",
};

const digitsOnly = (s: string) => s.replace(/\D/g, "");

/**
 * Builds an international number ("+353871234567") from a country and the number as people write it.
 * A leading 0 (the national trunk prefix) is dropped. Italy is the exception, where the 0 is part of the number.
 */
export function toE164(country: string, national: string): string {
  const code = CALLING_CODES[country.toUpperCase()];
  if (!code) return "";
  let d = digitsOnly(national);
  if (country.toUpperCase() !== "IT") d = d.replace(/^0+/, "");
  return d ? `+${code}${d}` : "";
}

/** Splits "+353871234567" into its country and national digits. Shared codes (+1, +44) return the first country that uses them. */
export function parsePhone(value: string): { country: string; national: string } | null {
  if (!value.startsWith("+")) return null;
  const d = digitsOnly(value);
  // Longest code first, so +353 is not read as +35.
  const entries = Object.entries(CALLING_CODES).sort((a, b) => b[1].length - a[1].length);
  for (const [country, code] of entries) if (d.startsWith(code)) return { country, national: d.slice(code.length) };
  return null;
}

/**
 * True when the number has 6 to 12 digits after the country code. Irish numbers get a closer check:
 * mobiles start 083, 085, 086, 087 or 089 and have 9 digits without the 0; landlines have 7 to 9 digits after the area code.
 */
export function isPhoneNumber(country: string, national: string): boolean {
  let d = digitsOnly(national);
  if (country.toUpperCase() !== "IT") d = d.replace(/^0+/, "");
  if (d.length < 6 || d.length > 12) return false;
  if (country.toUpperCase() === "IE" && /^8/.test(d)) return /^8[35679]\d{7}$/.test(d);
  return true;
}
