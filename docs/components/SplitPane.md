# SplitPane

Two panels with a draggable divider, such as a list and its detail.

## Example

```tsx
import { SplitPane } from "@psbailey/tidewater";

export function SplitPaneExample() {
  return (
    <div className="doc-frame" style={{ height: 220 }}>
      <SplitPane defaultSize={35} label="Resize list and detail">
        <div style={{ padding: 14 }}>Run list</div>
        <div style={{ padding: 14 }}>Run detail. Drag the line, or focus it and use the arrow keys.</div>
      </SplitPane>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultSize` | `number` | `50` | First panel's starting size in percent. |
| `direction` | `"horizontal" \| "vertical"` | `horizontal` |  |
| `label` | `string` | – | Accessible name. |
| `max` | `number` | `85` | Largest first panel, in percent. |
| `min` | `number` | `15` | Smallest first panel, in percent. |
| `onResize` | `((size: number) => void)` | – |  |

## Keyboard and accessibility

- The divider is a focusable separator. Arrow keys move it 2%, Home and End jump to the limits.
