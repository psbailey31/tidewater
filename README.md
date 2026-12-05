# Tidewater

A React + TypeScript component library for dashboards. Dark (`dusk`) and light (`sand`) themes, a swappable accent colour, and SVG charts with no chart dependency. React 18+ is a peer dependency; nothing else is pulled in.

## Install in another project

The package is `@psbailey/tidewater` on the Gitea npm registry. Tell npm where the `@psbailey` scope lives, once per project, in its `.npmrc`:

```ini
# On this Mac
@psbailey:registry=http://localhost:8000/api/packages/admin/npm/
# From anywhere else
# @psbailey:registry=https://git.psbailey.uk/api/packages/admin/npm/
```

```bash
npm install @psbailey/tidewater
npm update @psbailey/tidewater      # pick up a new release
```

The package is private to your Gitea, so add a read token on machines that are not signed in:
`//git.psbailey.uk/api/packages/admin/npm/:_authToken=<token>` in the user's `~/.npmrc` (not the project's).

While working on the library itself you can also link the folder: `npm install /Users/home/dashkit`. Keep `"skipLibCheck": true` in that app's tsconfig (the Vite default), or TypeScript sees two copies of React's types through the symlink.

## Release a new version

```bash
npm version minor          # or patch / major: bumps package.json and tags the commit
npm run release            # tests, builds, publishes to Gitea
git push && git push --tags
```

`npm run release -- --dry` shows what would be published. The script reads the token from `$GITEA_TOKEN`, or `giteaPackageToken` (then `giteaToken`) in `~/.portal/config.json`. The token needs the **write:package** scope. It writes it to a temporary npmrc and deletes it afterwards. Record changes in `CHANGELOG.md`.

## Use

```tsx
import "@psbailey/tidewater/style.css";
import { ThemeProvider, Button, StatusChip, useToast } from "@psbailey/tidewater";

export function App() {
  return (
    <ThemeProvider theme="dusk" accent="#b9c6ff" fullHeight>
      <Toolbar />
    </ThemeProvider>
  );
}

function Toolbar() {
  const toast = useToast();
  return (
    <>
      <StatusChip status="running" />
      <Button variant="primary" onClick={() => toast("Saved")}>Save</Button>
    </>
  );
}
```

`ThemeProvider` sets the theme, the accent and base styles, and provides toasts. `useTheme()` reads and switches theme and accent at runtime.

## Theming

```tsx
<ThemeProvider theme="system" accent="#2f9e7e" radius="small" density="compact">
```

- `theme`: `dusk`, `sand` or `system`.
- `accent`: used for selection, focus, links and charts. Primary buttons use **ink**, the strongest neutral, so the accent is never the loudest thing on screen. Text on accent fills switches between black and white for contrast.
- `radius`: `none`, `small`, `medium`, `large`. Radius is set by role (chip 4, control 7, panel 10, floating 10, modal 14) and this scales them together.
- `density`: `comfortable` or `compact` (control height and table rows).
- `font` and `displayFont`: CSS font-family stacks for body text and headings. Load the font yourself.

The **ThemeBuilder** usage page (`#usage/ThemeBuilder`) lets you try accents, corners, density and typefaces on real components and copy the result.

Every component reads CSS variables in `src/lib/tokens.css`, so you can also override them on any element:

```css
.my-brand {
  --font-body: "Your Text Face", sans-serif;
  --font-display: "Your Heading Face", serif;
  --accent: #ff7a59;
}
```

The library ships no web fonts. It uses the system UI face until you set `--font-body` and `--font-display`. Choosing a typeface is the quickest way to make it look like your product.

### Design rules the components follow

- Panels sit flat with a border. Only menus, popovers, toasts and modals get shadows.
- Labels are in sentence case. Monospace is for data such as IDs and times (`.tw-mono`), never for labels.
- Status uses shape as well as colour (StatusChip marks, RunBars heights, tone icons), so it reads without colour.
- Toasts and banners show tone with an icon and a tinted ground, not a coloured edge stripe.
- Motion eases out with no overshoot, only animates things that open, close or move, and turns off for reduced motion.

## Components

