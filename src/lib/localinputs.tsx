import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Field, Input, Select } from "./core";
import { Combobox } from "./combobox";
import { COUNTRY_CODES, countryOptions, regionOptions } from "./presets";
import { useStrings } from "./strings";
import {
  CALLING_CODES, formatBic, formatEircode, formatIban, formatVat, isBic, isEircode, isIban, isPhoneNumber, isVatNumber,
  parsePhone, splitVat, toE164,
} from "./irish";

type CheckedProps = {
  /** Visible label. */
  label?: string;
  /** Help text under the field. */
  hint?: string;
  /** A message from outside, for example from a form's validation. It replaces the built-in one. */
  error?: string;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  placeholder?: string;
  autoFocus?: boolean;
};

/** Count of characters that are not spaces before position `pos`. */
const sigBefore = (s: string, pos: number) => s.slice(0, pos).replace(/\s/g, "").length;
/** Position in `s` just after the `n`th character that is not a space. */
function posAfter(s: string, n: number) {
  if (n <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < s.length; i++) { if (!/\s/.test(s[i])) seen++; if (seen === n) return i + 1; }
  return s.length;
}

/**
 * Shared engine: a text field that reformats as you type, keeps the caret on the same character when spaces are added,
 * and shows its message after the reader leaves the field (or straight away when `error` is given).
 */
function CheckedField({ value, onChange, format, valid, message, inputMode, autoComplete, maxLength, label, hint, error, required, disabled, name, placeholder, autoFocus, caps = true }: CheckedProps & {
  value: string;
  onChange: (value: string, valid: boolean) => void;
  format: (raw: string) => string;
  valid: (formatted: string) => boolean;
  message: string;
  inputMode?: "text" | "numeric" | "tel";
  autoComplete?: string;
  maxLength?: number;
  caps?: boolean;
}) {
  const str = useStrings();
  const ref = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  const [touched, setTouched] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (caret.current !== null && el && document.activeElement === el) { const p = posAfter(el.value, caret.current); el.setSelectionRange(p, p); }
    caret.current = null;
  });
  const bad = value !== "" && !valid(value);
  const shown = error ?? (touched ? (value === "" ? (required ? str.required : undefined) : bad ? message : undefined) : undefined);
  return (
    <Field label={label ?? ""} hint={hint} error={shown} required={required}>
      {(id) => (
        <Input ref={ref} id={id} name={name} value={value} disabled={disabled} placeholder={placeholder} autoFocus={autoFocus}
          invalid={!!shown} inputMode={inputMode} autoComplete={autoComplete} maxLength={maxLength} required={required}
          autoCapitalize={caps ? "characters" : undefined} spellCheck={false}
          aria-describedby={shown || hint ? `${id}-msg` : undefined}
          onBlur={() => setTouched(true)}
          onChange={(e) => {
            const raw = e.target.value;
            caret.current = sigBefore(raw, e.target.selectionStart ?? raw.length);
            const f = format(raw);
            onChange(f, f === "" || valid(f));
          }} />
      )}
    </Field>
  );
}

/** Props shared by the Irish and EU inputs. `onChange` also says whether the value is valid; an empty value counts as valid, so use `required` for that. */
export type LocalInputProps = CheckedProps & {
  value: string;
  onChange: (value: string, valid: boolean) => void;
};

/**
 * An Eircode field. It upper-cases, adds the space after the routing key, and checks the shape (routing key plus four characters, using only the letters Eircodes use).
 * It checks the format only: it cannot tell whether the address exists.
 */
export function EircodeInput({ label, ...p }: LocalInputProps) {
  const str = useStrings();
  return <CheckedField {...p} label={label ?? str.eircode} format={formatEircode} valid={isEircode} message={str.invalidEircode}
    placeholder={p.placeholder ?? "D02 X285"} autoComplete="postal-code" maxLength={8} />;
}

/** An IBAN field. It groups digits in fours as you type and checks the country's length and the mod-97 check digits, which catches almost every typing mistake. */
export function IbanInput({ label, ...p }: LocalInputProps) {
  const str = useStrings();
  return <CheckedField {...p} label={label ?? str.iban} format={formatIban} valid={isIban} message={str.invalidIban}
    placeholder={p.placeholder ?? "IE29 AIBK 9311 5212 3456 78"} maxLength={42} autoComplete="off" />;
}

/** A BIC (SWIFT code) field: 8 or 11 characters, upper-cased. */
export function BicInput({ label, ...p }: LocalInputProps) {
  const str = useStrings();
  return <CheckedField {...p} label={label ?? str.bic} format={formatBic} valid={isBic} message={str.invalidBic}
    placeholder={p.placeholder ?? "AIBKIE2D"} maxLength={11} autoComplete="off" />;
}

