# CronBuilder

Build a cron schedule from presets or its five fields, and read it back in words with the next run times.

**Use it for:** Scheduled jobs, reports and backups where the user should not have to remember cron syntax. It is controlled: keep the expression in state. The expression is passed on while the user types, even when invalid, so check parseCron(value).ok before saving.

**Use something else:** DatePicker or TimeInput when something runs once. Select when only a fixed list of schedules is allowed.

## Example

```tsx
import { useState } from "react";
import { CronBuilder, parseCron } from "@psbailey/tidewater";

export function CronBuilderExample() {
  const [cron, setCron] = useState("*/15 9-17 * * 1-5");
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <CronBuilder value={cron} onChange={setCron} label="Report schedule" />
      <span className="tw-sub">{parseCron(cron).ok ? "Valid, ready to save." : "Fix the expression before saving."}</span>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(value: string) => void` | – | Called with the new expression on every edit. |
| `value` (required) | `string` | – | The cron expression, for example “0 9 * * 1-5”. |
| `label` | `string` | `Schedule` | Accessible name. |
| `now` | `Date` | – | The time upcoming runs are counted from. Mainly for tests. |
| `presets` | `{ label: string; value: string; }[]` | `[   { label: "Every 5 minutes", value: "*/5 * * * *" },   { label: "Hourly", value: "0 * * * *" },   { label: "Daily at 09:00", value: "0 9 * * *" },   { label: "Weekdays at 09:00", value: "0 9 * * 1-5" },   { label: "Weekly on Monday", value: "0 9 * * 1" },   { label: "Monthly on the 1st", value: "0 9 1 * *" }, ]` | Buttons that fill in a whole expression. Pass [] for none. |
| `runs` | `number` | `3` | How many upcoming run times to list. 0 hides the list. |

## Keyboard and accessibility

- Each field has a visible label and the expression box is described by the sentence below it.
- The sentence is a live region, so a screen reader hears the schedule change as the user types.
- An invalid expression sets aria-invalid on the inputs and the sentence says what is wrong.
