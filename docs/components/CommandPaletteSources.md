# CommandPaletteSources

CommandPalette with searches that run on the server and a list of recent commands.

**Use it for:** sources: { id, group?, search(query, signal), minLength?, debounce? }[]. Results appear under the local commands once the person pauses typing (250 ms; 2 characters). Keep the array stable (useMemo), since a new array restarts the search. recentKey saves the ids of commands people run and lists them under Recent while the box is empty; only commands still in commands, or returned by a source in this visit, can be listed.

## Example

```tsx
import { useState, useMemo } from "react";
import { Button, CommandPalette, useHotkey } from "@psbailey/tidewater";
import type { Command } from "@psbailey/tidewater";

export function CommandPaletteSourcesExample() {
  const [open, setOpen] = useState(false);
  useHotkey("u", () => setOpen(true)); // Cmd/Ctrl+U here, to keep clear of the other palette example
  const commands: Command[] = [{ id: "new", label: "New workflow", group: "Actions", run: () => {} }, { id: "settings", label: "Open settings", group: "Actions", run: () => {} }];
  // A source runs after the person stops typing. `signal` cancels it when they keep typing.
  const sources = useMemo(() => [{
    id: "people", group: "People",
    search: async (q: string, signal: AbortSignal) => {
      await new Promise((r) => setTimeout(r, 300));
      if (signal.aborted) return [];
      return ["Aoife Byrne", "Cian Murphy", "Niamh Kelly", "Oisín Walsh"].filter((n) => n.toLowerCase().includes(q.toLowerCase())).map((n) => ({ id: `person-${n}`, label: n, hint: "Profile", run: () => {} }));
    },
  }], []);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open palette (Ctrl/⌘ U)</Button>
      <CommandPalette open={open} onClose={() => setOpen(false)} commands={commands} sources={sources} recentKey="docs-palette-recent" />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `commands` (required) | `Command[]` | – | { id, label, run, group?, hint?, keywords?, icon? }[] |
| `onClose` (required) | `() => void` | – | Called on Esc, outside click or the close button. |
| `open` (required) | `boolean` | – | Whether it is shown. |
| `maxRecent` | `number` | `5` | How many recent commands to show. Default 5. |
| `placeholder` | `string` | – | Text shown while empty. |
| `recentKey` | `string` | – | localStorage key. When set, the commands people run are remembered and shown under "Recent" while the box is empty. Only commands still present in `commands` (or returned by a source in this visit) can be shown. |
| `sources` | `CommandSource[]` | `[]` | Searches that run on the server (people, documents, tickets) as the person types. Results appear under the local commands. |

## Keyboard and accessibility

- "Searching…" is announced while a source loads, and a failed source says some results could not be loaded rather than failing silently.
