# ColorPicker

A colour square, a hue slider, a hex box and swatches. The value is always #rrggbb.

**Use it for:** Brand colours, labels and chart colours. Drag in the square for saturation and brightness, or focus it and use the arrow keys (Shift for bigger steps). Type a hex colour, three or six digits, to jump to it. Pass swatches to offer your own palette, or an empty list to hide them. hexToHsv and hsvToHex are exported for your own colour work.

**Use something else:** An input type=color when the browser's own picker is enough.

## Example

```tsx
import { useState } from "react";
import { ColorPicker } from "@psbailey/tidewater";

export function ColorPickerExample() {
  const [color, setColor] = useState("#6f9bff");
  return (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" }}>
      <ColorPicker value={color} onChange={setColor} label="Brand colour" />
      <div style={{ width: 160, height: 100, borderRadius: 10, background: color, display: "grid", placeItems: "center", color: "#fff", textShadow: "0 0 3px #000" }}>{color}</div>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(hex: string) => void` | – | Called with the new value. |
| `value` (required) | `string` | – | Current colour as `#rrggbb`. |
| `label` | `string` | `Colour` | Accessible name of the picker. |
| `swatches` | `string[]` | `["#e5484d", "#f08c3a", "#e5b45a", "#6cc28e", "#3fa7a0", "#6f9bff", "#8e7cc3", "#d6409f", "#1c1b19", "#8a8780", "#edebe7", "#ffffff"]` | Colours to pick in one click. Pass an empty list to hide them. |

## Keyboard and accessibility

- The square is a labelled slider with text such as Saturation 80%, brightness 55%. The hue slider is a native range input.
- The hex box shows an invalid state, and returns to the current colour when it loses focus with bad text.
- Swatches are buttons named with their hex value.
