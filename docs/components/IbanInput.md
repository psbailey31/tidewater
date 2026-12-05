# IbanInput

An IBAN field that groups digits in fours and checks the length and check digits.

**Use it for:** Bank details. The check uses each country's IBAN length and the mod-97 rule, which catches nearly every typing mistake and swapped digits. It works for the European countries in IBAN_LENGTHS. A valid IBAN can still belong to a closed account: only the bank knows that. Use isIban(text) and formatIban(text) outside the component.

**Use something else:** BicInput for the bank's BIC. Input for account numbers outside IBAN countries.

## Example

```tsx
import { useState } from "react";
import { IbanInput } from "@psbailey/tidewater";

export function IbanInputExample() {
  const [iban, setIban] = useState("IE29 AIBK 9311 5212 3456 78");
  return <div style={{ maxWidth: 380 }}><IbanInput value={iban} onChange={(v) => setIban(v)} /></div>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(value: string, valid: boolean) => void` | – | Called with the grouped text and whether it is valid. |
| `value` (required) | `string` | – | The text, already grouped (controlled). |
| `autoFocus` | `boolean` | – |  |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `error` | `string` | – | A message from outside, for example from a form's validation. It replaces the built-in one. |
| `hint` | `string` | – | Help text under the field. |
| `label` | `string` | – | Visible label. Defaults to IBAN. |
| `name` | `string` | – | Form field name, or the person's name for Avatar. |
| `placeholder` | `string` | – | Text shown while empty. |
| `required` | `boolean` | – |  |

## Keyboard and accessibility

- Spaces are added as you type without moving the caret off the character you are editing.
- The message is announced when the reader leaves the field.
