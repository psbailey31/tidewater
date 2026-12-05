# DateRangePicker

A field that opens a range calendar with quick presets.

## Example

```tsx
import { useState } from "react";
import { DateRangePicker, Field } from "@psbailey/tidewater";
import type { DateRange } from "@psbailey/tidewater";

export function DateRangePickerExample() {
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  return <Field label="Period">{() => <DateRangePicker label="Period" value={range} onChange={setRange} />}</Field>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `onChange` (required) | `(r: DateRange) => void` | – | Called with the new value. |
| `value` (required) | `DateRange` | – | Current value (controlled). |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `max` | `Date` | – | Highest allowed value. |
| `min` | `Date` | – | Lowest allowed value. |
| `placeholder` | `string` | – | Text shown while empty. |
| `presets` | `RangePreset[]` | `[   { label: "Today", range: () => ({ start: day(0), end: day(0) }) },   { label: "Last 7 days", range: () => ({ start: day(-6), end: day(0) }) },   { label: "Last 30 days", range: () => ({ start: day(-29), end: day(0) }) },   { label: "This month", range: () => { const s = day(0); s.setDate(1); return { start: s, end: day(0) }; } },   { label: "Last month", range: () => { const s = day(0); s.setDate(1); s.setMonth(s.getMonth() - 1); const e = day(0); e.setDate(0); return { start: s, end: e }; } }, ]` | { label, range: () => DateRange }[]. defaultRangePresets has Today, Last 7 and 30 days, This month and Last month. Pass [] to hide them. |
