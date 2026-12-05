# PasswordInput

Password field with show/hide, a Caps Lock warning and an optional strength meter.

**Use something else:** Use strength only when someone is choosing a new password, never on sign-in.

## Example

```tsx
import { useState } from "react";
import { Field, PasswordInput } from "@psbailey/tidewater";

export function PasswordInputExample() {
  const [pw, setPw] = useState("");
  return (
    <div style={{ maxWidth: 320 }}>
      <Field label="New password" hint="At least 12 characters">
        {(id) => <PasswordInput id={id} value={pw} onChange={(e) => setPw(e.target.value)} strength autoComplete="new-password" />}
      </Field>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `invalid` | `boolean` | – | Red border and aria-invalid. |
| `strength` | `boolean` | – | Shows a four-step meter: weak, fair, good, strong. |

## Keyboard and accessibility

- The show/hide button uses aria-pressed and a spoken label.
- Set autoComplete to current-password or new-password so password managers help.
