# Banner

A message across the top of a page or panel.

**Use it for:** A problem or notice that stays until it is fixed: an expiring token, a failing integration.

## Example

```tsx
import { useState } from "react";
import { Banner, Button } from "@psbailey/tidewater";

export function BannerExample() {
  const [open, setOpen] = useState(true);
  if (!open) return <Button size="sm" onClick={() => setOpen(true)}>Show banner</Button>;
  return (
    <Banner tone="warn" title="Okta token expires in 3 days" text="Reconnect before Friday or access reviews pause."
      action="Reconnect" onAction={() => setOpen(false)} onDismiss={() => setOpen(false)} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `string` | – | Heading text. |
| `action` | `string` | – | Label of the action button. |
| `onAction` | `(() => void)` | – | Called when the action button is pressed. |
| `onDismiss` | `(() => void)` | – | Shows a close button. |
| `text` | `string` | – | Body text. |
| `tone` | `"neutral" \| "ok" \| "warn" \| "bad"` | `bad` | bad, warn, ok or neutral. Each has its own icon. |