| Group | Components |
|---|---|
| Layout | `DashboardGrid` (drag, resize, keyboard, CSV/PNG per widget) with `useDashboardLayout` |
| Places and time | `findCity`, `searchCities`, `nearestCity`, `cityOptions`, `cityMarkers` (from `@psbailey/tidewater/maps/cities`), `WorldClock`, `zoneOffset`, `isDaylight` |
| Setup | `ThemeProvider`, `ThemeBuilder`, `useTheme`, `useToast`, `useHotkey`, `useMediaQuery`, `useLocalStorage`, `useClipboard`, `usePolling`, `useDebounced` |
| Actions | `Button` (primary, default, accent, soft, ghost, danger; sm, md, lg; loading; icons; block), `IconButton` |
| Forms | `Field`, `Input`, `SearchInput`, `Textarea`, `Select`, `Checkbox` (incl. indeterminate), `RadioGroup`, `Switch`, `Slider`, `Segmented`, `ChoiceCard`, `Filter` |
| Icons | 145 icons; `color`, `filled`, hover `animate` and `loop` |
| Display | `MediaPlayer`, `MediaPlaylist`, `Card`, `Badge`, `StatusChip`, `Tag`, `Avatar`, `AvatarGroup`, `Kbd`, `Divider`, `StatTile`, `RunBars`, `PageTitle`, `Head` |
| Feedback | `Banner`, toasts, `useUndoToast`, `NotificationCenter`, `Progress`, `Spinner`, `Skeleton`, `EmptyState`, `ErrorState`, `Tooltip` |
| Navigation | `Navbar`, `Sidebar`, `NavGroup`, `NavItem`, `Tabs`, `Breadcrumb`, `Pagination`, `Stepper`, `Tree`, `Dropdown` |
| Overlays | `Menu`, `Popover`, `Modal`, `Drawer`, `CommandPalette` |
| Data | `DataTable` (sort, select, compact, loading, empty, expandable rows, inline edit, sticky first column, cards on phones, multi-column sort, resizable and reorderable columns, groups with subtotals and totals, bulk-action bar, `virtual` rows), `SavedViews` / `useSavedViews`, `toCSV`, `downloadCSV`, `TableHeader`, `Table`, `Feed` |
| Planning | `KanbanBoard`, `SortableList`, `Checklist`, `Tour`, `EventCalendar`, `Gantt` (drag and keyboard moves, announced to screen readers) |
| Ops | `CronBuilder` (reads the schedule in words), `PipelineGraph`, `UptimeBar`, `SloBurnDown`, `IncidentTimeline` |
| Dev tools | `JsonViewer`, `DiffViewer`, `LogViewer`, `ShortcutsDialog` (fills itself from `useHotkey(key, fn, description)`), `QRCode` (no dependencies) |
| Small parts | `Countdown`, `Stopwatch`, `StarRating`, `ColorPicker`, `SignaturePad`, `ImageGallery` |
| Extensions | `cluster` and `legend="numbers"` on maps, `PlaceSearch`, `MapBreadcrumbs`, `WidgetPicker`, `LayoutTabs`, `AvatarUpload`, `useBrowserNotifications`; `MediaPlayer` waveform, thumbnails and transcript; `CommandPalette` sources and recents |
| Forms and local | `FormWizard`, `RepeatableRows`, `AutosaveIndicator`, `EircodeInput`, `IbanInput`, `BicInput`, `VatInput`, `PhoneInput`, `AddressForm`, `stringsGA` |
| Formatting | `formatNumber`, `formatCompact`, `formatCurrency`, `formatPercent`, `formatDelta`, `formatBytes`, `formatDuration`, `formatRelative`, `formatDate`, `formatDateRange`, `formatList` |
| Maps | `WorldMap` (with `night` shading), `CountryMap`, `RegionMap` with markers, bubbles, `lines` (great-circle routes with distances) and `zoomable`; `distanceKm`, `formatDistance`, `bearing`, `greatCircle`, `routeKm` |
| Live data | `ChartGroup` (linked hover, shared markers, one date range) with `RangeSelect`, `useLiveData`, `Freshness`, `AnimatedNumber`; charts glide to new data |
| Chart extras | Drag to zoom (`times`, `onZoom`; inside a `ChartGroup` it sets the range), `thresholds` limit lines, `axis: "right"` second y-axis, `legend` that hides series, `StackedAreaChart` |
| More charts | `ScatterChart`, `BubbleChart`, `Histogram`, `WaterfallChart`, `HeatGrid` (weekday by hour), `RadarChart`, `BulletChart`, `Treemap`, `CandlestickChart` |
| Charts | Every chart has a generated summary (`summary` shows it; `describeSeries` for your own), `FunnelChart`, `SankeyChart`, `TideChart`, `HalftoneChart`, `RidgelineChart`, `BarChart`, `AreaChart`, `LineChart`, `Donut`, `Sparkline`, `Legend` |

