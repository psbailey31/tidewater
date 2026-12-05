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
6. **Icons:** colour them with `color="ok" | "warn" | "bad" | "accent" | "muted"` (these follow the theme) rather than inline styles, and use `filled` for a selected state. `animate` gives a hover motion; keep it for controls people act on, not every icon on the page. Use `loop` only while something is actually in progress. Check names in `docs/components/Icon.md` or `iconNames`. Don't import another icon set alongside these.
7. **Avatars:** pass `status` for presence and `shape="square"` for teams and organisations. A missing or broken `src` falls back to initials, so no placeholder image is needed.
8. **Popups:** use `Menu`, `Popover`, `Dropdown`, `Combobox` or `Tooltip`. They render in a portal and position themselves, so don't add `position: absolute` wrappers or `z-index` fixes.
9. **Tables:** `DataTable` for interactive data (sort, select, paging, inline edit, expandable rows, `cards` on phones). Columns are `{ key, header, render, sort?, compare?, edit?, exportValue?, total? }`. `toCSV(rows, columns)` exports with the same columns. More options, all optional:
   - `multiSort` (Shift+click adds a column; use `sorts`/`onSortsChange`), `resizable` and `reorderable` (keep `columnWidths` and `columnOrder` in your own state if they should be saved), `groupBy` with `total` on columns and `showTotals`, and `bulkActions` for a bar over selected rows.
   - `virtual` (with `height`, `rowHeight`) for thousands of rows. It ignores `pageSize` and `expandable`, so don't combine them.
   - Group subtotals cover the whole group, including rows on other pages. Don't use `groupBy` with `pageSize` unless repeated group headers are acceptable.
   - Saved setups: put everything that defines the view (sorts, hidden columns, order, widths, search) in one object, pass it to `<SavedViews current={…} onApply={…} {...useSavedViews("key")} />`, and apply it back to the table props.
10. **Boards and planning:** `KanbanBoard` and `SortableList` are controlled: keep the data in state and set it from `onChange`. Give every item a stable `itemKey` and a text `itemLabel`. Mouse drag does not work on touch, so add a "Move to…" menu using `moveCard` if phones matter. `Tour` targets are CSS selectors; save "seen" with `useLocalStorage`. `Gantt` end dates are inclusive and must be midnight dates; it is read-only unless `onChange` is passed.

11. **Ops:** `CronBuilder` is controlled and passes on invalid expressions while the user types, so check `parseCron(value).ok` before saving. It uses the local time zone and standard five-field cron (no seconds, no `L`, `W` or `#`). `SloBurnDown` takes one `{ total, bad }` per elapsed day, not cumulative numbers. `PipelineGraph` steps need unique ids and `deps` must name other step ids.
10. **Maps are separate imports** so apps only load what they use:
   - `import world from "@psbailey/tidewater/maps/world"` for `<WorldMap variant="filled" shapes={world} />` (dot maps need nothing);
   - `import ie from "@psbailey/tidewater/maps/IE"` for `CountryMap`;
   - `import ieCounties from "@psbailey/tidewater/maps/regions/IE"` for `RegionMap`;
   - `import cities from "@psbailey/tidewater/maps/cities"` for `findCity`, `cityMarkers` and `cityOptions`.
11. **Formatting:** use `formatNumber`, `formatCurrency`, `formatPercent`, `formatRelative` and the others. Don't hand-roll `toFixed` strings. They follow the user's locale.
12. **Text:** sentence case for labels and headings. Monospace (`className="tw-mono"`) is for IDs, times and code, never for labels.
13. **Don't import from `dist/` paths or deep files.** Everything public comes from `@psbailey/tidewater` or the `maps/*` entry points.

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

// Charts that hover together, share markers and one date range
const [range, setRange] = useState(() => rangeFromPreset("7d"));
<ChartGroup range={range} onRangeChange={setRange} markers={[{ at: "Tue", label: "Deploy v2.3" }]}>
  <RangeSelect custom />
  <LineChart data={runs} pointLabels={days} title="Runs" />
  <BarChart data={failed} pointLabels={days} title="Failed runs" />
</ChartGroup>

// Data that refreshes, with freshness shown and numbers that count up
const live = useLiveData((signal) => fetch("/api/queue", { signal }).then((r) => r.json()), { interval: 30000 });
<Freshness updatedAt={live.updatedAt} refreshing={live.refreshing} onRefresh={live.refresh} error={live.error?.message} />
<AnimatedNumber value={live.data?.depth ?? 0} />

// Rearrangeable dashboard that remembers its layout
const [layout, setLayout, reset] = useDashboardLayout("home", DEFAULT_LAYOUT);
<DashboardGrid widgets={widgets} layout={layout} onLayoutChange={setLayout} editable={editing} />

// Dev tools: describe a hotkey and it is listed in the shortcuts dialog (opens on ?)
useHotkey("s", save, "Save the document");
<ShortcutsDialog />
<JsonViewer data={payload} />
<DiffViewer before={oldConfig} after={newConfig} />   // strings: text diff; other values: JSON, keys sorted
<LogViewer lines={lines} height={320} />              // lines: string[] or { text, level?, time? }[]
<QRCode value={url} size={160} />                     // up to ~200 characters; throws when longer
<StarRating value={n} onChange={setN} allowHalf />
<SignaturePad onChange={setSignature} />              // offer a typed-name field as well
// Maps: <WorldMap markers={many} cluster zoomable />; keep CommandPalette `sources` in useMemo (a new array restarts the search).
// MediaPlayer `waveform` decodes the whole file in the browser: use `peaks` from the server for long audio. DashboardGrid widget content renders twice when opened full screen.
// Forms: give every input in a FormWizard step name={key} matching the key its validate returns, or focus cannot find it.
// EircodeInput, IbanInput and the other local inputs check format only; confirm VAT registration server-side (VIES).
<StringsProvider strings={stringsGA}>...</StringsProvider> // Irish text; also set locale="ga-IE" on date components
```

## Working on Tidewater itself

That's a different job: see `README.md` ("Work on the library"). Run `npm test`, `npm run docs` and `npm run build:lib` before committing.
