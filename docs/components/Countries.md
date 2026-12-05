# Countries

Every ISO country as select options, with names in the user's language and flags.

**Use it for:** Country pickers, address forms and filters. Pass a locale to force a language.

## Example

```tsx
import { useState, useMemo } from "react";
import { Combobox, Field, Flag, countryName, countryOptions } from "@psbailey/tidewater";

export function CountriesExample() {
  const options = useMemo(() => countryOptions(), []);
  const [country, setCountry] = useState<string | null>("IE");
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 360 }}>
      <Field label="Country">{() => <Combobox label="Country" options={options} value={country} onChange={setCountry} />}</Field>
      {country && <span className="row"><Flag code={country} size={20} /> {countryName(country)} · {countryName(country, "ga")} · {countryName(country, "ja")}</span>}
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `code` (required) | `string` | – | ISO 3166-1 alpha-2, such as IE. |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `size` | `number` | `16` | Height in pixels. |
| `src` | `string` | – | Image URL template with {code} or {CODE}. Without it the emoji is used. |

## Hook

```ts
countryOptions({ locale?, flags = true, codes? }) → Option[]
countryName(code, locale?) → "Ireland"
flagEmoji(code) → "🇮🇪"
COUNTRY_CODES → ["AD", "AE", …] (249 codes)
```

## Keyboard and accessibility

- Flag has the country's name as its accessible label.
- Windows does not draw flag emoji; it shows the two letters. Pass src to Flag to use images, for example "https://flagcdn.com/{code}.svg" or files from the MIT-licensed flag-icons package.
