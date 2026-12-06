# Changelog

All notable changes to `@psbailey/tidewater`. Versions follow [semver](https://semver.org); before 1.0, a minor version can change APIs.

## Unreleased

### Changed
- **TideChart** has a new look, drawn like a tide gauge. Each column is a stack of level marks that get stronger towards the top, standing in a faint post. A dashed waterline joins the column tops, and the marks are reflected below the baseline. It now has value labels on the left like the other charts (`yAxis={false}` hides them). The props are unchanged.

### Added
- A live docs site on GitHub Pages, rebuilt on every push to `main`.
- Showcase designs built only from Tidewater: an admin dashboard, a documentation site, a status page and a project board.

## 0.19.0 — 2026-12-05

### Added
- **Ops.** `CronBuilder` builds a five-field cron expression from presets or fields and reads it back in words with the next run times. `parseCron`, `describeCron` and `nextCronRuns` are exported. `PipelineGraph` draws run steps as boxes joined by arrows, with status by shape. `UptimeBar` shows one segment per day with a total (`uptimePercent`). `SloBurnDown` charts an error budget with an even-burn guide and a projection. `IncidentTimeline` lists incidents with their updates.
- 5 new docs pages (group "Ops"), 24 new tests.

## 0.18.0 — 2026-12-05

### Added
- **Maps.** `cluster` on `WorldMap`, `CountryMap` and `RegionMap` merges nearby markers into numbered circles that split as the map zooms (`onClusterSelect`, `clusterMarkers`). `legend="numbers"` and `MapScale` write the number range of each shade. `PlaceSearch` searches the `cities` data set. `useMapDrill` and `MapBreadcrumbs` give drill-down maps a trail. `flow` on a map line animates its direction.
- **MediaPlayer.** `waveform` / `peaks` for audio, `thumbnails` (sprite sheet) on the seek bar, and `transcript` that follows playback and seeks on click. `TranscriptPanel`, `computePeaks` and `activeCue` are exported.
- **DashboardGrid.** `WidgetPicker` ("Add widget"), `useLayoutTabs` with `LayoutTabs` (saved layouts as tabs), and a "Full screen" item in each widget menu (`fullscreen={false}` hides it).
- **CommandPalette.** `sources` for async searches (debounced, cancelled with an `AbortSignal`) and `recentKey` for a Recent group.
- **NotificationCenter.** `groupBy="day" | "group"` with an item `group` field. `useBrowserNotifications` for desktop alerts.
- **AvatarUpload.** Choose, move, zoom and crop a photo to a Blob. The crop maths (`clampCrop`, `zoomCrop`, `cropSource`) is exported.
- 13 new docs pages, 24 new tests.

- Clusters work on solid and dotted maps, and with bubble markers: a cluster of valued markers is one bubble sized by their total.

### Changed
- The numbered `MapScale` key replaces the "Less … More" key only when `legend="numbers"`; the default is unchanged.

## 0.17.0 — 2026-12-05

### Added
- **Forms and local inputs** (docs group "Forms").
  - `FormWizard`: steps with per-step `validate`, error summary, focus to the first bad field, step announcements, final re-check of every step on submit.
  - `RepeatableRows`: add, remove and reorder field groups with `min`, `max`, focus handling and announcements.
  - `AutosaveIndicator` and `useAutosave`: debounced save, save again if the value changed mid-save, error and retry.
  - `EircodeInput`, `IbanInput`, `BicInput`, `VatInput`, `PhoneInput`: format as you type, keep the caret, check on blur. Pure helpers are exported (`isEircode`, `isIban`, `isBic`, `isVatNumber`, `toE164`, `parsePhone`, and more).
  - `AddressForm`, `validateAddress`, `emptyAddress`: county and Eircode for Ireland, region and postcode elsewhere.
  - `stringsGA`: Irish (ga-IE) strings for `StringsProvider`. Not yet reviewed by a native speaker.
- 37 new strings for the above in `defaultStrings`.

## 0.16.0 — 2026-12-05

### Added
- **Dev tools** (docs group "Dev tools").
  - `JsonViewer`: collapsible tree, filter box, copy-path buttons, cycle-safe.
  - `DiffViewer` and `diffLines`: text or JSON (keys sorted) diff, unified or split, folded unchanged lines, changed part of a line marked, signs and hidden labels beside colour.
  - `LogViewer`: virtualised log with search, follow, and next/previous error with announcements.
  - `ShortcutsDialog`: lists shortcuts registered through `useHotkey`, opens on `?`. `useHotkey` takes an optional third argument, a description. `useRegisteredHotkeys()` is exported.
  - `QRCode`, `qrMatrix`, `qrCapacity`: QR encoder (byte mode, versions 1 to 10, levels L to H). Checked by decoding the output with Chrome's BarcodeDetector.
- **Small parts**: `Countdown`, `Stopwatch`, `StarRating` (slider, half stars), `ColorPicker` (`hexToHsv`, `hsvToHex`), `SignaturePad` (`signatureToSvg`), `ImageGallery` (full-screen viewer).
- About 40 new interface strings in `Strings`.

## 0.15.0 — 2026-12-05

### Added
- **Boards and planning** (docs group "Planning").
  - `KanbanBoard`: cards move between columns by drag or keyboard (Space, arrows, Space, Esc), with announcements and per-column `limit`. Keyboard moves step over full columns. `moveCard` is exported.
  - `SortableList` and `reorderList`: drag a row, or use the grip with the keyboard.
  - `Checklist`: a "Get started" panel with progress, optional tick boxes, action buttons, collapse and dismiss.
  - `Tour`: a spotlight card that points at elements by selector, with Back, Next, Skip and Esc.
  - `EventCalendar`: month and week views, overlapping events side by side, all-day and multi-day events, "+N more", `onEventClick`, `onDayClick`.
  - `Gantt`: day, week and month scales, dependency arrows, today line, progress; drag, resize or arrow keys when `onChange` is set.
- New strings for all of the above (`grabHint`, `tourStep`, `today`, and others).

## 0.14.0 — 2026-12-05

### Added
- **DataTable, bigger.** All new props are optional; existing tables behave as before.
  - `multiSort`: Shift+click (or Shift+Enter) adds a sort column; headers show their number. `sorts`, `defaultSorts`, `onSortsChange`. `sort` and `onSortChange` still work for one column.
  - `resizable` and `reorderable`: drag a header edge or grip, or use the arrow keys. `columnWidths`, `columnOrder` (and `on…Change`) so the layout can be saved. Per-column `resizable: false` and `movable: false`.
  - `groupBy` with collapsible group headers, per-column `total` for subtotals, `showTotals` for a totals row, `groupsStartClosed`, `groupLabel`. A group checkbox selects the whole group.
  - `bulkActions`: a bar above the table while rows are selected, with "Select all N rows".
  - `virtual` (with `height`, `rowHeight`): draws only the rows in view.
- `SavedViews` and `useSavedViews`: save, apply, update and delete named table setups; shows when the table no longer matches the active view.
- New `Strings` keys for all of the above. `SortKey`, `SavedView` and `BulkContext` types.
- Six docs pages: TableMultiSort, TableColumns, TableGroups, TableBulkActions, TableViews, TableVirtual.
- `TableHeader` takes `priority`, `children` and `thProps`.

### Notes
- With `virtual`, `pageSize` and `expandable` are ignored.
- Group subtotals cover the whole group, including rows on other pages.

## 0.13.0 — 2026-12-05

### Added
- **Nine chart types**, each with a plain-English summary, hover and keyboard reading, and tests:
  - `ScatterChart` (groups get their own shape and colour) and `BubbleChart` (area follows `size`).
  - `Histogram`: pass raw values; bins are tidy numbers or exact edges.
  - `WaterfallChart`: deltas and totals with a running total.
  - `HeatGrid`: any rows by columns; 7 by 24 defaults to weekday by hour. All four arrow keys move between cells.
  - `RadarChart`: several series, told apart by line style as well as colour.
  - `BulletChart`: value, target and shaded bands per row.
  - `Treemap`: squarified layout with optional groups.
  - `CandlestickChart`: hollow body for up, filled for down. Works inside a `ChartGroup` (linked hover) and takes `markers`.
- Values glide to new data in Histogram, Waterfall, Radar, Bullet and Candlestick (`animate={false}` turns it off).
- Docs pages for all nine.
- Not in this release: drag-to-zoom and `thresholds` on the new charts.

## 0.12.0 — 2026-12-05

### Added
- **Drag to zoom:** drag across any chart to select a range. Pass `times` (one per point) and, inside a `ChartGroup`, the group's range is set so linked charts follow. `onZoom({ from, to, start?, end? })` works on its own. Without a mouse: Shift + arrows, then Enter; Escape cancels. The selection and result are announced. `RangeSelect` shows a **Zoom out** button after a zoom (each press steps back one level), double-clicking a chart zooms out too, and `useChartGroup()` returns `zoomed` and `zoomOut()`.
- **Limit lines:** `thresholds={[{ value, label, kind?, tone? }]}` on Line, Area, Bar, MultiLine, StackedBar and StackedArea charts. The scale grows to include them and the summary says where a limit was breached. `kind: "min"` is for targets such as availability.
- **Second y-axis:** a `MultiLineChart` series with `axis: "right"` gets its own scale on the right edge, drawn dashed.
- **Toggle legend:** `legend` on MultiLine, StackedBar and StackedArea charts shows buttons that hide or show a series. The scale, readout and summary follow, colours stay fixed, and one series always stays visible.
- **StackedAreaChart.**
- Docs pages: StackedAreaChart, ChartLimits, ChartZoom.

### Fixed
- A chart whose data got shorter while a late point was hovered threw an error.

## 0.11.0 — 2026-12-05

### Added
- **ChartGroup:** charts inside a group work together.
  - Hovering one chart shows the same point on all of them, matched by point name, or by position when a chart has no names.
  - The group's `markers` (deploys, incidents) appear on every chart.
  - One date range drives the whole group.
  - `RangeSelect` offers presets (1 hour to 12 months) and an optional custom range.
  - Also exported: `useChartGroup`, `rangeFromPreset` and `inRange`.
- **Chart markers:** Line, Area, Bar, Tide, MultiLine and StackedBar charts take `markers={[{ at: "Tue", label: "Deploy v2.3", tone? }]}`. Markers show as dashed lines with a label, appear in the tooltip, and are listed in the chart summary for screen readers.
- **Smooth updates:**
  - Charts and gauges glide to new values instead of redrawing. Turn it off per chart with `animate={false}`.
  - `AnimatedNumber` counts to a new value, and screen readers hear only the final value.
  - `useTweened` does the same for your own SVG.
  - All of this is off when the system asks for reduced motion.
- **useLiveData:** loads now and every interval, and pauses in background tabs. It cancels an older request when a newer one starts, keeps the last good data when a reload fails, and reports `stale` once data is older than `staleAfter`.
- **Freshness:** "Updated 12 s ago", ticking. It turns amber and says "Stale" when data is too old, can say the last refresh failed, and can offer a refresh button. DashboardGrid widgets take `updatedAt`, `staleAfter`, `onRefresh`, `refreshing` and `error` directly, and a stale widget dims.

### Changed
- **Smaller apps:** the library is now published as one file per module (`dist/lib/*.js`) instead of a single bundle, so an app's bundler keeps only what it imports. Measured in a test app with Vite 5:
  - An app using only `Button` went from 62 KB of library code, plus 476 unused map files written to its build, down to 1 KB in one file.
  - The import paths are unchanged.

### Fixed
- `countryShapeCodes` no longer lists "cities" as a country.

## 0.10.0 — 2026-12-05

### Added
- **Avatar:**
  - `status` (online, away, busy, offline) shows a presence dot, with a different shape for each state: solid, notched, barred and hollow. `statusLabel` gives a custom accessible name such as "in a meeting until 15:00".
  - Photos fall back to initials when they fail to load, and initials show while a photo loads.
  - `shape="square"` for teams and organisations, which follows the radius setting.
  - New sizes `xs` (16px) and `xl` (56px).
  - `initialsOf` and `avatarHue` are exported. Initials handle accents and single names.
- **AvatarGroup:** `people` (with photos and presence), `size`, `shape` and `label`. The "+N" names the hidden people in its tooltip and for screen readers. Earlier avatars sit on top so presence dots stay visible.
- **Navbar:** `user.status` puts a presence dot on the account avatar.
- **Icons:** 76 more, 145 in all. New groups: communication, security, systems and data, money and shipping, content and status.
- **Icon colour:** `color` takes accent, ok, warn, bad, info, muted, text (all follow the theme) or any CSS colour. `filled` fills the shape, in the icon's colour or one you pass.
- **Icon animation:**
  - `animate` moves an icon when it, or the button, link, tab or menu item around it, is hovered or focused.
  - `true` picks a motion that suits the icon: refresh spins, bell rings, arrows nudge, send flies off, heart beats, and the rest pop. You can also name a motion: spin, ring, pop, beat, wiggle, fly, or nudge right, left, up or down.
  - `loop` repeats the motion all the time, for example a syncing spinner.
  - Animation is off when the system asks for reduced motion.
- The Icon docs page has a search box. Click an icon to copy its name.

## 0.9.0 — 2026-12-05

### Added
- **Chart summaries:** every chart writes a plain-English sentence from its own numbers, covering the overall change, peak and low, unusual points (by median absolute deviation) and a recent run. Screen readers always get it through `aria-describedby`. `summary` shows it under the chart, a string replaces it, `false` turns it off. `describeSeries`, `describeSeriesGroup`, `describeParts` and `seriesStats` work without a chart. No AI and no network.
- **DashboardGrid:** widgets people can rearrange. Drag a widget by its header, resize it from the corner, or use the keyboard (arrow keys move, Shift with the arrow keys resizes). Each widget's menu can copy or download its CSV and save its chart or map as a PNG. Widgets stack below 640px. `useDashboardLayout(key, default)` saves the layout in localStorage and gives a reset. `moveInLayout` and `compactLayout` are exported.
- **PNG export:** `svgToPng`, `downloadElementPng` and `downloadBlob` save any chart or map as an image. CSS variable colours are resolved first, so the image matches the screen.
- **Place names:** `@psbailey/tidewater/maps/cities` has about 7,300 cities and towns from Natural Earth, with region, population, time zone and other spellings. `findCity("Cork")` and `findCity("Paris, FR")` ignore accents. Also `searchCities`, `nearestCity`, `cityOptions` for Combobox, and `cityMarkers(["Dublin", { city: "Cork", value: 40 }])`, which reports names it can't find.
- **WorldClock:** local time in several places, with UTC offset, the day compared to yours, day or night from the sun, and working hours. `timeline` adds a 24-hour strip per place for planning meetings. `zoneOffset`, `isDaylight`, `sunAltitude` and `subsolarPoint` are exported.
- **Day and night on WorldMap:** `night` shades the night side, live (updated each minute) or for any date. `nightPolygon(date)` is exported for your own maps.
- **For AI coding tools:** `AGENTS.md` in the package (setup, rules and patterns), `docs/llms.txt`, `docs/llms-full.txt` and `docs/components.json` (every component's summary, imports, props and example). These are importable as `@psbailey/tidewater/docs/components.json` and `@psbailey/tidewater/AGENTS.md`, and regenerated by `npm run docs`.
- `Combobox` `limit` (default 100) keeps long lists fast and says how many more matches there are.

### Changed
- Combobox and MultiSelect list name matches first (starts with, then a word starts with, then contains), then description matches.
- Popups that fit neither below nor above now cap their height to the larger side and scroll, instead of covering their trigger.
- `Donut` and `Sparkline` take a `title`, and their accessible name includes a summary.

### Fixed
- Combobox lists stretched to the full window width on wide pages.
- The first bar of `BarChart` covered the y-axis labels; bars now sit in equal bands.
- The Markdown index left out the Maps group.

## 0.8.0 — 2026-12-05

### Added
- **MediaPlayer** and **MediaPlaylist:** video and audio with the kit's own controls: seek bar with buffering, chapters and hover time, volume, speed, WebVTT captions, picture in picture, full screen, and YouTube-style keyboard shortcuts.
- **Navbar:** top navigation with dropdown links, search, actions and a user menu; becomes a menu button and drawer below 760px.
- **NotificationCenter** (bell with unread count, mark read, mark all read, dismiss) and **useUndoToast** (act now, Undo in a toast, commit when it closes).
- **FunnelChart** and **SankeyChart**.
- **DataTable:** `expandable` rows, inline editing per column (`edit`: text, number or select, with validation and async save), `stickyFirst`, and `cards` (rows become labelled cards below 640px). `toCSV` and `downloadCSV` export with the same column definitions (`exportValue`).
- **Maps:** `lines` on WorldMap, CountryMap and RegionMap (great-circle or straight, dashed, weighted, tones, distance labels), bubble markers sized by `value`, `detail` text, `onMarkerSelect`, and `zoomable` (buttons, Ctrl/⌘ + wheel, double-click, drag to pan). `MapOverlay`, `MapControls` and `useZoomPan` for your own SVG maps.
- **Geo helpers:** `distanceKm`, `formatDistance` (km or miles, by locale), `bearing`, `greatCircle`, `midpoint`, `routeKm`.
- **Formatting helpers:** `formatNumber`, `formatCompact`, `formatCurrency`, `formatPercent`, `formatDelta`, `formatBytes`, `formatDuration`, `formatRelative`, `formatDate`, `formatDateRange`, `formatList`.
- **Hooks:** `useMediaQuery`, `useLocalStorage`, `useClipboard`, `usePolling`, `useDebounced`.
- **ThemeBuilder:** try accent, corners, density, typeface and base theme on live components, with a contrast check, and copy the `ThemeProvider` line or CSS. `ThemeProvider` gained `font` and `displayFont`.
- 16 icons (media controls, map and navigation). 17 more tests (59 in total).

### Changed
- `MapMarker` now lives with the map overlay and gained `value` and `detail`; the import path is unchanged.
- Map pages moved to their own **Maps** group in the docs.

## 0.7.0 — 2026-12-05

### Added
- **Forms:** `InputGroup` (prefix and suffix), `PasswordInput` (show/hide, Caps Lock warning, strength meter), `OtpInput`, `TimeInput` (loose typing such as "930" or "2pm"; `parseTime` is exported), `DateRangePicker` with presets, and a react-hook-form example.
- **Data:** `DataTable` pagination (`pageSize`), hidden columns (`hiddenColumns` with `ColumnToggle`), `TableToolbar`, `onRowClick`; `VirtualTable` for thousands of rows; `DescriptionList`, `Timeline`, `CodeBlock` (JSON pretty-print and colouring).
- **Sorting:** per-column `compare` for custom orders, `firstDir`, `defaultSort`, controlled `sort`/`onSortChange`, `manualSort` for server-side sorting. Text sorts naturally ("R-99" before "R-100"), dates by time, empty values last, and equal rows keep their order.
- **Overlays:** `useConfirm()` (an awaitable "Are you sure?" dialog, included in `ThemeProvider`), `ContextMenu`, `HoverCard`.
- **Layout:** `AppShell` (sidebar becomes a slide-in panel below 760px), `TopBar`, `BottomTabs`, `SplitPane`, `Stack`, `Grid`.
- **Charts:** y-axis value labels (`yAxis={false}` to hide), `MultiLineChart`, `StackedBarChart`, `CalendarHeatmap`, `Gauge`, `Meter`, series colours `--chart-1` … `--chart-5`.
- **Data sets:** `countryOptions`, `Flag`, `regionOptions` (US, CA, AU, IE, GB, DE, NZ, IN), `timeZoneOptions`, `currencyOptions`, `languageOptions`, month and weekday names. Names come from the browser's `Intl` data, so they follow the user's language.
- **WorldMap:** dotted (built in) or filled with country outlines (`variant="filled"` with `shapes` from `@psbailey/tidewater/maps/world`). Colour countries by `values` (shaded), by `groups` (named sets, each its own colour, with a legend) or by exact `colors`; they combine. Markers, country picking, keyboard and screen-reader support.
- **RegionMap:** a country's states, provinces or counties (240 countries, Natural Earth 1:10m admin-1), filled or dotted, coloured by values, groups or exact colours, with markers and region picking. Region codes match `regionOptions()`. Import `@psbailey/tidewater/maps/regions/IE`, or load on demand with `loadRegionShape(code)` for world → country → region drill-down (`hasRegions`, `loadCountryShape`, `loadWorldShapes`).
- **Projections:** the US uses Albers USA (Alaska and Hawaii as insets); other countries use a conic equal-area projection fitted to their latitudes, or Mercator on the equator. `projectPoint` places markers with the same projection and is tested against d3.
- **CountryMap:** any single country, filled or dotted, with markers by latitude and longitude. Each country is its own import, `@psbailey/tidewater/maps/IE`, so apps load only the shapes they use (Natural Earth 1:50m, 235 countries).
- **Illustrations:** nine spot illustrations for empty, error and success states.
- **Templates:** settings (general, notifications, members, billing), sign in, two-step check, reset and new password, 404 and error pages.
- **Text strings:** every fixed piece of interface text can be replaced through `ThemeProvider strings={…}` or `StringsProvider`.
- **Tests:** 34 Vitest behaviour tests (`npm test`), including a check that every docs page has an example.
- **Publishing:** the package is `@psbailey/tidewater` on the Gitea npm registry (`npm run release`).

### Changed
- Popups (Menu, Popover, Dropdown, Combobox, MultiSelect, DatePicker, TimeInput, DateRangePicker, Tooltip, HoverCard) render in the portal layer and position themselves against their trigger, so a parent with `overflow: hidden` no longer clips them. They flip above when there is no room below.
- Chart x-axis labels are spread evenly and the first and last are aligned to the edges, so they stay inside the chart.
- Package renamed from `tidewater` to `@psbailey/tidewater`. Update imports and the CSS path (`@psbailey/tidewater/style.css`).

### Fixed
- Closing a Modal, Drawer or Popover now returns focus to the button that opened it (React's commit was undoing it).

## 0.6.0 — 2026-12-04
- Usage docs: a page per component with a live example, copyable code, generated props tables and keyboard notes; Markdown copies in `docs/`.

## 0.5.x — 2026-12-04
- Icon set (53 icons), Combobox, MultiSelect, DatePicker, Calendar, NumberInput, ToggleGroup, Accordion, FileDrop, chart hover readouts; fixes from the first screenshot pass.

## 0.4.x — 2026-12-04
- Less template-like visual design (ink primary buttons, warm neutrals, radius by role, flat panels, shape-coded status), `radius` and `density` settings; fixed hidden primary-button text and light-theme tints.

## 0.3.0 and earlier
- First component set, themes, portals, focus handling, refs and keyboard support.