Overlays close with Esc or an outside click. `Menu` and `CommandPalette` work with the arrow keys and Enter. Motion is turned off when the OS asks for reduced motion.

## For AI coding tools

The package ships `AGENTS.md` (setup, rules and common patterns) and, in `docs/`, `llms.txt` (an index), `llms-full.txt` (everything in one file) and `components.json` (each component's summary, imports, props and example). In a project that uses Tidewater, point your coding tool at `node_modules/@psbailey/tidewater/AGENTS.md`. `npm run docs` regenerates them.

## Usage docs

Every component has a usage page: when to use it, a working example with copyable code, a props table and keyboard notes.

- **In the browser:** `npm run dev`, then **Usage docs** in the sidebar. Link to a component with `#usage/Combobox`.
- **As Markdown:** [`docs/README.md`](docs/README.md) indexes one file per component in `docs/components/`. These read well on Gitea and in AI coding tools.

The props tables come from the TypeScript types (`react-docgen-typescript`), so types and defaults stay correct. The prose and prop descriptions live in `src/docs/meta-*.json`. Examples live in `src/docs/examples/`, between `// #region Name` markers; the page renders them and shows the same text as code.

After changing a component or its notes, run `npm run docs` to regenerate `src/docs/props.json` and the Markdown.

## Data sets, map and illustrations

Ready-made options for `Select`, `Combobox` and `MultiSelect`, with names in the user's language from the browser's `Intl` data:
`countryOptions()`, `regionOptions("IE")`, `timeZoneOptions({ sort: "offset" })`, `currencyOptions()`, `languageOptions()`, `monthOptions()`, `weekdayOptions()`.
`Flag` shows flag emoji, or images when given a URL template.

Maps use Natural Earth data (public domain). Regenerate countries with `npm run docs:geo`, and regions with `node scripts/gen-regions.mjs <admin1.geojson>` (download link in the script).

```tsx
import world from "@psbailey/tidewater/maps/world";   // only needed for variant="filled"
import ie from "@psbailey/tidewater/maps/IE";         // any ISO alpha-2 code

<WorldMap variant="filled" shapes={world} groups={[{ label: "Customers", countries: ["IE", "GB"] }]} colors={{ FR: "var(--warn)" }} />
<CountryMap shape={ie} variant="dots" markers={[{ lat: 53.35, lon: -6.26, label: "Dublin" }]} />

// States, provinces, counties: import one country, or load on demand for drill-down
import ieCounties from "@psbailey/tidewater/maps/regions/IE";
<RegionMap shape={ieCounties} values={{ D: 42, CO: 18 }} />
const usStates = await loadRegionShape("US");

// Routes, bubbles and zoom work on all three maps
<WorldMap zoomable lines={[{ from: dublin, to: newYork, showDistance: true }]} markers={[{ ...dublin, label: "Dublin", value: 4210 }]} />
```
 `Illustration` has nine spot pictures for empty, error and success states.

## Tests

```bash
npm test            # Vitest + Testing Library in jsdom
npm run test:watch
```

The tests cover keyboard and focus behaviour (Modal, Menu, Tabs, Combobox, Calendar, NumberInput, OtpInput), DataTable sorting, paging and selection, confirm(), strings, data sets, the world map, that popups escape clipping containers, and that every docs page has an example.

## Work on the library

```bash
npm run dev        # docs + example screens at http://127.0.0.1:5173
npm run build:lib  # dist/index.js (entry), dist/lib/*.js (one file per module), dist/maps/*.js, dist/style.css, dist/types
```

The library source is `src/lib/`. Everything else in `src/` is the docs page and example screens, which are not published.

The build keeps one output file per source module so apps' bundlers can drop what they don't import: an app that uses only `Button` adds about 1 KB. Keep modules free of top-level side effects (no work at import time) so this keeps working.
