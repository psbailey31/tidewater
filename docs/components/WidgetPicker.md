# WidgetPicker

An "Add widget" button that opens a list of widgets to put on a dashboard.

**Use it for:** With DashboardGrid when people choose their own widgets. You hold the list of shown ids; onAdd gives the id chosen, and DashboardGrid places a widget it has no position for below the others. Already-added widgets are shown as Added unless allowDuplicates is set.

## Example

```tsx
import { useState } from "react";
import { DashboardGrid, Sparkline, WidgetPicker } from "@psbailey/tidewater";

export function WidgetPickerExample() {
  const catalog = [
    { id: "runs", title: "Runs", description: "Runs per day", preview: <Sparkline data={[3, 5, 4, 8, 6, 9, 12]} /> },
    { id: "errors", title: "Errors", description: "Failures in the last week", preview: <Sparkline data={[4, 3, 6, 2, 1, 2, 1]} /> },
    { id: "latency", title: "Latency", description: "p95 response time", preview: <Sparkline data={[9, 8, 8, 9, 7, 7, 6]} /> },
  ];
  const [ids, setIds] = useState(["runs"]);
  const widgets = ids.map((id) => ({ id, title: catalog.find((c) => c.id === id)!.title, content: <div style={{ padding: 12 }}>{catalog.find((c) => c.id === id)!.preview}</div>, defaultSize: { w: 6, h: 2 } }));
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div><WidgetPicker catalog={catalog} added={ids} onAdd={(id) => setIds((l) => [...l, id])} /></div>
      <DashboardGrid widgets={widgets} editable onRemove={(id) => setIds((l) => l.filter((x) => x !== id))} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `catalog` (required) | `WidgetChoice[]` | – |  |
| `onAdd` (required) | `(id: string) => void` | – |  |
| `added` | `string[]` | `[]` | Ids of the widgets already shown. |
| `allowDuplicates` | `boolean` | `false` |  |
| `label` | `string` | `Add widget` | Accessible name. |
| `title` | `string` | `Add a widget` | Heading text. |

## Keyboard and accessibility

- Opens in a dialog with focus trapped and Esc to close. Each button says which widget it adds.
