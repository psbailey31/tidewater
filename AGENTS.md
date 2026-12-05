# Using Tidewater (`@psbailey/tidewater`) — notes for coding agents

This file is for AI coding tools working in a project that **uses** Tidewater. It ships inside the package at
`node_modules/@psbailey/tidewater/AGENTS.md`. Point your tool at it, or copy the rules below into the project's own `AGENTS.md`.

## Where to look before writing code

- `node_modules/@psbailey/tidewater/docs/llms.txt` lists every component with a one-line summary and a link to its page.
- `node_modules/@psbailey/tidewater/docs/components/<Name>.md` has a working example, the full props table and keyboard notes.
- `node_modules/@psbailey/tidewater/docs/components.json` has the same data as JSON: name, group, summary, imports, props with types and defaults, and the example code.
- `node_modules/@psbailey/tidewater/docs/llms-full.txt` is everything in one file, for tools that read a single document.

Check a component's page before using it. Don't guess prop names: the props table is generated from the TypeScript types.

## Setup (once per app)

```tsx
import "@psbailey/tidewater/style.css";
import { ThemeProvider } from "@psbailey/tidewater";

<ThemeProvider theme="system" accent="#2f5fd0">
  <App />
</ThemeProvider>
```

`ThemeProvider` must wrap everything. It hosts toasts (`useToast`), confirm dialogs (`useConfirm`), the popup layer and interface text. Without it, toasts, menus and popovers won't work.

## Rules

1. **Use kit components before writing your own.** Buttons, fields, menus, tables, charts, maps, layout (`AppShell`, `Stack`, `Grid`) and overlays all exist. Search `llms.txt` first.
2. **Colours come from CSS variables, never hex values in components:** `var(--text)`, `var(--muted)`, `var(--surface)`, `var(--surface-2)`, `var(--line)`, `var(--accent)`, `var(--ok)`, `var(--warn)`, `var(--bad)`, `var(--chart-1)` … `var(--chart-5)`. Then both themes (dusk and sand) work.
3. **Primary buttons are ink, not accent.** Use `variant="primary"` for the main action. The accent is for selection, focus, links and data. Use `variant="danger"` only for destructive actions.
4. **Status needs a shape as well as a colour.** Use `StatusChip`, `Badge` with `tone`, or `ToneIcon`, not a coloured dot alone.
5. **Every input needs a label.** Wrap fields in `<Field label="…">{(id) => <Input id={id} … />}</Field>`. Icon-only buttons use `IconButton` with a `label`.
6. **Popups:** use `Menu`, `Popover`, `Dropdown`, `Combobox` or `Tooltip`. They render in a portal and position themselves, so don't add `position: absolute` wrappers or `z-index` fixes.
7. **Tables:** `DataTable` for interactive data (sort, select, paging, inline edit, expandable rows, `cards` on phones). Columns are `{ key, header, render, sort?, compare?, edit?, exportValue? }`. `toCSV(rows, columns)` exports with the same columns.
8. **Maps are separate imports** so apps only load what they use:
   - `import world from "@psbailey/tidewater/maps/world"` for `<WorldMap variant="filled" shapes={world} />` (dot maps need nothing);
   - `import ie from "@psbailey/tidewater/maps/IE"` for `CountryMap`;
   - `import ieCounties from "@psbailey/tidewater/maps/regions/IE"` for `RegionMap`;
   - `import cities from "@psbailey/tidewater/maps/cities"` for `findCity`, `cityMarkers` and `cityOptions`.
9. **Formatting:** use `formatNumber`, `formatCurrency`, `formatPercent`, `formatRelative` and the others. Don't hand-roll `toFixed` strings. They follow the user's locale.
10. **Text:** sentence case for labels and headings. Monospace (`className="tw-mono"`) is for IDs, times and code, never for labels.
11. **Don't import from `dist/` paths or deep files.** Everything public comes from `@psbailey/tidewater` or the `maps/*` entry points.

## Common patterns

```tsx
// Confirm before a destructive action
const confirm = useConfirm();
if (await confirm({ title: "Delete workflow?", danger: true, confirmLabel: "Delete" })) remove(id);

// Undo instead of confirm, for one-at-a-time deletes
const undoable = useUndoToast();
undoable("Deleted Nightly sync", { apply: hide, undo: show, commit: () => api.delete(id) });

// Charts describe themselves: summary shows the generated sentence under the chart
<LineChart data={runs} labels={days} title="Runs per day" summary />

// Rearrangeable dashboard that remembers its layout
const [layout, setLayout, reset] = useDashboardLayout("home", DEFAULT_LAYOUT);
<DashboardGrid widgets={widgets} layout={layout} onLayoutChange={setLayout} editable={editing} />
```

## Working on Tidewater itself

That's a different job: see `README.md` ("Work on the library"). Run `npm test`, `npm run docs` and `npm run build:lib` before committing.
