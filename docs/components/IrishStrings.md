# IrishStrings

Irish (ga-IE) interface text, ready to pass to StringsProvider or ThemeProvider.

**Use it for:** Apps for Irish-speaking users. stringsGA covers the everyday strings: fields, dialogs, tables, calendars, the form components and the Irish inputs. Anything it leaves out falls back to English. Pair it with locale="ga-IE" on date and number components so month and weekday names are Irish too. The translation has not been reviewed by a native speaker, so have one check it before you ship, and correct it with a partial object of your own.

**Use something else:** StringsProvider with your own partial object for any other language.

## Example

```tsx
import { useState } from "react";
import { DatePicker, EircodeInput, StringsProvider, stringsGA } from "@psbailey/tidewater";

export function IrishStringsExample() {
  const [irish, setIrish] = useState(true);
  const [date, setDate] = useState<Date | null>(null);
  const [code, setCode] = useState("");
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 360 }}>
      <label className="tw-sub"><input type="checkbox" checked={irish} onChange={(e) => setIrish(e.target.checked)} /> Gaeilge</label>
      <StringsProvider strings={irish ? stringsGA : undefined}>
        <EircodeInput value={code} onChange={(v) => setCode(v)} required />
        <DatePicker value={date} onChange={setDate} locale={irish ? "ga-IE" : "en-IE"} label="Dáta" />
      </StringsProvider>
    </div>
  );
}
```

## Keyboard and accessibility

- Set lang="ga" on the page or on the section that uses it, so screen readers pick the right voice.
