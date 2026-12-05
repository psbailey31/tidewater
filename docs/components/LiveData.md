# LiveData

Data that refreshes on a timer: numbers count to their new value, charts glide instead of jumping, and the page says how fresh the data is.

**Use it for:** Queues, throughput, anything watched on a wall screen. useLiveData loads now and every interval, pauses in background tabs, keeps the last good data when a load fails, and marks it stale.

## Example

```tsx
import { useState } from "react";
import { AnimatedNumber, AreaChart, Freshness, Switch, useLiveData } from "@psbailey/tidewater";

/* A pretend API: queue depth and throughput, drifting a little each call. */
let depth = 140, rate = 52;
const history: number[] = Array.from({ length: 20 }, (_, i) => 40 + Math.round(12 * Math.sin(i / 3)));
async function fetchQueue(failing: boolean) {
  await new Promise((r) => setTimeout(r, 400));
  if (failing) throw new Error("HTTP 503");
  depth = Math.max(0, depth + Math.round((Math.random() - 0.5) * 40));
  rate = Math.max(5, rate + Math.round((Math.random() - 0.5) * 10));
  history.push(rate); history.shift();
  return { depth, rate, history: [...history] };
}

export function LiveDataExample() {
  const [paused, setPaused] = useState(false);
  const [failing, setFailing] = useState(false);
  // Reloads every 3 s while the tab is visible; stale after 8 s without a good load.
  const live = useLiveData(() => fetchQueue(failing), { interval: 3000, staleAfter: 8000, enabled: !paused });
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <Freshness updatedAt={live.updatedAt} staleAfter={8000} refreshing={live.refreshing} onRefresh={() => void live.refresh()} error={live.error?.message} />
        <div className="row">
          <Switch label="Pause updates" checked={paused} onChange={setPaused} /><span className="tw-sub" aria-hidden="true">Pause</span>
          <Switch label="Make the API fail" checked={failing} onChange={setFailing} /><span className="tw-sub" aria-hidden="true">Make the API fail</span>
        </div>
      </div>
      <div className="row" style={{ gap: 32 }}>
        <div><div className="tw-sub">Queue depth</div><AnimatedNumber value={live.data?.depth ?? 0} className="live-kpi" /></div>
        <div><div className="tw-sub">Runs per minute</div><AnimatedNumber value={live.data?.rate ?? 0} className="live-kpi" /></div>
      </div>
      {/* Charts glide to new values instead of redrawing. */}
      <AreaChart data={live.data?.history ?? history} title="Runs per minute" format={(v) => `${Math.round(v)}/min`} />
      <span className="tw-sub">Pause for 8 seconds to see the data marked stale.</span>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` (required) | `number` | – | The number to show. Changes animate from the previous value. |
| `className` | `string` | – | Extra class names. |
| `duration` | `number` | `600` | Milliseconds, default 600. |
| `format` | `((v: number) => string)` | `(v: number) => Math.round(v).toLocaleString()` | Formats the number while it animates and at rest. |

## Hook

```ts
const live = useLiveData((signal) => fetch(url, { signal }).then((r) => r.json()), { interval: 30000, staleAfter? })
→ { data, error, updatedAt, stale, loading, refreshing, refresh }

useTweened(values, ms) → values that glide to new data, for your own SVG
useNow(ms) → the current time, updated every ms
```

## Keyboard and accessibility

- AnimatedNumber gives screen readers the final value once, not every step.
- Charts animate only the drawing; their readouts and summaries use the real values.
- All motion is off when the system asks for reduced motion.