/**
 * A VAT number field. Type it with its country prefix ("IE6388047V"). Without a prefix it is read as `defaultCountry`.
 * Irish numbers have their check letter verified. Other EU countries are checked for length and shape only.
 */
export function VatInput({ label, defaultCountry = "IE", ...p }: LocalInputProps & {
  /** Country assumed when the text has no prefix. */
  defaultCountry?: string;
}) {
  const str = useStrings();
  const valid = useMemo(() => (s: string) => { const { country, number } = splitVat(s, defaultCountry); return isVatNumber(number, country); }, [defaultCountry]);
  return <CheckedField {...p} label={label ?? str.vatNumber} format={formatVat} valid={valid} message={str.invalidVat}
    placeholder={p.placeholder ?? "IE6388047V"} maxLength={16} autoComplete="off" />;
}

/**
 * A phone field with a country code menu. The value is the international form ("+353871234567"), ready to store or dial.
 * A leading 0 is dropped, as the number is written for the country code. Irish mobiles are checked against the real prefixes (083, 085, 086, 087, 089).
 */
export function PhoneInput({ value, onChange, defaultCountry = "IE", countries, label, hint, error, required, disabled, name, placeholder }: Omit<LocalInputProps, "autoFocus"> & {
  /** Country shown first, and used when the value is empty. */
  defaultCountry?: string;
  /** Country codes to offer. Defaults to every country that has a known calling code. */
  countries?: string[];
}) {
  const str = useStrings();
  const parsed = parsePhone(value);
  const [country, setCountry] = useState(parsed?.country ?? defaultCountry);
  const [text, setText] = useState(parsed?.national ?? "");
  const [touched, setTouched] = useState(false);
  const last = useRef(value);
  // A value that did not come from this field (a form reset, loaded data) replaces what is shown.
  useEffect(() => {
    if (value === last.current) return;
    last.current = value;
    const p = parsePhone(value);
    if (p) { setCountry(p.country); setText(p.national); } else if (value === "") setText("");
  }, [value]);
  const list = countries ?? Object.keys(CALLING_CODES);
  const names = useMemo(() => new Map(countryOptions({ flags: false, codes: COUNTRY_CODES }).map((o) => [o.value, o.label])), []);
  const emit = (c: string, t: string) => { const v = toE164(c, t); last.current = v; onChange(v, v === "" || isPhoneNumber(c, t)); };
  const bad = text.trim() !== "" && !isPhoneNumber(country, text);
  const shown = error ?? (touched ? (text.trim() === "" ? (required ? str.required : undefined) : bad ? str.invalidPhone : undefined) : undefined);
  return (
    <Field label={label ?? str.phoneNumber} hint={hint} error={shown} required={required}>
      {(id) => (
        <div className="tw-phone">
          <Select aria-label={str.callingCode} value={country} disabled={disabled} className="tw-phone__code"
            onChange={(e) => { setCountry(e.target.value); emit(e.target.value, text); }}>
            {list.map((c) => <option key={c} value={c}>{`${names.get(c) ?? c} +${CALLING_CODES[c]}`}</option>)}
          </Select>
          <Input id={id} name={name} type="tel" inputMode="tel" autoComplete="tel-national" value={text} disabled={disabled} required={required}
            placeholder={placeholder ?? (country === "IE" ? "087 123 4567" : undefined)} invalid={!!shown}
            aria-describedby={shown || hint ? `${id}-msg` : undefined}
            onBlur={() => setTouched(true)}
            onChange={(e) => { const t = e.target.value.replace(/[^\d\s()\-.]/g, ""); setText(t); emit(country, t); }} />
        </div>
      )}
    </Field>
  );
}

/* ---------- AddressForm ---------- */

/** An address as `AddressForm` edits it. For Ireland `region` holds the county code and `postcode` the Eircode. */
export type Address = {
  line1: string;
  line2: string;
  city: string;
  /** County code for Ireland (such as "G" for Galway), state or region elsewhere. */
  region: string;
  /** Eircode in Ireland, postcode elsewhere. */
  postcode: string;
  /** Two-letter country code. */
  country: string;
};

/** A blank address in `country`. */
export const emptyAddress = (country = "IE"): Address => ({ line1: "", line2: "", city: "", region: "", postcode: "", country });

/**
 * Checks an address and returns messages by field. Line 1, town or city and country are always required.
 * In Ireland the county is required and the Eircode must be valid; elsewhere the postcode is only required when `postcodeRequired` is set.
 * Messages come from the current strings, so pass them in with `strings`.
 */
