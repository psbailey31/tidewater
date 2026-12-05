# Countdown

Time left to a date, or a timer with Start, Pause and Reset.

**Use it for:** Pass to for a sale or deadline: it shows days only while there are some. Pass seconds for a rest timer or a session limit; it then has buttons. onDone is called once at zero. The display updates four times a second but is not read out every second.

**Use something else:** Freshness for how old some data is. AnimatedNumber for a value that changes.

## Example

```tsx
import { useState } from "react";
import { Countdown } from "@psbailey/tidewater";

export function CountdownExample() {
  const [done, setDone] = useState(false);
  const [saleEnds] = useState(() => Date.now() + 3 * 86400_000 + 4 * 3600_000);
  return (
    <div style={{ display: "flex", gap: 32, flexWrap: "wrap", alignItems: "flex-start" }}>
      <div style={{ display: "grid", gap: 6 }}>
        <span className="tw-sub">Sale ends in</span>
        <Countdown to={saleEnds} label="Sale ends" />
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        <span className="tw-sub">{done ? "Time's up." : "Rest timer"}</span>
        <Countdown seconds={10} onDone={() => setDone(true)} label="Rest timer" />
      </div>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `autoStart` | `boolean` | `false` | Starts a timer with buttons straight away. |
| `label` | `string` | – | Accessible name, for example "Sale ends". |
| `onDone` | `(() => void)` | – | Called once when it reaches zero. |
| `seconds` | `number` | `60` | Length of a timer with buttons, when `to` is not set. |
| `to` | `string \| number \| Date` | – | A date to count down to. When set, the buttons are hidden. |

## Keyboard and accessibility

- The display has role timer, which screen readers do not announce on every tick. Its name holds the time left in words (3 d 4 h 0 min 12 s) and is read when someone moves to it.
- Start, Pause and Reset are real buttons.
