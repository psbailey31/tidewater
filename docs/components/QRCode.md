# QRCode

A QR code drawn as an SVG, with no library and no network.

**Use it for:** Sharing a link to a phone, pairing a device, or a ticket or order code. It encodes UTF-8 text and picks the smallest version that fits. The limit is about 200 characters at level M and about 270 at level L; longer text throws an error that says so. The code is dark on light whatever the theme, because scanners need that. Keep fg much darker than bg and leave the margin at 4 or more.

**Use something else:** A short link or a Copy button when the reader is already on the device they need it on.

## Example

```tsx
import { useState } from "react";
import { QRCode } from "@psbailey/tidewater";

export function QRCodeExample() {
  const [text, setText] = useState("https://example.ie/orders/81723");
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
      <QRCode value={text} size={170} label={`QR code for ${text}`} />
      <label style={{ display: "grid", gap: 6, fontSize: 13 }}>
        Text to encode
        <input className="tw-input" value={text} onChange={(e) => setText(e.target.value.slice(0, 120))} style={{ width: 280 }} />
      </label>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` (required) | `string` | – | The text or URL to encode. |
| `bg` | `string` | `#ffffff` | Colour of the light modules and the margin. |
| `fg` | `string` | `#111111` | Colour of the dark modules. Keep it much darker than `bg`. |
| `label` | `string` | – | Accessible name. Defaults to the encoded text. |
| `level` | `QrLevel` | `M` | Error correction: L recovers about 7% damage, M 15%, Q 25%, H 30%. Higher levels hold less text. |
| `margin` | `number` | `4` | Quiet zone around the code, in modules. Scanners want at least 4. |
| `size` | `number` | `160` | Width and height in pixels. |

## Keyboard and accessibility

- The SVG has role img and a name. Defaults to the encoded text; pass label for something friendlier.
- A QR code is not usable by everyone, so show the text or link beside it as well.
