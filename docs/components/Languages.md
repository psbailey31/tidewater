# Languages

Languages with their name in the reader's language and in the language itself.

## Example

```tsx
import { useState, useMemo } from "react";
import { Field, MultiSelect, languageOptions } from "@psbailey/tidewater";

export function LanguagesExample() {
  const options = useMemo(() => languageOptions(), []);
  const [langs, setLangs] = useState<string[]>(["en", "ga"]);
  return <div style={{ maxWidth: 380 }}><Field label="Languages">{() => <MultiSelect label="Languages" options={options} value={langs} onChange={setLangs} />}</Field></div>;
}
```

## Hook

```ts
languageOptions({ locale?, codes?, native = true }) → Option[]. Irish shows as "Irish" with "Gaeilge" beneath.
```
