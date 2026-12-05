# Select

Native select, restyled. Forwards its ref.

**Use it for:** Short lists (under about 10 options) where search is not needed.

**Use something else:** Combobox for long or searchable lists. Segmented for 2 to 4 visible options.

## Example

```tsx
import { Field, Select } from "@psbailey/tidewater";

export function SelectExample() {
  return (
    <Field label="Time zone">
      {(id) => (
        <Select id={id} defaultValue="Europe/Dublin">
          <option value="Europe/Dublin">Dublin (UTC+0)</option>
          <option value="Europe/Berlin">Berlin (UTC+1)</option>
        </Select>
      )}
    </Field>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `invalid` | `boolean` | – | Red border and aria-invalid. |
