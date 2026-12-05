# Changelog

All notable changes to `@psbailey/tidewater`. Versions follow [semver](https://semver.org); before 1.0, a minor version can change APIs.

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
