# OtpInput

One box per digit for verification codes.

## Example

```tsx
import { useState } from "react";
import { OtpInput, useToast } from "@psbailey/tidewater";

export function OtpInputExample() {
  const toast = useToast();
  const [code, setCode] = useState("");
  return <OtpInput label="Verification code" value={code} onChange={setCode} onComplete={(c) => toast(`Checking ${c}`)} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `onChange` (required) | `(v: string) => void` | – | Called with the new value. |
| `value` (required) | `string` | – | The digits typed so far, as a string. |
| `autoFocus` | `boolean` | – |  |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `invalid` | `boolean` | – | Red border and aria-invalid. |
| `length` | `number` | `6` | Number of digits. |
| `onComplete` | `((v: string) => void)` | – | Called once every box is filled. |

## Keyboard and accessibility

- Pasting a code anywhere in the group fills every box.
- Backspace on an empty box goes back. Left and Right move between boxes.
- The first box uses autocomplete="one-time-code" so phones offer SMS codes.
