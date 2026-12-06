# Contributing to Tidewater

Thanks for helping. This page covers setting up, adding a component, the checks a change must pass, and releasing.

## Set up

```bash
git clone https://github.com/YOUR-GITHUB-USER/tidewater.git
cd tidewater
npm install
npm run dev        # docs and example screens, at the address it prints
```

The library source is `src/lib/`. Everything else in `src/` is the docs app, which is not published.

To try your changes in another app on the same machine, install the folder: `npm install /path/to/tidewater`. Keep `"skipLibCheck": true` in that app's tsconfig (the Vite default), or TypeScript sees two copies of React's types through the symlink.

## Project layout

| Path | What |
|---|---|
| `src/lib/` | The library, one file per area. `index.ts` exports everything. Styles are in `tokens.css`, `base.css` and `components.css`. |
| `src/maps/` | Generated map data. Each country, region set, the world outline and the city list is its own entry point (`@psbailey/tidewater/maps/IE`). |
| `src/docs/` | The docs app. `meta-*.json` hold each page's text. `examples/*.tsx` hold the examples, between `// #region Name` markers. |
| `docs/` | Generated Markdown, `llms.txt`, `llms-full.txt` and `components.json`. Don't edit these by hand; run `npm run docs`. |
| `tests/` | Vitest and Testing Library tests, run in jsdom. |
| `AGENTS.md` | Rules for AI coding tools that use the package. It ships in the package. |

## Adding a component

1. Write it in `src/lib/<area>.tsx`, with a JSDoc comment on the component and on every prop. The props tables are generated from them.
2. Export it, and any public types, from `src/lib/index.ts`.
3. Style it in `components.css` with the CSS variables from `tokens.css` only, and check it in both themes.
4. Add an example in `src/docs/examples/<file>.tsx` inside `// #region Name`, and a page entry in `src/docs/meta-d.json` with at least `group`, `file`, `summary` and `when`.
5. Add any new public functions, hooks or constants to `libNamesFrom()`, and new public types to `TYPE_EXPORTS`, in `src/docs/snippet.ts`. That gives the copyable examples the right imports.
6. Add tests for the behaviour, the keyboard and the accessible names.

Design rules the components follow:
- Panels sit flat with a border; only menus, popovers, toasts and modals get shadows.
- Labels are in sentence case. Monospace is for data such as IDs and times, never for labels.
- Status uses shape as well as colour.
- Motion eases out, only moves things that open, close or change, and turns off for reduced motion.
- Popups use `<Floating>` from `a11y.tsx`, so they are never clipped by a parent.
- Library modules do no work at import time. That keeps tree-shaking working.

## Checks before a pull request

Run each one and check that it passes:

```bash
npx tsc -p tsconfig.lib.json --noEmit   # library types
npx tsc --noEmit -p tsconfig.json        # docs app and examples
npm test                                 # tests
npm run docs                             # regenerate props tables and Markdown
npm run check:snippets                   # pack, install in a throwaway app, type-check every docs example
```

Add an entry to `CHANGELOG.md` for anything users will notice.

## Map data

Maps use [Natural Earth](https://www.naturalearthdata.com/) data, which is in the public domain. To regenerate:

```bash
npm run docs:geo                                                     # countries and the world outline
node scripts/gen-regions.mjs <ne_10m_admin_1_states_provinces.geojson>
node scripts/gen-cities.mjs <ne_10m_populated_places.geojson>
```

## Releasing

1. Bump the version (`npm version minor --no-git-tag-version`, or `patch` or `major`) and add the changelog entry.
2. `npm run release` runs the tests, builds and publishes to the registry in `publishConfig.registry` in `package.json` (or the `TIDEWATER_REGISTRY` environment variable). The token comes from the `GITEA_TOKEN` environment variable. It needs permission to publish packages. `npm run release -- --dry` shows what would be published.
3. For GitHub: tag the commit (`git tag v0.20.0 && git push --tags`), run `npm pack`, and attach the `.tgz` to a GitHub release so people can install it by URL.
