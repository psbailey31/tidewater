# Slider

Range input with the current value shown.

**Use it for:** Approximate values where the exact number matters less than the position.

**Use something else:** NumberInput when people need an exact value.

## Example

```tsx
import { useState } from "react";
import { Slider } from "@psbailey/tidewater";

export function SliderExample() {
  const [delay, setDelay] = useState(5);
  return <Slider label="Retry delay" value={delay} onChange={setDelay} min={1} max={30} unit=" min" />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `onChange` (required) | `(v: number) => void` | – | Called with the new value. |
| `value` (required) | `number` | – | Current value (controlled). |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `max` | `number` | `100` | Highest allowed value. |
| `min` | `number` | `0` | Lowest allowed value. |
| `step` | `number` | `1` | Amount each step changes the value. |
| `unit` | `string` | `` | Text shown after the value. |
