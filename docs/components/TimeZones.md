# TimeZones

Every IANA time zone the browser knows, each with its UTC offset and current time.

**Use it for:** Schedules and user settings. sort: "offset" orders west to east, which is easier to scan.

## Example

```tsx
import { useState, useMemo } from "react";
import { Combobox, Field, localTimeZone, timeZoneOptions } from "@psbailey/tidewater";

export function TimeZonesExample() {
  const options = useMemo(() => timeZoneOptions({ sort: "offset" }), []);
  const [zone, setZone] = useState<string | null>(localTimeZone());
  return (
    <div style={{ maxWidth: 380 }}>
      <Field label="Time zone" hint={`${options.length} zones from the browser, sorted west to east`}>
        {() => <Combobox label="Time zone" options={options} value={zone} onChange={setZone} />}
      </Field>
    </div>
  );
}
```

## Hook

```ts
timeZoneOptions({ sort?: "name" | "offset", locale? }) → Option[]
localTimeZone() → "Europe/Dublin"
timeZoneOffset(zone, at?) → minutes from UTC (changes with daylight saving)
```
