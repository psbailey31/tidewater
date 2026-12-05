# DiffViewer

Two texts or two JSON values compared line by line, in one column or side by side.

**Use it for:** Showing what changed in a config, a document or an API payload. Strings are compared as text. Any other value is compared as JSON with its keys sorted, so a reordered object is not reported as a change. Unchanged stretches fold into a button that shows them. When a line is replaced, the part that changed inside it is marked. The reader can switch between unified and split.

**Use something else:** Timeline for a history of events. Two JsonViewers when the reader needs to browse rather than compare.

## Example

```tsx
import { DiffViewer } from "@psbailey/tidewater";

export function DiffViewerExample() {
  const before = { name: "tidewater", version: "0.14.0", scripts: { dev: "vite", build: "tsc && vite build" }, license: "MIT" };
  const after = { name: "tidewater", version: "0.15.0", scripts: { dev: "vite --host", build: "tsc && vite build", test: "vitest run" }, license: "MIT" };
  const oldText = ["Dear Aoife,", "", "Your order has shipped.", "It should arrive on Tuesday.", "", "Thanks,", "The shop"].join("\n");
  const newText = ["Dear Aoife,", "", "Your order has shipped.", "It should arrive on Wednesday.", "Track it with the link below.", "", "Thanks,", "The shop"].join("\n");
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <DiffViewer before={before} after={after} beforeLabel="package.json (old)" afterLabel="package.json (new)" label="package.json changes" />
      <DiffViewer before={oldText} after={newText} view="split" label="Email changes" />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `after` (required) | `unknown` | – | The new text, or any value to compare as JSON. |
| `before` (required) | `unknown` | – | The old text, or any value to compare as JSON. |
| `afterLabel` | `string` | `After` |  |
| `beforeLabel` | `string` | `Before` |  |
| `context` | `number` | `3` | Unchanged lines kept around each change. The rest fold into a "show lines" button. |
| `label` | `string` | `Differences` | Accessible name. |
| `view` | `"unified" \| "split"` | `unified` | "unified" is one column; "split" puts old and new side by side. The reader can switch. |

## Keyboard and accessibility

- Added and removed lines carry a + or − sign and hidden text saying Added or Removed, so the change does not rely on colour.
- Line numbers and signs cannot be selected, so copying a diff copies only the text.
- The unified and split switch is a radio group.
