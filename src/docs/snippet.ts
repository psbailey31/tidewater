// Shared by the Usage page (browser) and scripts/gen-md.ts (Node).
// Keep this file to erasable TypeScript only: no enums, no namespaces.

export type PropRow = { name: string; type: string; required: boolean; default: string | null; description: string };
export type PropsJson = Record<string, { description: string; props: PropRow[] }>;
export type Meta = {
  group: string; file: string; summary: string;
  when?: string; instead?: string; a11y?: string[]; hooks?: string;
  propsOf?: string[]; props?: Record<string, string>;
  /** A whole page built from the kit: no props table, wide preview. */
  template?: boolean;
};

const TYPE_EXPORTS = ["Option", "DateRange", "MenuGroup", "DataColumn", "Column", "TreeNode", "Command", "MenuItem", "IconName", "Status", "AccordionItem", "TimelineItem", "RangePreset", "Series", "ConfirmOptions", "Strings", "TabItem", "MapMarker", "IllustrationName", "SortState", "MapGroup", "WorldShapes", "CountryShape", "RegionShape", "MapLine", "LatLon", "NotificationItem", "NavbarItem", "SankeyLink", "MediaTrack", "MediaChapter", "ThemeChoice", "MapTone", "ZoomState", "City", "CityData", "ClockZone", "GridItem", "DashboardWidget", "SummaryOptions", "ChartMarker", "ChartRange", "RangePresetId", "LiveData", "Presence", "AvatarProps", "IconAnimation", "IconColor", "SortKey", "SavedView", "BulkContext", "KanbanColumn", "ChecklistItem", "TourStep", "CalendarEvent", "GanttTask", "ScheduleTone", "Signature", "DiffOp", "LogLine", "LogLevel", "ShortcutItem", "GalleryImage", "QrLevel", "HotkeyInfo", "Address", "WizardStep", "WizardContext", "AutosaveStatus", "LocalInputProps", "MapCluster", "DrillStep", "TranscriptCue", "MediaThumbnails", "WidgetChoice", "LayoutTab", "CommandSource", "UptimeDay", "UptimeStatus", "PipelineStep", "PipelineStatus", "SloDay", "Incident", "IncidentSeverity", "IncidentState", "IncidentUpdate", "CronParsed"];
const REACT_TYPES = ["ReactNode", "CSSProperties", "FormEvent"];
const OTHER: Record<string, string> = { useForm: "react-hook-form" };
export const PACKAGE = "@psbailey/tidewater";
const REACT_HOOKS = ["useState", "useCallback", "useEffect", "useMemo", "useRef"];

/** The code between `// #region Name` and `// #endregion` in an example file. */
export function region(source: string, name: string): string {
  const m = new RegExp(`// #region ${name}\\n([\\s\\S]*?)// #endregion`).exec(source);
  return m ? m[1].replace(/\s+$/, "") : "";
}

/** Import lines for the identifiers a snippet uses, so it can be pasted into a project as-is. */
export function importsFor(code: string, libNames: string[]): string {
  const words = new Set(code.match(/\b[A-Za-z_]\w*\b/g) ?? []);
  const react = REACT_HOOKS.filter((h) => words.has(h));
  const lib = libNames.filter((n) => words.has(n) && !TYPE_EXPORTS.includes(n)).sort();
  const types = TYPE_EXPORTS.filter((n) => words.has(n) && new RegExp(`[:<(,&|]\\s*${n}\\b|${n}\\[\\]|${n}<`).test(code));
  const lines: string[] = [];
  const reactTypes = REACT_TYPES.filter((n) => words.has(n));
  if (react.length) lines.push(`import { ${react.join(", ")} } from "react";`);
  if (reactTypes.length) lines.push(`import type { ${reactTypes.join(", ")} } from "react";`);
  for (const [name, pkg] of Object.entries(OTHER)) if (words.has(name)) lines.push(`import { ${name} } from "${pkg}";`);
  if (lib.length) lines.push(`import { ${lib.join(", ")} } from "${PACKAGE}";`);
  if (types.length) lines.push(`import type { ${types.join(", ")} } from "${PACKAGE}";`);
  return lines.join("\n");
}

