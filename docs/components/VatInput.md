# VatInput

A VAT number field that checks the Irish check letter and the shape of other EU numbers.

**Use it for:** Business sign-up and invoicing. Type the number with its country prefix (IE6388047V). Without a prefix the number is read as defaultCountry. Irish numbers have the check letter verified, including the older formats and the two-letter form. Other countries are checked for length and layout only, so a well-formed number can still be one nobody holds. To confirm a registration, ask the EU's VIES service from your server.

**Use something else:** Input when you do not need to check the number.

## Example

```tsx
import { useState } from "react";
import { VatInput } from "@psbailey/tidewater";

export function VatInputExample() {
  const [vat, setVat] = useState("IE6388047V");
  return <div style={{ maxWidth: 300 }}><VatInput value={vat} onChange={(v) => setVat(v)} hint="Start with the country, such as IE or DE" /></div>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(value: string, valid: boolean) => void` | – | Called with the text and whether it is valid. |
| `value` (required) | `string` | – | The text, upper-cased (controlled). |
| `autoFocus` | `boolean` | – |  |
| `defaultCountry` | `string` | `IE` | Country assumed when the text has no prefix. |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `error` | `string` | – | A message from outside, for example from a form's validation. It replaces the built-in one. |
| `hint` | `string` | – | Help text under the field. |
| `label` | `string` | – | Visible label. Defaults to VAT number. |
| `name` | `string` | – | Form field name, or the person's name for Avatar. |
| `placeholder` | `string` | – | Text shown while empty. |
| `required` | `boolean` | – |  |

## Keyboard and accessibility

- Same labelling and message handling as the other local inputs.
