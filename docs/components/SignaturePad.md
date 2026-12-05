# SignaturePad

A box to sign in with a mouse, finger or pen, kept as vector strokes.

**Use it for:** Delivery confirmations, consent forms and agreements. onChange is called after each stroke with { width, height, strokes }, or null when cleared. Convert it with signatureToSvg, and then svgToPng if you need a PNG. Pass value to control it, for example to show a saved one.

**Use something else:** A text input for typing a name, as a second route for people who cannot draw.

## Example

```tsx
import { useState } from "react";
import { SignaturePad } from "@psbailey/tidewater";
import type { Signature } from "@psbailey/tidewater";

export function SignaturePadExample() {
  const [sig, setSig] = useState<Signature | null>(null);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <SignaturePad onChange={setSig} />
      <span className="tw-sub" role="status">{sig ? `${sig.strokes.length} stroke${sig.strokes.length === 1 ? "" : "s"} captured.` : "Nothing signed yet."}</span>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aspect` | `number` | `3` | Width divided by height of the drawing box. |
| `label` | `string` | – | Accessible name. |
| `onChange` | `((sig: Signature \| null) => void)` | – | Called with the signature after each stroke, and with null when cleared. |
| `value` | `Signature \| null` | – | The signature (controlled). Leave out to let the pad keep its own. |

## Keyboard and accessibility

- Drawing needs a pointer. Offer a typed-name field beside it for keyboard and switch users.
- Undo and Clear are buttons, and are disabled while the pad is empty.
