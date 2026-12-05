# PhoneInput

A phone field with a country code menu that gives you the international form.

**Use it for:** Contact details. The value is E.164, such as +353871234567, which you can store and dial as it is. The leading 0 of a national number is dropped (Italy keeps it). Irish mobiles are checked against the real prefixes, 083, 085, 086, 087 and 089; other numbers must have 6 to 12 digits. A value set from outside, such as loaded data, replaces what is shown, and the country menu follows it.

**Use something else:** Input type=tel if you only need free text.

## Example

```tsx
import { useState } from "react";
import { PhoneInput } from "@psbailey/tidewater";

export function PhoneInputExample() {
  const [phone, setPhone] = useState("");
  return (
    <div style={{ maxWidth: 420, display: "grid", gap: 6 }}>
      <PhoneInput value={phone} onChange={(v) => setPhone(v)} />
      <span className="tw-sub" role="status">Stored as: {phone || "nothing yet"}</span>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(value: string, valid: boolean) => void` | – | Called with the international number and whether it is valid. |
| `value` (required) | `string` | – | The international number (controlled). |
| `countries` | `string[]` | – | Country codes to offer. Defaults to all with a known calling code. |
| `defaultCountry` | `string` | `IE` | Country shown first. |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `error` | `string` | – | A message from outside, for example from a form's validation. It replaces the built-in one. |
| `hint` | `string` | – | Help text under the field. |
| `label` | `string` | – | Visible label. Defaults to Phone number. |
| `name` | `string` | – | Form field name, or the person's name for Avatar. |
| `placeholder` | `string` | – | Text shown while empty. |
| `required` | `boolean` | – |  |

## Keyboard and accessibility

- The country menu has its own accessible name, Country code.
- Typing keeps only digits, spaces, brackets, hyphens and dots.
