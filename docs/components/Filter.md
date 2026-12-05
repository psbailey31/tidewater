# Filter

A compact select for filter bars above tables.

## Example

```tsx
import { useState } from "react";
import { Filter } from "@psbailey/tidewater";

export function FilterExample() {
  const [folder, setFolder] = useState("All folders");
  return <Filter label="Folder" value={folder} onChange={setFolder} options={["All folders", "Finance", "People ops"]} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `onChange` (required) | `(v: string) => void` | – | Called with the new value. |
| `options` (required) | `string[]` | – | The choices to offer. |
| `value` (required) | `string` | – | Current value (controlled). |
