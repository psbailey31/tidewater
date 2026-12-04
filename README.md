# Tidewater

A React + TypeScript component library for dashboards. Dark (`dusk`) and light (`sand`) themes, a swappable accent colour, and SVG charts with no chart dependency. React 18+ is a peer dependency; nothing else is pulled in.

## Install in another project

Pick one:

```bash
# A. Link the folder (picks up rebuilds straight away)
npm install /Users/home/dashkit

# B. Install a fixed snapshot
cd /Users/home/dashkit && npm pack          # makes tidewater-0.2.0.tgz
cd /path/to/your-app && npm install /Users/home/dashkit/tidewater-0.2.0.tgz

# C. From your Gitea (once pushed). `prepare` builds dist on install.
npm install git+https://git.psbailey.uk/Admin/tidewater.git
```

With option A, keep `"skipLibCheck": true` in the app's tsconfig (the Vite default). Without it, TypeScript sees two copies of React's types through the symlink.

## Use

```tsx
import "tidewater/style.css";
import { ThemeProvider, Button, StatusChip, useToast } from "tidewater";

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
| Setup | `ThemeProvider`, `useTheme`, `useToast`, `useHotkey` |
| Actions | `Button` (primary, default, accent, soft, ghost, danger; sm, md, lg; loading; icons; block), `IconButton` |
| Forms | `Field`, `Input`, `SearchInput`, `Textarea`, `Select`, `Checkbox` (incl. indeterminate), `RadioGroup`, `Switch`, `Slider`, `Segmented`, `ChoiceCard`, `Filter` |
| Display | `Card`, `Badge`, `StatusChip`, `Tag`, `Avatar`, `AvatarGroup`, `Kbd`, `Divider`, `StatTile`, `RunBars`, `PageTitle`, `Head` |
| Feedback | `Banner`, toasts, `Progress`, `Spinner`, `Skeleton`, `EmptyState`, `ErrorState`, `Tooltip` |
| Navigation | `Sidebar`, `NavGroup`, `NavItem`, `Tabs`, `Breadcrumb`, `Pagination`, `Stepper`, `Tree`, `Dropdown` |
| Overlays | `Menu`, `Popover`, `Modal`, `Drawer`, `CommandPalette` |
| Data | `DataTable` (sort, select, compact, loading, empty), `TableHeader`, `Table`, `Feed` |
| Charts | `TideChart`, `HalftoneChart`, `RidgelineChart`, `BarChart`, `AreaChart`, `LineChart`, `Donut`, `Sparkline`, `Legend` |

Overlays close with Esc or an outside click. `Menu` and `CommandPalette` work with the arrow keys and Enter. Motion is turned off when the OS asks for reduced motion.

## Usage docs

Every component has a usage page: when to use it, a working example with copyable code, a props table and keyboard notes.

- **In the browser:** `npm run dev`, then **Usage docs** in the sidebar. Link to a component with `#usage/Combobox`.
- **As Markdown:** [`docs/README.md`](docs/README.md) indexes one file per component in `docs/components/`. These read well on Gitea and in AI coding tools.

The props tables come from the TypeScript types (`react-docgen-typescript`), so types and defaults stay correct. The prose and prop descriptions live in `src/docs/meta-a.json` and `meta-b.json`. Examples live in `src/docs/examples/`, between `// #region Name` markers; the page renders them and shows the same text as code.

After changing a component or its notes, run `npm run docs` to regenerate `src/docs/props.json` and the Markdown.

## Work on the library

```bash
npm run dev        # docs + example screens at http://127.0.0.1:5173
npm run build:lib  # dist/index.js, dist/style.css, dist/types
```

The library source is `src/lib/`. Everything else in `src/` is the docs page and example screens, which are not published.
