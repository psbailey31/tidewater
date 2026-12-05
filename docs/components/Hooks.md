# Hooks

Small hooks the kit uses itself: media queries, saved state, clipboard, polling and debouncing.

**Use it for:** Dashboards that refresh, remember a view, or adapt to the window.

## Example

```tsx
import { useState } from "react";
import { Button, DescriptionList, Icon, Input, Segmented, useClipboard, useDebounced, useLocalStorage, useMediaQuery, usePolling } from "@psbailey/tidewater";

export function HooksExample() {
  const narrow = useMediaQuery("(max-width: 760px)");
  const [view, setView] = useLocalStorage<"list" | "board">("tw-docs-view", "list");
  const { copy, copied } = useClipboard();
  const [q, setQ] = useState("");
  const query = useDebounced(q, 400);
  const [ticks, setTicks] = useState(0);
  const { lastRun, refresh } = usePolling(() => setTicks((t) => t + 1), 5000);
  return (
    <DescriptionList items={[
      { label: "useMediaQuery", value: narrow ? "Narrow window (≤ 760px)" : "Wide window (> 760px)" },
      { label: "useLocalStorage", value: <Segmented label="View" size="sm" value={view} onChange={setView} items={[{ id: "list", label: "List" }, { id: "board", label: "Board" }]} /> },
      { label: "useClipboard", value: <Button size="sm" icon={<Icon name={copied ? "check" : "copy"} />} onClick={() => copy("R-8841")}>{copied ? "Copied" : "Copy R-8841"}</Button> },
      { label: "useDebounced", value: <div className="row"><Input aria-label="Search" placeholder="Type…" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 160 }} /><span className="tw-sub">Searching: “{query}”</span></div> },
      { label: "usePolling", value: <div className="row"><span className="tw-num">{ticks} polls, last {lastRun?.toLocaleTimeString() ?? "–"}</span><Button size="sm" variant="ghost" onClick={() => void refresh()}>Poll now</Button></div> },
    ]} />
  );
}
```

## Hook

```ts
useMediaQuery("(max-width: 760px)") → boolean
useLocalStorage(key, initial) → [value, set], synced across tabs
useClipboard() → { copy(text), copied }
usePolling(fn, ms | null) → { refresh, lastRun }, paused in background tabs
useDebounced(value, ms) → value after it stops changing
```
