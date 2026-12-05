# InputGroup

Text or a control fixed before or after an input, inside one border.

**Use it for:** Currency, units, URL prefixes and domains: €, %, https://, .fieldnote.io.

## Example

```tsx
import { Field, InputGroup } from "@psbailey/tidewater";

export function InputGroupExample() {
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 360 }}>
      <Field label="Refund limit">{(id) => <InputGroup prefix="€" suffix=".00"><input id={id} className="tw-input" inputMode="numeric" defaultValue="5000" /></InputGroup>}</Field>
      <Field label="Webhook URL">{(id) => <InputGroup prefix="https://"><input id={id} className="tw-input" placeholder="hooks.example.com/stripe" /></InputGroup>}</Field>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `invalid` | `boolean` | – | Red border and aria-invalid. |
| `prefix` | `ReactNode` | – | Shown before the input. |
| `suffix` | `ReactNode` | – | Shown after the input. |

## Keyboard and accessibility

- Prefix and suffix are visible text, so include the unit in the label too if it matters ("Refund limit in euro").
