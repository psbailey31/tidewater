# MonthsAndWeekdays

Month and weekday names in any language.

## Example

```tsx
import { Field, Select, monthOptions, weekdayOptions } from "@psbailey/tidewater";

export function MonthsAndWeekdaysExample() {
  return (
    <div className="row">
      <Field label="Fiscal year starts">{(id) => <Select id={id} defaultValue="1">{monthOptions().map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</Select>}</Field>
      <Field label="Digest day">{(id) => <Select id={id} defaultValue="1">{weekdayOptions().map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}</Select>}</Field>
      <Field label="Mí (Irish)">{(id) => <Select id={id}>{monthOptions("ga").map((m) => <option key={m.value}>{m.label}</option>)}</Select>}</Field>
    </div>
  );
}
```

## Hook

```ts
monthNames(locale?, "long" | "short") → 12 names
weekdayNames(locale?, style?, weekStartsOn = 1) → 7 names from Monday
monthOptions(locale?) → values "1"…"12"
weekdayOptions(locale?, weekStartsOn?) → values "0" (Sunday)…"6"
```
