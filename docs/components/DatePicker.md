# DatePicker

A field that opens a Calendar. Shows the date in the user's locale.

## Example

```tsx
import { useState } from "react";
import { DatePicker, Field } from "tidewater";

export function DatePickerExample() {
  const [start, setStart] = useState<Date | null>(null);
  return <Field label="Start date">{() => <DatePicker label="Start date" value={start} onChange={setStart} min={new Date()} />}</Field>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `onChange` (required) | `(d: Date \| null) => void` | – | Called with the new value. |
| `value` (required) | `Date \| null` | – | Current value (controlled). |
| `clearable` | `boolean` | `true` | Shows a clear button when there is a value. |
| `disabled` | `boolean` | – | Greys the control out and blocks interaction. |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `max` | `Date` | – | Latest pickable date. |
| `min` | `Date` | – | Earliest pickable date. |
| `placeholder` | `string` | `Pick a date` | Text shown while empty. |