/** Snippet with its imports, ready to copy. Example data constants defined outside the region are noted. */
export function fullSnippet(source: string, name: string, libNames: string[]): string {
  let code = region(source, name);
  // Prepend the file's shared example data when the snippet uses any of it.
  const setup = region(source, "setup");
  const declared = [...setup.matchAll(/^(?:export\s+)?(?:const|type|let|function|import)\s+(\w+)/gm)].map((m) => m[1]);
  if (setup && declared.some((d) => new RegExp(`\\b${d}\\b`).test(code))) code = `${setup}\n\n${code}`;
  // Map shapes are separate files in the package: "../../maps/IE" becomes "@psbailey/tidewater/maps/IE".
  code = code.replace(/(["'])\.\.\/\.\.\/maps\//g, `$1${PACKAGE}/maps/`);
  const head = importsFor(code, libNames);
  return head ? `${head}\n\n${code}` : code;
}

/** Prop rows for a page: docgen types and defaults, descriptions from meta when the source has none. */
const GENERIC: Record<string, string> = {
  onChange: "Called with the new value.",
  value: "Current value (controlled).",
  disabled: "Greys the control out and blocks interaction.",
  invalid: "Red border and aria-invalid.",
  placeholder: "Text shown while empty.",
  label: "Accessible name.",
  children: "Content.",
  className: "Extra class names.",
  open: "Whether it is shown.",
  onClose: "Called on Esc, outside click or the close button.",
  title: "Heading text.",
  description: "Secondary text under the title.",
  actions: "Buttons, usually on the right.",
  emptyText: "Shown when nothing matches the search.",
  size: "Size of the component.",
  tone: "Colour meaning: ok, warn, bad or accent.",
  items: "The entries to show.",
  onSelect: "Called with the chosen id.",
  selected: "Id of the selected entry.",
  subtitle: "Secondary line under the title.",
  footer: "Content pinned to the bottom.",
  data: "Values to plot, in order.",
  labels: "Axis labels, spread evenly.",
  variant: "Visual style.",
  text: "Body text.",
  align: "Which edge the panel lines up with.",
  icon: "Icon element, usually <Icon />.",
  options: "The choices to offer.",
  name: "Form field name, or the person's name for Avatar.",
  action: "Label of the action button.",
  onAction: "Called when the action button is pressed.",
  min: "Lowest allowed value.",
  max: "Highest allowed value.",
  step: "Amount each step changes the value.",
  unit: "Text shown after the value.",
  rowKey: "Returns a stable unique key for a row.",
  rows: "The data, one object per row.",
  columns: "Column definitions: { key, header, render }.",
  empty: "Shown instead of rows when there are none.",
  hint: "Help text.",
  height: "Pixels.",
  width: "Pixels or any CSS length.",
  round: "Fully rounded, for avatar placeholders.",
  defaultOpen: "Ids that start open.",
  names: "Full names; initials are derived.",
  locale: "BCP 47 tag, for example en-IE. Defaults to the browser's.",
  onRangeChange: "Called with { start, end } as the range is picked.",
  density: "compact tightens row padding.",
  selectable: "Adds a checkbox column.",
  onSelectChange: "Called with the selected row keys.",
  dir: "Current sort direction, or null.",
  onSort: "Called when the header is pressed.",
  sortable: "Shows the sort control.",
  parts: "{ label, value, color }[]",
  groups: "{ group, items: { id, label }[] }[]",
  detail: "What went wrong, in one sentence.",
  onRetry: "Shows a Try again button.",
  files: "Files added so far (controlled).",
  crumbs: "Path shown above the title.",
  page: "Current page, starting at 1.",
  pages: "Total number of pages.",
  note: "Text on the left, for example \"Showing 1–20 of 96\".",
  trigger: "(props) => element. Spread props onto your button.",
  series: "{ label, data }[], one ridge each.",
  overlap: "How far each ridge rises into the one above.",
  brand: "Logo or product name at the top.",
  active: "Marks the current page.",
  count: "Number or badge on the right.",
  href: "Link target when there is no onClick.",
  sub: "Context line under the value.",
  current: "Index of the current step.",
  steps: "Step names in order.",
  checked: "On or off (controlled).",
  style: "Inline styles for the wrapper.",
  side: "top or bottom.",
  nodes: "{ id, label, count?, children? }[]",
};

export function rowsFor(component: string, meta: Meta, props: PropsJson, all: Record<string, Meta> = {}): PropRow[] {
  const base = props[component]?.props ?? [];
  // A table for another component (IconButton showing Button's props) uses that component's notes first.
  const own = all[component]?.props ?? {};
  return base
    .filter((p) => p.name !== "key" && p.name !== "ref")
    .map((p) => ({ ...p, description: own[p.name] || meta.props?.[p.name] || p.description || GENERIC[p.name] || "" }));
}

/** Library export names known from the generated props file plus non-component exports. */
export function libNamesFrom(props: PropsJson): string[] {
  return [...new Set([...Object.keys(props).filter((k) => /^[A-Z]/.test(k) || /^use[A-Z]/.test(k)), "useToast", "useTheme", "useHotkey", "cx", "iconNames", "ToneIcon", "useConfirm", "useStrings", "useAppShell", "defaultStrings", "defaultRangePresets", "parseTime", "SERIES_COLORS", "countryOptions", "regionOptions", "timeZoneOptions", "currencyOptions", "languageOptions", "monthOptions", "weekdayOptions", "monthNames", "weekdayNames", "flagEmoji", "countryName", "localTimeZone", "timeZoneOffset", "COUNTRY_CODES", "REGIONS", "mapPoint", "projectPoint", "illustrationNames", "hasRegions", "loadRegionShape", "loadCountryShape", "loadWorldShapes", "regionShapeCodes", "countryShapeCodes",
    "formatNumber", "formatCompact", "formatCurrency", "formatPercent", "formatDelta", "formatBytes", "formatDuration", "formatRelative", "formatDate", "formatDateRange", "formatList",
    "useMediaQuery", "useLocalStorage", "useClipboard", "usePolling", "useDebounced", "toCSV", "downloadCSV", "useUndoToast", "useZoomPan",
    "distanceKm", "formatDistance", "bearing", "greatCircle", "midpoint", "routeKm", "themeCode", "contrastRatio", "THEME_FONTS",
    "decodeCities", "findCity", "searchCities", "nearestCity", "cityOptions", "cityMarkers", "cityId", "cityById", "subsolarPoint", "sunAltitude", "isDaylight", "nightPolygon", "zoneOffset",
    "describeSeries", "describeSeriesGroup", "describeParts", "seriesStats", "useDashboardLayout", "compactLayout", "moveInLayout", "svgToPng", "downloadBlob", "downloadElementPng",
    "useChartGroup", "rangeFromPreset", "inRange", "CHART_RANGE_PRESETS", "useTweened", "useNow", "useLiveData", "initialsOf", "avatarHue", "reorderList", "moveCard", "hexToHsv", "hsvToHex", "signatureToSvg", "qrMatrix", "qrCapacity", "diffLines", "diffText", "useRegisteredHotkeys", "stringsGA", "validateAddress", "emptyAddress", "useAutosave", "isEircode", "isIban", "isBic", "isVatNumber", "toE164", "parsePhone",
    "useMapDrill", "useLayoutTabs", "useBrowserNotifications", "clusterMarkers", "valueBreaks", "activeCue", "computePeaks", "groupNotifications", "dayGroup", "cropScale", "clampCrop", "centreCrop", "zoomCrop", "cropSource", "parseCron", "describeCron", "nextCronRuns", "uptimePercent", "CRON_PRESETS"])];
}