export function validateAddress(a: Address, strings: { required: string; invalidEircode: string }, { postcodeRequired = false }: { postcodeRequired?: boolean } = {}): Partial<Record<keyof Address, string>> {
  const e: Partial<Record<keyof Address, string>> = {};
  if (!a.line1.trim()) e.line1 = strings.required;
  if (!a.city.trim()) e.city = strings.required;
  if (!a.country) e.country = strings.required;
  if (a.country === "IE") {
    if (!a.region) e.region = strings.required;
    if (!a.postcode.trim()) e.postcode = strings.required; else if (!isEircode(a.postcode)) e.postcode = strings.invalidEircode;
  } else if (postcodeRequired && !a.postcode.trim()) e.postcode = strings.required;
  return e;
}

/**
 * A postal address form that adapts to the country. For Ireland it shows a county menu and an Eircode field that checks its format;
 * for other countries it shows a region (a menu where the kit knows the regions) and a free postcode. Fields carry autocomplete tokens so browsers can fill them.
 * Pass `errors` (from `validateAddress`) to show messages.
 */
export function AddressForm({ value, onChange, errors = {}, countries, legend, disabled, idPrefix = "address" }: {
  value: Address;
  onChange: (value: Address) => void;
  /** Messages by field. Shown under each field. */
  errors?: Partial<Record<keyof Address, string>>;
  /** Country codes to offer. Defaults to the kit's country list. */
  countries?: readonly string[];
  /** Group name read by screen readers. */
  legend?: string;
  disabled?: boolean;
  /** Prefix for the field names, so two address forms on one page keep distinct names. */
  idPrefix?: string;
}) {
  const str = useStrings();
  const set = (patch: Partial<Address>) => onChange({ ...value, ...patch });
  const ie = value.country === "IE";
  const regions = regionOptions(value.country);
  const options = useMemo(() => countryOptions({ codes: countries }), [countries]);
  return (
    <fieldset className="tw-address" disabled={disabled}>
      {legend && <legend className="tw-label">{legend}</legend>}
      <Field label={str.addressLine1} error={errors.line1} required>
        {(id) => <Input id={id} name={`${idPrefix}.line1`} autoComplete="address-line1" value={value.line1} invalid={!!errors.line1} aria-describedby={errors.line1 ? `${id}-msg` : undefined} onChange={(e) => set({ line1: e.target.value })} />}
      </Field>
      <Field label={str.addressLine2} error={errors.line2}>
        {(id) => <Input id={id} name={`${idPrefix}.line2`} autoComplete="address-line2" value={value.line2} onChange={(e) => set({ line2: e.target.value })} />}
      </Field>
      <div className="tw-address__row">
        <Field label={str.city} error={errors.city} required>
          {(id) => <Input id={id} name={`${idPrefix}.city`} autoComplete="address-level2" value={value.city} invalid={!!errors.city} aria-describedby={errors.city ? `${id}-msg` : undefined} onChange={(e) => set({ city: e.target.value })} />}
        </Field>
        {regions.length > 0 ? (
          <Field label={ie ? str.county : str.region} error={errors.region} required={ie}>
            {(id) => (
              <Select id={id} name={`${idPrefix}.region`} autoComplete="address-level1" value={value.region} invalid={!!errors.region} aria-describedby={errors.region ? `${id}-msg` : undefined} onChange={(e) => set({ region: e.target.value })}>
                <option value="">{str.select}</option>
                {regions.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </Select>
            )}
          </Field>
        ) : (
          <Field label={str.region} error={errors.region}>
            {(id) => <Input id={id} name={`${idPrefix}.region`} autoComplete="address-level1" value={value.region} onChange={(e) => set({ region: e.target.value })} />}
          </Field>
        )}
      </div>
      <div className="tw-address__row">
        {ie
          ? <EircodeInput name={`${idPrefix}.postcode`} value={value.postcode} error={errors.postcode} required onChange={(v) => set({ postcode: v })} />
          : (
            <Field label={str.postcode} error={errors.postcode}>
              {(id) => <Input id={id} name={`${idPrefix}.postcode`} autoComplete="postal-code" value={value.postcode} invalid={!!errors.postcode} aria-describedby={errors.postcode ? `${id}-msg` : undefined} onChange={(e) => set({ postcode: e.target.value })} />}
            </Field>
          )}
        <div className="tw-field">
          <span className="tw-label">{str.country}<span className="tw-req" aria-hidden="true"> *</span></span>
          <Combobox options={options} value={value.country} label={str.country}
            onChange={(c) => c && onChange({ ...value, country: c, region: "", postcode: c === value.country ? value.postcode : "" })} />
          {errors.country && <span className="tw-hint tw-hint--error" role="alert">{errors.country}</span>}
        </div>
      </div>
    </fieldset>
  );
}
