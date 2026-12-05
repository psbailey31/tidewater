# Stopwatch

A stopwatch with Start, Pause, Lap and Reset, and a list of laps.

**Use it for:** Timing a task, a workout or a test run. Laps list the split and the total, newest first. onLap gives you both numbers in milliseconds. The clock runs from the system clock, so a busy page does not make it drift.

**Use something else:** Countdown to count down instead of up.

## Example

```tsx
import { Stopwatch } from "@psbailey/tidewater";

export function StopwatchExample() {
  return <Stopwatch />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onLap` | `((split: number, total: number) => void)` | – | Called with the split time and total time in milliseconds when Lap is pressed. |
| `showLaps` | `boolean` | `true` | Lists the laps under the display. |

## Keyboard and accessibility

- The time has role timer and is not announced on every tick.
- The buttons say what they will do next: Start, Pause or Resume.
