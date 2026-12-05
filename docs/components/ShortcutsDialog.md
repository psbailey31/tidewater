# ShortcutsDialog

A Keyboard shortcuts dialog that fills itself from the useHotkey calls in your app.

**Use it for:** Add a third argument to useHotkey to describe the shortcut, and it appears in the dialog while its component is mounted. Shortcuts that your app handles itself are passed in shortcuts, grouped if you like. Write keys as Shift+? and write a sequence as G then I. The dialog opens and closes on the ? key unless the reader is typing in a field. Pass open and onOpenChange to control it yourself, for example from a Help menu.

**Use something else:** CommandPalette when people should search for actions rather than learn keys.

## Example

```tsx
import { useState } from "react";
import { ShortcutsDialog, useHotkey } from "@psbailey/tidewater";

export function ShortcutsDialogExample() {
  const [saved, setSaved] = useState(0);
  useHotkey("s", () => setSaved((n) => n + 1), "Save the document");
  useHotkey("k", () => {}, "Open the command palette");
  return (
    <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
      <p className="tw-sub">Press <kbd className="tw-kbd">?</kbd> anywhere outside a text box. Saved {saved} times with Ctrl or ⌘ + S.</p>
      <ShortcutsDialog shortcuts={[
        { keys: "G then I", description: "Go to the inbox", group: "Navigation" },
        { keys: "Shift+?", description: "Show this list", group: "Navigation" },
      ]} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onOpenChange` | `((open: boolean) => void)` | – | Called when the dialog asks to open or close. |
| `open` | `boolean` | – | Controls the dialog. Leave out to let it manage itself. |
| `shortcuts` | `ShortcutItem[]` | `[]` | More shortcuts to list, for keys the app handles itself. |
| `trigger` | `string \| false` | `?` | The key that toggles the dialog, or `false` for none. |

## Hook

```ts
useHotkey(key, fn, description?) registers Cmd/Ctrl + key. useRegisteredHotkeys() returns the described ones, for your own help screen.
```

## Keyboard and accessibility

- It is a modal dialog: focus moves in, Tab stays inside, Esc closes and focus returns to where it was.
- Each key is a real kbd element inside a definition list, so a screen reader reads the action and then its keys.
