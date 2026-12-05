# JsonViewer

A collapsible tree for any JSON value, with a filter box and copy-path buttons.

**Use it for:** Showing an API response, a config object or a webhook payload. Branches start open to defaultDepth levels. Typing in the filter box keeps only the keys and values that match, with their parents, and highlights them. The copy button on a row copies its path, such as $.customer.tags[0]. Circular references show as [circular] instead of looping.

**Use something else:** CodeBlock for a fixed snippet that people only read. DataTable for a list of similar records.

## Example

```tsx
import { JsonViewer, cx } from "@psbailey/tidewater";

const ORDER = {
  id: "ord_81723",
  status: "paid",
  total: 128.5,
  currency: "EUR",
  customer: { name: "Aoife Murphy", email: "aoife@example.ie", tags: ["trade", "newsletter"], address: { city: "Galway", county: "Galway", eircode: "H91 AB12" } },
  lines: [
    { sku: "TW-100", name: "Tidewater mug", qty: 2, price: 14.5 },
    { sku: "TW-210", name: "Desk mat", qty: 1, price: 99.5 },
  ],
  refunded: false,
  note: null,
};
const swatch = (hue: number, text: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="hsl(${hue} 45% 38%)"/><circle cx="470" cy="150" r="70" fill="hsl(${hue + 30} 60% 70%)"/><path d="M0 480 L200 250 L330 380 L450 290 L640 480Z" fill="hsl(${hue} 40% 22%)"/><text x="28" y="56" font-family="sans-serif" font-size="30" fill="white">${text}</text></svg>`,
  )}`;

export function JsonViewerExample() {
  return <JsonViewer label="Order" data={ORDER} defaultDepth={1} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` (required) | `unknown` | – | The value to show. Anything JSON.stringify accepts. |
| `defaultDepth` | `number` | `1` | How many levels start open. The top level is level 0. Use `Infinity` to open everything. |
| `filterable` | `boolean` | `true` | Shows the filter box. |
| `label` | `string` | `JSON` | Accessible name of the viewer. |
| `maxString` | `number` | `120` | Longer strings are cut after this many characters. The full text is in the tooltip. |

## Keyboard and accessibility

- Each branch toggle is a button with aria-expanded and a name that says the key, its type and how many entries it holds.
- Copy buttons are hidden until the row is hovered or focused, and are always reachable by keyboard.
- Colour is never the only cue: strings keep their quotes, null is written out, and brackets show arrays and objects.
