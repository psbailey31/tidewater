# Freshness

"Updated 12 s ago", ticking. Turns amber and says "Stale" once the data is older than it should be, and can offer a refresh button.

**Use it for:** Next to anything that refreshes: page headers, widgets (DashboardGrid widgets take updatedAt directly), status bars.

## Example

```tsx
import { useState } from "react";
import { Button, Freshness, Icon } from "@psbailey/tidewater";

export function FreshnessExample() {
  const [at, setAt] = useState(() => Date.now() - 20_000);
  const [busy, setBusy] = useState(false);
  const refresh = () => { setBusy(true); setTimeout(() => { setAt(Date.now()); setBusy(false); }, 900); };
  return (
    <div style={{ display: "grid", gap: 10, justifyItems: "start" }}>
      <Freshness updatedAt={at} onRefresh={refresh} refreshing={busy} />
      <Freshness updatedAt={Date.now() - 6 * 60_000} staleAfter={5 * 60_000} />
      <Freshness updatedAt={Date.now() - 90_000} error="last refresh failed: HTTP 503" />
      <Freshness updatedAt={null} />
      <Button size="sm" variant="ghost" icon={<Icon name="history" />} onClick={() => setAt(Date.now() - 3 * 60_000)}>Pretend it was 3 minutes ago</Button>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `updatedAt` (required) | `number \| Date \| null` | – | When the data last loaded, or null before the first load. |
| `compact` | `boolean` | `false` | Just the time, for widget headers. |
| `error` | `string \| Error \| null` | – | Says the last refresh failed, since the data is older than it looks. |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `onRefresh` | `(() => void)` | – | Adds a refresh button. |
| `refreshing` | `boolean` | `false` | Spins the refresh icon and disables the button. |
| `staleAfter` | `number` | `120000` | Milliseconds before it counts as stale. Default 2 minutes. |

## Keyboard and accessibility

- Stale and failed states use an icon and words, not only colour.
- Only the change to stale or failed is announced, not every tick.
- The time is a <time> element with the exact date as a tooltip.
