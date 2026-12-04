# Divider

A horizontal rule, optionally with a centred label.

## Example

```tsx
import { Divider } from "tidewater";

export function DividerExample() {
  return <div><span>Sign in with SSO</span><Divider label="or" /><span>Use a password</span></div>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | `Loading` | Accessible name. |
