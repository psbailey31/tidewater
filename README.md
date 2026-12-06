# Tidewater

**A React + TypeScript component library for dashboards that people actually read.**
Over 200 documented components, charts and maps, light and dark themes, and keyboard and screen-reader support throughout. React is the only dependency.

**[Try the live demo →](https://psbailey31.github.io/tidewater/)** Every component, running in your browser, with code you can copy.

**See it in real designs**, each built only from Tidewater components:
[Admin dashboard](https://psbailey31.github.io/tidewater/#x-admin) ·
[Documentation site](https://psbailey31.github.io/tidewater/#x-docs) ·
[Status page](https://psbailey31.github.io/tidewater/#x-status) ·
[Project board](https://psbailey31.github.io/tidewater/#x-project)

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-support-ffdd00?logo=buymeacoffee&logoColor=000)](https://www.buymeacoffee.com/psbailey)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)
![Dependencies: React only](https://img.shields.io/badge/dependencies-React%20only-2f5fd0)

<p align="center">
  <img src=".github/assets/dusk.png" alt="Tidewater example dashboard in the dark theme: a runs-per-hour chart, key figures, a workflows table and an approvals list" width="49%">
  <img src=".github/assets/sand.png" alt="The same dashboard in the light theme" width="49%">
</p>

## Why Tidewater

- **Everything a dashboard needs in one package:** tables, forms, charts, maps, layout, overlays, a command palette, Kanban, Gantt, a log viewer, a cron builder and more. No chart, map or icon libraries to add.
- **Charts that explain themselves.** Every chart writes a plain-English summary of its own data, such as "Runs rose 18% from 212 to 250, peaking on Tue". Screen readers always hear it, and it can be shown as a caption.
- **Charts that work together.** Put charts in a `ChartGroup`: hovering one shows the same moment on all of them, deploy and incident markers appear on every chart, and one date range drives the page. Live data glides to new values and says how fresh it is.
- **Maps built in.** World, country and region maps (states, provinces and counties for 240 countries), dotted or filled, with markers, bubbles, routes, clustering, zoom and day/night shading. Each map is its own import, so apps only download the shapes they use.
- **Small in your bundle.** Every module is a separate file, so your bundler keeps only what you import. An app that uses only `Button` adds about 1 KB.
- **Accessible by default.** Focus management, arrow-key navigation, labelled controls, reduced-motion support, and status shown by shape as well as colour.
- **Looks like a product, not a template.** Flat panels, restrained colour and a single accent. Swap the accent, corner radius, density and fonts with one provider.
- **Docs for people and for AI coding tools.** Every component has a page with a live example, a props table and keyboard notes. The package also ships `AGENTS.md`, `llms.txt` and a JSON manifest, so coding assistants use it correctly.

## Install

Tidewater needs React 18 or later.

Until it's on the npm registry, install a release from GitHub (no build step on your side):

```bash
npm install https://github.com/psbailey31/tidewater/releases/download/v0.19.0/psbailey-tidewater-0.19.0.tgz
```

Or build it from the repository (newer npm versions ask you to allow its build script with `npm approve-scripts`):

```bash
npm install github:psbailey31/tidewater
```

## Quick start

```tsx
import "@psbailey/tidewater/style.css";
import { ThemeProvider, Button, LineChart, StatusChip, useToast } from "@psbailey/tidewater";

export function App() {
  return (
    <ThemeProvider theme="system" accent="#2f5fd0" fullHeight>
      <Overview />
    </ThemeProvider>
  );
}

function Overview() {
  const toast = useToast();
  return (
    <>
      <StatusChip status="running" />
      <LineChart data={[212, 240, 236, 268, 250]} pointLabels={["Mon", "Tue", "Wed", "Thu", "Fri"]} title="Runs" summary />
      <Button variant="primary" onClick={() => toast("Saved")}>Save</Button>
    </>
  );
}
```

`ThemeProvider` wraps the app once. It sets the theme and accent and hosts toasts, confirm dialogs and the popup layer.

## Theming

```tsx
<ThemeProvider theme="dusk" accent="#2f9e7e" radius="small" density="compact" font='"Atkinson Hyperlegible", system-ui, sans-serif'>
```

- `theme`: `dusk` (dark), `sand` (light) or `system`.
- `accent`: used for selection, focus, links and charts. Primary buttons use the strongest neutral, so the accent is never the loudest thing on screen.
- `radius`: `none`, `small`, `medium` or `large`. It scales every corner together.
- `density`: `comfortable` or `compact`.
- `font` and `displayFont`: CSS font stacks for body text and headings. No web fonts are bundled.

Every component reads CSS variables, so you can also restyle any part of a page:

```css
.my-brand { --accent: #ff7a59; --font-body: "Inter", sans-serif; }
```

The docs include a **ThemeBuilder** page for trying accents, corners, density and typefaces on real components and copying the result.

## What's inside

| Area | Highlights |
|---|---|
| Layout | `AppShell`, `Navbar`, `Sidebar`, `DashboardGrid` (drag, resize, keyboard, saved layouts, CSV and PNG per widget), `SplitPane`, `Stack`, `Grid` |
| Forms | Inputs, selects, `Combobox`, `MultiSelect`, date and time pickers, `FormWizard`, `RepeatableRows`, autosave, plus IBAN, VAT, phone and Eircode inputs |
| Data | `DataTable` with multi-column sort, inline editing, resizable and reorderable columns, grouping with subtotals, bulk actions, saved views, virtual rows and card layout on phones |
| Charts | Line, area, stacked area, bar, stacked bar, scatter, bubble, histogram, waterfall, heat grid, radar, bullet, treemap, candlestick, funnel, Sankey, gauge, sparkline; zoom, thresholds and a second y-axis |
| Live data | `ChartGroup`, `RangeSelect`, `useLiveData`, `Freshness`, `AnimatedNumber` |
| Maps | `WorldMap`, `CountryMap`, `RegionMap`, `WorldClock`, city lookup (about 7,300 places), distances and great-circle routes |
| Planning | `KanbanBoard`, `SortableList`, `Checklist`, `Tour`, `EventCalendar`, `Gantt` |
| Ops | `CronBuilder` (reads the schedule back in words), `PipelineGraph`, `UptimeBar`, `SloBurnDown`, `IncidentTimeline` |
| Dev tools | `JsonViewer`, `DiffViewer`, `LogViewer`, `ShortcutsDialog`, `QRCode` |
| Feedback and overlays | Toasts with undo, banners, `NotificationCenter`, `Modal`, `Drawer`, `Menu`, `Popover`, `CommandPalette`, confirm dialogs |
| Display | `MediaPlayer` with captions, waveform and transcript, avatars with presence, 145 icons with colour and hover animation, illustrations |
| Helpers | Number, money, date and duration formatting that follows the user's locale; hooks for media queries, local storage, polling and the clipboard |

The full list, with a page per component, is in [`docs/README.md`](docs/README.md).

## Documentation

- **Live docs:** [psbailey31.github.io/tidewater](https://psbailey31.github.io/tidewater/). Each component has a usage page with a working example you can copy. To run them yourself, clone the repository and run `npm install` and `npm run dev`.
- **Markdown:** [`docs/components/`](docs/components) has one page per component, with its example, props and keyboard notes.
- **For AI coding tools:** point your assistant at `node_modules/@psbailey/tidewater/AGENTS.md`, or at [`docs/llms.txt`](docs/llms.txt).

## Support the project

Tidewater is free and MIT licensed. If it saves you time, you can [buy me a coffee](https://www.buymeacoffee.com/psbailey). It helps me keep adding components and fixing bugs.

Bug reports and ideas are welcome in [Issues](https://github.com/psbailey31/tidewater/issues). To work on the code, see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Map data comes from [Natural Earth](https://www.naturalearthdata.com/), which is in the public domain.
