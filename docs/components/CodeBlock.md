# CodeBlock

Monospace code or data with a copy button. JSON is pretty-printed and coloured.

## Example

```tsx
import { CodeBlock } from "@psbailey/tidewater";

export function CodeBlockExample() {
  return (
    <CodeBlock title="Response from Stripe" json={{
      error: { type: "api_error", code: "upstream_timeout", message: "Request timed out", retryable: true, attempts: 3 }, request_id: "req_8841",
    }} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `code` | `string` | – | Plain text to show instead. |
| `json` | `unknown` | – | Any value. Shown as formatted JSON. |
| `language` | `string` | – |  |
| `lineNumbers` | `boolean` | – | Numbers down the left edge. |
| `maxHeight` | `number` | `360` | Scrolls past this height. |
| `title` | `string` | – | Heading text. |
