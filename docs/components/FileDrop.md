# FileDrop

Drop zone with a browse button and a removable file list.

## Example

```tsx
import { useState } from "react";
import { FileDrop } from "@psbailey/tidewater";

export function FileDropExample() {
  const [files, setFiles] = useState<File[]>([]);
  return <FileDrop files={files} onChange={setFiles} accept=".csv,application/pdf" maxSize={5 * 1024 * 1024} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `files` (required) | `File[]` | – | Files added so far (controlled). |
| `onChange` (required) | `(f: File[]) => void` | – | Called with the new value. |
| `accept` | `string` | – | Same format as the input accept attribute: .csv,application/pdf,image/* |
| `hint` | `string` | – | Help text. |
| `maxSize` | `number` | – | Bytes. Larger files are refused with a message. |
| `multiple` | `boolean` | `true` | Set false to keep only one file. |

## Keyboard and accessibility

- The browse button is a real button, so keyboard users never need to drag.
