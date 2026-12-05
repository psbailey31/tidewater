# EircodeInput

An Eircode field that upper-cases, adds the space and checks the format.

**Use it for:** Irish addresses. Typing d02x285 becomes D02 X285, and the caret stays where you were typing. The check covers the routing key (a letter and two digits, or D6W) and the four-character code, using only the letters Eircodes use: A C D E F H K N P R T V W X Y. It checks the shape and cannot tell whether the address exists. The message appears when the reader leaves the field, not while they type. onChange also gives a second argument saying whether the value is valid; empty counts as valid, so add required to insist.

**Use something else:** Input for postcodes in other countries. AddressForm when you need the whole address.

## Example

```tsx
import { useState } from "react";
import { EircodeInput } from "@psbailey/tidewater";

export function EircodeInputExample() {
  const [code, setCode] = useState("");
  const [valid, setValid] = useState(true);
  return (
    <div style={{ maxWidth: 260 }}>
      <EircodeInput value={code} onChange={(v, ok) => { setCode(v); setValid(ok); }} hint="Find it on any Irish letter or at eircode.ie" />
      <p className="tw-sub" role="status">{code === "" ? "Empty" : valid ? "Looks like an Eircode" : "Not an Eircode yet"}</p>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(value: string, valid: boolean) => void` | – | Called with the formatted text and whether it is valid. |
| `value` (required) | `string` | – | The text, already formatted (controlled). |
| `autoFocus` | `boolean` | – |  |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `error` | `string` | – | A message from outside, shown straight away. |
| `hint` | `string` | – | Help text. |
| `label` | `string` | – | Visible label. Defaults to Eircode. |
| `name` | `string` | – | Field name, also used by FormWizard to find it. |
| `placeholder` | `string` | – | Text shown while empty. |
| `required` | `boolean` | – | Shows the required mark and a message when left empty. |

## Keyboard and accessibility

- The label, message and aria-invalid are wired through Field, and the message uses role=alert.
- autocomplete=postal-code lets browsers fill it.
