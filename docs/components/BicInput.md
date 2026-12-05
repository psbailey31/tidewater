# BicInput

A BIC (SWIFT) field: 8 or 11 characters, upper-cased and checked.

**Use it for:** Bank transfers that need the bank's code next to the IBAN. A BIC is four letters of bank, two of country, two of place and an optional three of branch.

**Use something else:** IbanInput for the account number itself.

## Example

```tsx
import { useState } from "react";
import { BicInput } from "@psbailey/tidewater";

export function BicInputExample() {
  const [bic, setBic] = useState("");
  return <div style={{ maxWidth: 260 }}><BicInput value={bic} onChange={(v) => setBic(v)} hint="8 or 11 characters" /></div>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(value: string, valid: boolean) => void` | – | Called with the text and whether it is valid. |
| `value` (required) | `string` | – | The text, upper-cased (controlled). |
| `autoFocus` | `boolean` | – |  |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `error` | `string` | – | A message from outside, for example from a form's validation. It replaces the built-in one. |
| `hint` | `string` | – | Help text under the field. |
| `label` | `string` | – | Visible label. Defaults to BIC. |
| `name` | `string` | – | Form field name, or the person's name for Avatar. |
| `placeholder` | `string` | – | Text shown while empty. |
| `required` | `boolean` | – |  |

## Keyboard and accessibility

- Same labelling and message handling as the other local inputs.
