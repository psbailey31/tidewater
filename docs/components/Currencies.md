# Currencies

Currencies with local names, codes and symbols.

## Example

```tsx
import { useState, useMemo } from "react";
import { Combobox, Field, currencyOptions } from "@psbailey/tidewater";

export function CurrenciesExample() {
  const options = useMemo(() => currencyOptions(), []);
  const [cur, setCur] = useState<string | null>("EUR");
  return <div style={{ maxWidth: 320 }}><Field label="Currency">{() => <Combobox label="Currency" options={options} value={cur} onChange={setCur} />}</Field></div>;
}
```

## Hook

```ts
currencyOptions({ locale?, all? }) → Option[]. 26 common currencies by default; all: true lists every ISO 4217 code the browser knows.
```
