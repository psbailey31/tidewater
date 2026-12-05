# LogViewer

A scrolling log with search, a follow switch and next and previous error buttons.

**Use it for:** Build output, server logs and job runs. Pass lines as strings or as { text, level, time }. For strings the level is read from words such as ERROR, WARN, INFO and DEBUG. Search filters the list to matching lines and highlights the match. With Follow on, the view stays at the newest line as lines arrive and turns itself off when the reader scrolls up. Only the visible lines are drawn, so long logs stay fast. Lines never wrap.

**Use something else:** Feed for a short list of events written for people. CodeBlock for a fixed snippet.

## Example

```tsx
import { useState, useEffect } from "react";
import { LogViewer } from "@psbailey/tidewater";

export function LogViewerExample() {
  const [lines, setLines] = useState<string[]>(() => [
    "2026-12-05 09:00:01 INFO  server listening on :4000",
    "2026-12-05 09:00:02 DEBUG loaded 14 routes",
    "2026-12-05 09:00:09 WARN  slow query (812 ms) on orders",
    "2026-12-05 09:00:15 ERROR payment webhook failed: 502 from gateway",
    ...Array.from({ length: 40 }, (_, i) => `2026-12-05 09:01:${String(i).padStart(2, "0")} INFO  request GET /api/orders/${1000 + i} 200`),
  ]);
  useEffect(() => {
    let n = 0;
    const t = setInterval(() => {
      n++;
      setLines((l) => [...l, `2026-12-05 09:02:${String(n % 60).padStart(2, "0")} ${n % 9 === 0 ? "ERROR upstream timeout" : "INFO  heartbeat ok"}`]);
    }, 1500);
    return () => clearInterval(t);
  }, []);
  return <LogViewer lines={lines} height={260} label="Server log" />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `lines` (required) | `(string \| LogLine)[]` | – | The lines, oldest first. Add lines to the end as they arrive. |
| `follow` | `boolean` | `true` | Starts scrolled to the newest line and stays there as lines arrive, until the reader scrolls up. |
| `height` | `number` | `320` | Height of the viewer in pixels. |
| `label` | `string` | `Log` | Accessible name. |
| `showTime` | `boolean` | `true` | Shows each line's time when it has one. |

## Keyboard and accessibility

- The scroll area takes focus, so arrow keys, Page Up and Page Down and Home and End scroll it.
- Level is shown by a symbol (✕ ▲ ● ·) and hidden text as well as colour.
- Jumping to an error is announced, for example Next error: 2 / 5, 118.
- Only the lines in view are in the page, so a screen reader reads those. Offer a download link for the full log if people need all of it.
