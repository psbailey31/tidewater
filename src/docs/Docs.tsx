import { useCallback, useState } from "react";
import type { ReactNode } from "react";
import {
  AreaChart, Avatar, AvatarGroup, Badge, Banner, BarChart, Breadcrumb, Button, Card, Checkbox, ChoiceCard, CommandPalette,
  DataTable, Divider, Donut, Drawer, EmptyState, ErrorState, Feed, Field, Filter, HalftoneChart, IconButton, Input, Kbd,
  Legend, LineChart, Menu, Modal, PageTitle, Pagination, Popover, Progress, RadioGroup, RidgelineChart, RunBars, SearchInput,
  Segmented, Select, Skeleton, Slider, Sparkline, Spinner, StatTile, StatusChip, Stepper, Switch, Tabs, Tag, Textarea,
  TideChart, Tooltip, Tree, useHotkey, useTheme, useToast,
  Accordion, Calendar, Combobox, DatePicker, FileDrop, Icon, iconNames, MultiSelect, NumberInput, ToggleGroup,
} from "../lib";
import type { DataColumn, DateRange, Option } from "../lib";
import { NavbarExample, NotificationCenterExample, UndoToastExample } from "./examples/app";
import { DashboardGridExample } from "./examples/dashboard";
import { TableExample } from "./examples/data";
import { CodeBlockExample, ColumnToggleExample, DescriptionListExample, TableToolbarExample, TimelineExample, VirtualTableExample } from "./examples/data2";
import { TableCardsAndExportExample, TableExpandableExample, TableInlineEditExample } from "./examples/data3";
import { CronBuilderExample, IncidentTimelineExample, PipelineGraphExample, SloBurnDownExample, UptimeBarExample } from "./examples/ops";
import { ChecklistExample, EventCalendarExample, GanttExample, KanbanBoardExample, SortableListExample, TourExample } from "./examples/planning";
import { AddressFormExample, AutosaveIndicatorExample, BicInputExample, EircodeInputExample, FormWizardExample, IbanInputExample, IrishStringsExample, PhoneInputExample, RepeatableRowsExample, VatInputExample } from "./examples/formsflow";
import { TableBulkActionsExample, TableColumnsExample, TableGroupsExample, TableMultiSortExample, TableViewsExample, TableVirtualExample } from "./examples/tables";
import { CountryMapExample, IllustrationExample, MapDrillDownExample, RegionMapExample } from "./examples/datasets";
import { DateRangePickerExample, InputGroupExample, OtpInputExample, PasswordInputExample, TimeInputExample } from "./examples/inputs2";
import { AppShellExample, BottomTabsExample, ConfirmExample, ContextMenuExample, HoverCardExample, SplitPaneExample, StackExample, TopBarExample } from "./examples/layout";
import { ChartGroupExample, FreshnessExample } from "./examples/live";
import { CountryRouteExample, DistancesExample, MapBubblesExample, MapRoutesExample } from "./examples/mapwork";
import { MediaPlayerExample, MediaPlaylistExample } from "./examples/media";
import { DropdownExample, SidebarExample } from "./examples/navigation";
import { CityLookupExample, DayNightMapExample, WorldClockExample } from "./examples/places";
import { WorldMapExample } from "./examples/datasets";
import { CalendarHeatmapExample, GaugeExample, MeterExample, MultiLineChartExample, StackedAreaChartExample, StackedBarChartExample } from "./examples/charts2";
import { FunnelChartExample, SankeyChartExample } from "./examples/charts3";
import {
  BubbleChartExample, BulletChartExample, CandlestickChartExample, HeatGridExample, HistogramExample,
  RadarChartExample, ScatterChartExample, TreemapExample, WaterfallChartExample,
} from "./examples/charts4";

const OWNERS: Option[] = [
  { value: "dana", label: "Dana Kim", description: "Ops lead" }, { value: "priya", label: "Priya Shah", description: "Finance" },
  { value: "tomas", label: "Tomás Rivera", description: "IT" }, { value: "leo", label: "Leo Park", description: "People ops" },
  { value: "mia", label: "Mia Chen", description: "Contractor", disabled: true },
];
const APPS: Option[] = ["Stripe", "NetSuite", "Slack", "Okta", "Rippling", "Gusto", "Ramp", "DocuSign", "Linear"].map((a) => ({ value: a.toLowerCase(), label: a }));
const HOUR_LABELS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);

const RUNS = [2, 3, 2, 4, 6, 9, 14, 22, 30, 38, 44, 40, 36, 33, 38, 42, 35, 28, 22, 18, 14, 10, 6, 4];
const HOURS = ["00", "06", "12", "18", "24"];

/* Docs scaffolding: a section with a title, a one-line description, and labelled examples. */
function Section({ id, title, desc, children }: { id: string; title: string; desc: string; children: ReactNode }) {
  return (
    <section id={id} className="doc-sec">
      <h2>{title}</h2><p className="tw-sub">{desc}</p>
      <div className="doc-grid">{children}</div>
    </section>
  );
}
const Ex = ({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) => (
  <div className={`doc-ex${wide ? " doc-ex--wide" : ""}`}><div className="doc-ex__label">{label}</div><div className="doc-ex__body">{children}</div></div>
);

export const DOC_SECTIONS = [
  ["foundations", "Foundations"], ["icons", "Icons"], ["buttons", "Buttons"], ["forms", "Form controls"], ["pickers", "Pickers"], ["display", "Status and display"],
  ["feedback", "Feedback and loading"], ["navigation", "Navigation"], ["overlays", "Overlays"], ["data", "Data"],
  ["patterns", "Patterns"], ["charts", "Charts"], ["layout", "Layout"], ["maps", "Maps"],
] as const;

type Row = { id: string; name: string; owner: string; runs: number; status: "done" | "failed" | "running" | "queued" };
const ROWS: Row[] = [
  { id: "R-8841", name: "Invoice reconciliation", owner: "Dana Kim", runs: 214, status: "failed" },
  { id: "R-8839", name: "Expense sync", owner: "Priya Shah", runs: 212, status: "done" },
  { id: "R-8846", name: "Payroll export", owner: "Dana Kim", runs: 48, status: "running" },
  { id: "R-8848", name: "Vendor renewals", owner: "Tomás Rivera", runs: 14, status: "queued" },
];

export function Docs() {
  const toast = useToast();
  const { theme, accent } = useTheme();
  const [seg, setSeg] = useState("week");
  const [tab, setTab] = useState("active");
  const [sw, setSw] = useState(true);
  const [radio, setRadio] = useState("schedule");
  const [slider, setSlider] = useState(40);
  const [choice, setChoice] = useState("a");
  const [tags, setTags] = useState(["finance", "stripe", "daily"]);
  const [page, setPage] = useState(2);
  const [step, setStep] = useState(1);
  const [tree, setTree] = useState("recon");
  const [sel, setSel] = useState<string[]>(["R-8839"]);
  const [modal, setModal] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const [loading, setLoading] = useState(false);
  const [owner, setOwner] = useState<string | null>("dana");
  const [apps, setApps] = useState<string[]>(["stripe", "netsuite"]);
  const [date, setDate] = useState<Date | null>(new Date());
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [retries, setRetries] = useState<number | null>(3);
  const [filters, setFilters] = useState<string[]>(["failed"]);
  const [files, setFiles] = useState<File[]>([]);
  const openPalette = useCallback(() => setPalette(true), []);
  useHotkey("k", openPalette);

  const cols: DataColumn<Row>[] = [
    { key: "id", header: "Run", render: (r) => <span className="tw-sub">{r.id}</span>, sort: (r) => r.id },
    { key: "n", header: "Workflow", render: (r) => r.name, sort: (r) => r.name },
    { key: "o", header: "Owner", render: (r) => r.owner, sort: (r) => r.owner },
    { key: "r", header: "Items", render: (r) => r.runs, sort: (r) => r.runs, align: "right" },
    { key: "s", header: "Status", render: (r) => <StatusChip status={r.status} /> },
  ];

  return (
    <div className="docs">
      <PageTitle crumbs={["Tidewater", "Library"]} title="Component library"
        subtitle={`Theme ${theme} · accent ${accent || "theme default"} · press ⌘K for the command palette`}
        actions={<><Button onClick={openPalette}>Command palette <Kbd>⌘K</Kbd></Button></>} />
      <nav className="doc-index">{DOC_SECTIONS.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}</nav>

      <Section id="foundations" title="Foundations" desc="Colour tokens. Every component reads these CSS variables, so a theme is one set of overrides.">
        <Ex label="Surfaces and text" wide>
          <div className="doc-swatches">
            {["bg", "surface", "surface-2", "line", "line-strong", "text", "muted", "ink", "accent", "accent-soft", "ok", "warn", "bad"].map((t) => (
              <div key={t}><span style={{ background: `var(--${t})` }} /><code>--{t}</code></div>
            ))}
          </div>
        </Ex>
        <Ex label="Shape and density (data-radius, data-density)" wide>
          <div className="doc-cols">
            {(["none", "small", "medium", "large"] as const).map((r) => (
              <div key={r} data-radius={r} style={{ display: "grid", gap: 8 }}>
                <span className="tw-sub">radius="{r}"</span>
                <div className="row"><Button size="sm" variant="primary">Save</Button><Badge tone="accent">3 new</Badge></div>
                <Input aria-label={`Example input, radius ${r}`} placeholder="Workflow name" />
              </div>
            ))}
            <div data-density="compact" style={{ display: "grid", gap: 8 }}>
              <span className="tw-sub">density="compact"</span>
              <div className="row"><Button size="sm" variant="primary">Save</Button><Button size="sm">Cancel</Button></div>
              <Input aria-label="Example input, compact" placeholder="Workflow name" />
            </div>
          </div>
        </Ex>
        <Ex label="Type">
          <div style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 28, letterSpacing: "-.02em" }}>Page title 28</span>
            <span style={{ fontWeight: 600 }}>Card title 14 / 600</span><span>Body 14</span>
            <span className="tw-sub">Secondary 13</span><span className="tw-mono">Data in mono · R-8841 · 10:40:12</span>
          </div>
        </Ex>
      </Section>

      <Section id="icons" title="Icons" desc="Icon. Drawn for this kit on a 16px grid, 1.5px stroke. Colour them with color, fill them with filled, and give them a hover motion with animate. Hover one to see its motion.">
        <Ex label={`${iconNames.length} icons`} wide>
          <div className="doc-icons">
            {iconNames.map((n) => <div key={n}><Icon name={n} size={20} animate /><code>{n}</code></div>)}
          </div>
        </Ex>
      </Section>

      <Section id="buttons" title="Buttons" desc="Button, IconButton. Variants, sizes, loading and disabled.">
        <Ex label="Variants"><div className="row"><Button variant="primary">Primary</Button><Button>Default</Button><Button variant="accent">Accent</Button><Button variant="soft">Soft</Button><Button variant="ghost">Ghost</Button><Button variant="danger">Danger</Button></div></Ex>
        <Ex label="States"><div className="row"><Button disabled>Disabled</Button><Button variant="primary" loading>Saving</Button><Button size="sm">Small</Button><Button icon={<Icon name="plus" />}>New workflow</Button><Button iconRight={<Icon name="chevron-down" />}>Export</Button></div></Ex>
        <Ex label="IconButton"><div className="row"><IconButton label="Refresh"><Icon name="refresh" /></IconButton><IconButton label="More" variant="ghost"><Icon name="more" /></IconButton><IconButton label="Delete" size="sm" variant="danger"><Icon name="trash" /></IconButton></div></Ex>
      </Section>

      <Section id="forms" title="Form controls" desc="Field, Input, SearchInput, Textarea, Select, Checkbox, RadioGroup, Switch, Slider, Segmented, ChoiceCard.">
        <Ex label="Input states">
          <div style={{ display: "grid", gap: 12 }}>
            <Field label="Default" hint="Shown in runs and alerts">{(id) => <Input id={id} placeholder="Workflow name" />}</Field>
            <Field label="Error" error="A name is required">{(id) => <Input id={id} aria-invalid defaultValue="" />}</Field>
            <Field label="Disabled">{(id) => <Input id={id} disabled defaultValue="Locked value" />}</Field>
          </div>
        </Ex>
        <Ex label="Search, textarea, select">
          <div style={{ display: "grid", gap: 12 }}>
            <SearchInput placeholder="Search" shortcut="⌘K" aria-label="Search" />
            <Field label="Notes">{(id) => <Textarea id={id} placeholder="Why this workflow exists" />}</Field>
            <Field label="Owner">{(id) => <Select id={id}><option>Dana Kim</option><option>Priya Shah</option></Select>}</Field>
          </div>
        </Ex>
        <Ex label="Checkbox">
          <div style={{ display: "grid", gap: 10 }}>
            <Checkbox label="Checked" defaultChecked /><Checkbox label="Unchecked" description="With a description line" />
            <Checkbox label="Indeterminate" indeterminate readOnly /><Checkbox label="Disabled" disabled />
          </div>
        </Ex>
        <Ex label="RadioGroup">
          <RadioGroup name="trigger" label="Trigger" value={radio} onChange={setRadio} options={[
            { value: "schedule", label: "On a schedule" }, { value: "event", label: "When an app sends an event" }, { value: "manual", label: "By hand", disabled: true },
          ]} />
        </Ex>
        <Ex label="Switch, slider, segmented">
          <div style={{ display: "grid", gap: 14 }}>
            <div className="row"><Switch checked={sw} onChange={setSw} label="Alerts" /><span>Alerts {sw ? "on" : "off"}</span></div>
            <Slider label="Retry delay" value={slider} onChange={setSlider} max={60} unit=" s" />
            <Segmented value={seg} onChange={setSeg} items={[{ id: "day", label: "Today" }, { id: "week", label: "7 days" }, { id: "month", label: "30 days" }]} />
          </div>
        </Ex>
        <Ex label="ChoiceCard">
          <div style={{ display: "grid", gap: 8 }} role="radiogroup" aria-label="Plan">
            <ChoiceCard title="Daily" text="Runs every weekday" selected={choice === "a"} onSelect={() => setChoice("a")} />
            <ChoiceCard title="Webhook" text="Runs when Stripe sends an event" selected={choice === "b"} onSelect={() => setChoice("b")} />
          </div>
        </Ex>
        <Ex label="InputGroup"><InputGroupExample /></Ex>
        <Ex label="PasswordInput"><PasswordInputExample /></Ex>
        <Ex label="OtpInput"><OtpInputExample /></Ex>
      </Section>

      <Section id="pickers" title="Pickers" desc="Combobox, MultiSelect, DatePicker, Calendar, NumberInput, ToggleGroup, Accordion, FileDrop.">
        <Ex label="Combobox (type to filter)">
          <Field label="Owner">{() => <Combobox label="Owner" options={OWNERS} value={owner} onChange={setOwner} placeholder="Choose an owner" />}</Field>
        </Ex>
        <Ex label="MultiSelect (Backspace removes the last tag)">
          <Field label="Connected apps">{() => <MultiSelect label="Connected apps" options={APPS} value={apps} onChange={setApps} />}</Field>
        </Ex>
        <Ex label="DatePicker">
          <Field label="Start date" hint={date ? date.toDateString() : "No date"}>{() => <DatePicker label="Start date" value={date} onChange={setDate} />}</Field>
        </Ex>
        <Ex label={`Calendar, range mode${range.start ? `: ${range.start.toLocaleDateString()} – ${range.end?.toLocaleDateString() ?? "…"}` : ""}`}>
          <Calendar range={range} onRangeChange={setRange} />
        </Ex>
        <Ex label="NumberInput and ToggleGroup">
          <div style={{ display: "grid", gap: 14 }}>
            <Field label="Retries">{() => <NumberInput value={retries} onChange={setRetries} min={0} max={10} unit="×" aria-label="Retries" />}</Field>
            <ToggleGroup label="Show" value={filters} onChange={setFilters} items={[
              { id: "failed", label: "Failed", icon: "error" }, { id: "slow", label: "Slow", icon: "clock" }, { id: "mine", label: "Mine", icon: "user" },
            ]} />
          </div>
        </Ex>
        <Ex label="FileDrop">
          <FileDrop files={files} onChange={setFiles} accept=".csv,.json,application/pdf" maxSize={5 * 1024 * 1024} hint="CSV, JSON or PDF, up to 5 MB" />
        </Ex>
        <Ex label="Accordion" wide>
          <Accordion defaultOpen={["retry"]} items={[
            { id: "retry", title: "Retry policy", meta: "3 tries", content: "Failed steps retry 3 times, five minutes apart, then the run fails and #finance-ops is told." },
            { id: "approvals", title: "Approvals", meta: "Over €1,000", content: "Two people approve any refund over €1,000 before it posts to the ledger." },
            { id: "alerts", title: "Alerts", content: "Slack #finance-ops when a run fails or is 3× slower than its median." },
          ]} />
        </Ex>
        <Ex label="DateRangePicker"><DateRangePickerExample /></Ex>
        <Ex label="TimeInput"><TimeInputExample /></Ex>
      </Section>

      <Section id="display" title="Status and display" desc="Badge, StatusChip, Tag, Avatar, AvatarGroup, Kbd, Divider, Card, StatTile, RunBars.">
        <Ex label="StatusChip: the mark's shape shows the state, not only its colour"><div className="row">{(["running", "queued", "done", "failed", "paused", "waiting", "scheduled"] as const).map((s) => <StatusChip key={s} status={s} />)}</div></Ex>
        <Ex label="Badge: soft, outline, dot for live state"><div style={{ display: "grid", gap: 8 }}>
          <div className="row"><Badge>Neutral</Badge><Badge tone="ok">Healthy</Badge><Badge tone="warn">Slow</Badge><Badge tone="bad">Failed</Badge><Badge tone="accent">3 new</Badge></div>
          <div className="row"><Badge variant="outline">Draft</Badge><Badge variant="outline" tone="accent">Beta</Badge><Badge tone="ok" dot>Live</Badge></div>
        </div></Ex>
        <Ex label="Tag (removable)"><div className="row">{tags.map((t) => <Tag key={t} onRemove={() => setTags(tags.filter((x) => x !== t))}>{t}</Tag>)}{tags.length === 0 && <Button size="sm" onClick={() => setTags(["finance", "stripe", "daily"])}>Reset</Button>}</div></Ex>
        <Ex label="Avatars and keys"><div className="row"><Avatar name="Dana Kim" /><AvatarGroup names={["Dana Kim", "Priya Shah", "Tomás Rivera", "Leo Park", "Mia Chen"]} /><Kbd>⌘K</Kbd><Kbd>Esc</Kbd></div></Ex>
        <Ex label="StatTile"><StatTile label="Oldest" value="22 min" sub="R-8837 since 10:40" /></Ex>
        <Ex label="RunBars and Divider"><RunBars runs="oooooooooooooooooosffos-" /><Divider label="or" /><Divider /></Ex>
        <Ex label="Card: outline (default), filled, raised" wide>
          <div className="doc-cols">
            <Card title="Outline" actions={<Button size="sm" variant="ghost">Edit</Button>}>The default. A border, no shadow.</Card>
            <Card variant="filled" title="Filled">A tinted ground for secondary groups.</Card>
            <Card variant="raised" title="Raised">Only for panels that float over others.</Card>
          </div>
        </Ex>
        <Ex label="Illustration" wide><IllustrationExample /></Ex>
        <Ex label="WorldClock" wide><WorldClockExample /></Ex>
        <Ex label="MediaPlayer" wide><MediaPlayerExample /></Ex>
        <Ex label="MediaPlaylist" wide><MediaPlaylistExample /></Ex>
      </Section>

      <Section id="feedback" title="Feedback and loading" desc="Banner, toast, Progress, Spinner, Skeleton, EmptyState, ErrorState, Tooltip.">
        <Ex label="Banner" wide>
          <div style={{ display: "grid", gap: 8 }}>
            <Banner title="Stripe is returning 502 errors" text="41 runs are queued behind it." action="Retry now" onAction={() => toast("Retrying")} />
            <Banner tone="warn" title="Okta token expires in 3 days" />
            <Banner tone="ok" title="Test run passed" text="214 invoices checked, nothing posted." />
          </div>
        </Ex>
        <Ex label="Toast"><div className="row"><Button onClick={() => toast("Workflow saved")}>Show toast</Button></div></Ex>
        <Ex label="Tooltip"><div className="row"><Tooltip text="Retries every 5 minutes"><Button>Hover or focus me</Button></Tooltip><Tooltip text="Below" side="bottom"><Button variant="ghost">Bottom</Button></Tooltip></div></Ex>
        <Ex label="Progress"><div style={{ display: "grid", gap: 12 }}><Progress label="API quota" value={72} /><Progress label="Near limit" value={94} tone="bad" /></div></Ex>
        <Ex label="Spinner and Skeleton">
          <div style={{ display: "grid", gap: 10 }}>
            <div className="row"><Spinner size="sm" /><Spinner /><Spinner size="lg" /></div>
            <div className="row"><Skeleton width={30} height={30} round /><div style={{ flex: 1, display: "grid", gap: 6 }}><Skeleton width="60%" /><Skeleton width="40%" height={10} /></div></div>
          </div>
        </Ex>
        <Ex label="EmptyState"><EmptyState title="No runs yet" hint="Runs appear once a workflow fires." /></Ex>
        <Ex label="ErrorState"><ErrorState detail="NetSuite did not answer within 30 seconds." onRetry={() => toast("Retrying")} /></Ex>
        <Ex label="NotificationCenter"><NotificationCenterExample /></Ex>
        <Ex label="UndoToast"><UndoToastExample /></Ex>
        <Ex label="Freshness"><FreshnessExample /></Ex>
      </Section>

      <Section id="navigation" title="Navigation" desc="Tabs, Breadcrumb, Pagination, Stepper, Tree, Filter. Sidebar, NavGroup and NavItem are shown in the app shell on the left.">
        <Ex label="Tabs" wide><Tabs value={tab} onChange={setTab} items={[{ id: "active", label: "Active · 18" }, { id: "paused", label: "Paused · 4" }, { id: "drafts", label: "Drafts · 2" }]} /></Ex>
        <Ex label="Breadcrumb"><Breadcrumb items={[{ label: "Workflows", href: "#" }, { label: "Finance", href: "#" }, { label: "Invoice recon" }]} /></Ex>
        <Ex label="Pagination"><Pagination page={page} pages={4} onChange={setPage} note={`Page ${page} of 4`} /></Ex>
        <Ex label="Stepper" wide><Stepper steps={["Trigger", "Steps", "Review"]} current={step} onGo={setStep} /></Ex>
        <Ex label="Tree">
          <Tree selected={tree} onSelect={setTree} defaultOpen={["fin"]} nodes={[
            { id: "fin", label: "Finance", count: 13, children: [{ id: "close", label: "Month-end close", count: 6 }, { id: "recon", label: "Invoice recon", count: 4 }] },
            { id: "ppl", label: "People ops", count: 5, children: [{ id: "on", label: "Onboarding", count: 3 }] },
            { id: "it", label: "IT & access", count: 6 },
          ]} />
        </Ex>
        <Ex label="Filter"><div className="row"><Filter label="Folder" value="All folders" onChange={() => {}} options={["All folders", "Finance"]} /><Filter label="Owner" value="Any owner" onChange={() => {}} options={["Any owner", "Dana Kim"]} /></div></Ex>
        <Ex label="Sidebar"><SidebarExample /></Ex>
        <Ex label="Dropdown"><DropdownExample /></Ex>
        <Ex label="Navbar" wide><NavbarExample /></Ex>
      </Section>

      <Section id="overlays" title="Overlays" desc="Menu, Popover, Modal, Drawer, CommandPalette. All close with Esc or a click outside.">
        <Ex label="Menu (arrow keys work)">
          <Menu trigger={(p) => <Button {...p} iconRight={<Icon name="chevron-down" />}>Actions</Button>} items={[
            { type: "label", label: "Run" }, { label: "Run now", icon: <Icon name="play" />, shortcut: "R", onSelect: () => toast("Run started") },
            { label: "Duplicate", icon: <Icon name="copy" />, onSelect: () => toast("Duplicated") }, { label: "Archive", icon: <Icon name="folder" />, disabled: true, onSelect: () => {} },
            { type: "divider" }, { label: "Delete", icon: <Icon name="trash" />, danger: true, onSelect: () => toast("Deleted") },
          ]} />
        </Ex>
        <Ex label="Popover">
          <Popover trigger={(p) => <Button {...p}>Filters</Button>}>
            <div style={{ display: "grid", gap: 10 }}><Checkbox label="Only failed" /><Checkbox label="Only mine" defaultChecked /></div>
          </Popover>
        </Ex>
        <Ex label="Modal, Drawer, Palette"><div className="row"><Button onClick={() => setModal(true)}>Modal</Button><Button onClick={() => setDrawer(true)}>Drawer</Button><Button onClick={openPalette}>Palette</Button></div></Ex>
        <Ex label="Confirm"><ConfirmExample /></Ex>
        <Ex label="ContextMenu"><ContextMenuExample /></Ex>
        <Ex label="HoverCard"><HoverCardExample /></Ex>
      </Section>

      <Section id="data" title="Data" desc="DataTable with sortable headers, row selection, compact density and loading. Further down: multi-sort, resizable and reorderable columns, groups with totals, bulk actions, saved views and virtual rows. Table is the simpler version.">
        <Ex label={`DataTable · ${sel.length} selected · click headers to sort`} wide>
          <div className="row" style={{ marginBottom: 10 }}><Button size="sm" onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}>Simulate loading</Button></div>
          <DataTable columns={cols} rows={ROWS} rowKey={(r) => r.id} selectable selected={sel} onSelectChange={setSel} loading={loading} />
        </Ex>
        <Ex label="Compact density, empty" wide>
          <DataTable columns={cols} rows={ROWS.slice(0, 2)} rowKey={(r) => r.id} density="compact" />
          <DataTable columns={cols} rows={[]} rowKey={(r) => r.id} empty={<EmptyState title="No runs match" hint="Clear the filters to see all runs." />} />
        </Ex>
        <Ex label="Table" wide><TableExample /></Ex>
        <Ex label="TableToolbar" wide><TableToolbarExample /></Ex>
        <Ex label="ColumnToggle" wide><ColumnToggleExample /></Ex>
        <Ex label="VirtualTable" wide><VirtualTableExample /></Ex>
        <Ex label="DescriptionList"><DescriptionListExample /></Ex>
        <Ex label="Timeline"><TimelineExample /></Ex>
        <Ex label="CodeBlock" wide><CodeBlockExample /></Ex>
        <Ex label="TableExpandable" wide><TableExpandableExample /></Ex>
        <Ex label="TableInlineEdit" wide><TableInlineEditExample /></Ex>
        <Ex label="TableCardsAndExport" wide><TableCardsAndExportExample /></Ex>
        <Ex label="TableMultiSort" wide><TableMultiSortExample /></Ex>
        <Ex label="TableColumns" wide><TableColumnsExample /></Ex>
        <Ex label="TableGroups" wide><TableGroupsExample /></Ex>
        <Ex label="TableBulkActions" wide><TableBulkActionsExample /></Ex>
        <Ex label="TableViews" wide><TableViewsExample /></Ex>
        <Ex label="TableVirtual" wide><TableVirtualExample /></Ex>
      </Section>

      <Section id="planning" title="Boards and planning" desc="KanbanBoard, SortableList, Checklist, Tour, EventCalendar, Gantt.">
        <Ex label="KanbanBoard" wide><KanbanBoardExample /></Ex>
        <Ex label="SortableList"><SortableListExample /></Ex>
        <Ex label="Checklist"><ChecklistExample /></Ex>
        <Ex label="Tour" wide><TourExample /></Ex>
        <Ex label="EventCalendar" wide><EventCalendarExample /></Ex>
        <Ex label="Gantt" wide><GanttExample /></Ex>
      </Section>

      <Section id="ops" title="Ops" desc="CronBuilder, PipelineGraph, UptimeBar, SloBurnDown, IncidentTimeline.">
        <Ex label="CronBuilder" wide><CronBuilderExample /></Ex>
        <Ex label="PipelineGraph" wide><PipelineGraphExample /></Ex>
        <Ex label="UptimeBar" wide><UptimeBarExample /></Ex>
        <Ex label="SloBurnDown" wide><SloBurnDownExample /></Ex>
        <Ex label="IncidentTimeline" wide><IncidentTimelineExample /></Ex>
      </Section>

      <Section id="forms-local" title="Forms and local inputs" desc="FormWizard, RepeatableRows, AutosaveIndicator, Eircode, IBAN, BIC, VAT, phone, address and Irish strings.">
        <Ex label="FormWizard" wide><FormWizardExample /></Ex>
        <Ex label="RepeatableRows" wide><RepeatableRowsExample /></Ex>
        <Ex label="AutosaveIndicator"><AutosaveIndicatorExample /></Ex>
        <Ex label="EircodeInput"><EircodeInputExample /></Ex>
        <Ex label="IbanInput"><IbanInputExample /></Ex>
        <Ex label="BicInput"><BicInputExample /></Ex>
        <Ex label="VatInput"><VatInputExample /></Ex>
        <Ex label="PhoneInput"><PhoneInputExample /></Ex>
        <Ex label="AddressForm" wide><AddressFormExample /></Ex>
        <Ex label="Irish strings"><IrishStringsExample /></Ex>
      </Section>

      <Section id="patterns" title="Patterns" desc="Feed and PageTitle, for activity lists and page headers.">
        <Ex label="Feed">
          <Feed items={[
            { title: "Expense sync finished", sub: "R-8839 · 212 receipts", when: "11:00", tone: "ok" },
            { title: "Invoice reconciliation failed", sub: "R-8841 · Stripe 502", when: "09:40", tone: "bad" },
            { title: "Priya Shah edited Payroll export", sub: "Changed the export folder", when: "Yesterday" },
          ]} />
        </Ex>
        <Ex label="PageTitle"><PageTitle crumbs={["Workflows", "Finance"]} title="Invoice recon" subtitle="stripe → netsuite" actions={<Button variant="primary" size="sm">Run now</Button>} /></Ex>
      </Section>

      <Section id="charts" title="Charts" desc="Plain SVG, no chart library. Colours follow the accent.">
        <Ex label="TideChart (hover, or focus and use arrow keys)"><TideChart data={RUNS} labels={HOURS} pointLabels={HOUR_LABELS} format={(v) => `${v} runs`} /></Ex>
        <Ex label="HalftoneChart"><HalftoneChart data={RUNS} labels={HOURS} /></Ex>
        <Ex label="RidgelineChart">
          <RidgelineChart series={["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, k) => ({ label: d, data: RUNS.map((v, i) => Math.max(1, v * (0.6 + ((i * (k + 3)) % 7) / 10))) }))} />
        </Ex>
        <Ex label="BarChart"><BarChart data={RUNS.slice(4, 16)} highlight={6} pointLabels={HOUR_LABELS.slice(4, 16)} format={(v) => `${v} runs`} /></Ex>
        <Ex label="AreaChart"><AreaChart data={RUNS} labels={HOURS} pointLabels={HOUR_LABELS} /></Ex>
        <Ex label="LineChart and Legend"><Legend items={[{ label: "Runs", color: "var(--accent)" }]} /><LineChart data={RUNS} labels={HOURS} pointLabels={HOUR_LABELS} /></Ex>
        <Ex label="Donut"><div className="row"><Donut parts={[{ label: "Done", value: 310, color: "var(--accent)" }, { label: "Queued", value: 22, color: "var(--warn)" }, { label: "Failed", value: 8, color: "var(--bad)" }]} /><Legend items={[{ label: "Done", color: "var(--accent)" }, { label: "Queued", color: "var(--warn)" }, { label: "Failed", color: "var(--bad)" }]} /></div></Ex>
        <Ex label="Sparkline"><div className="row"><Sparkline data={RUNS} /><Sparkline data={[...RUNS].reverse()} width={160} height={36} /></div></Ex>
        <Ex label="WorldMap (hover or click a country; focus it and use the arrow keys)" wide><WorldMapExample /></Ex>
        <Ex label="MultiLineChart"><MultiLineChartExample /></Ex>
        <Ex label="StackedBarChart"><StackedBarChartExample /></Ex>
        <Ex label="Gauge"><GaugeExample /></Ex>
        <Ex label="CalendarHeatmap" wide><CalendarHeatmapExample /></Ex>
        <Ex label="Meter"><MeterExample /></Ex>
        <Ex label="StackedAreaChart"><StackedAreaChartExample /></Ex>
        <Ex label="FunnelChart"><FunnelChartExample /></Ex>
        <Ex label="SankeyChart" wide><SankeyChartExample /></Ex>
        <Ex label="ScatterChart (hover a point, or focus and use arrow keys)"><ScatterChartExample /></Ex>
        <Ex label="BubbleChart"><BubbleChartExample /></Ex>
        <Ex label="Histogram"><HistogramExample /></Ex>
        <Ex label="WaterfallChart"><WaterfallChartExample /></Ex>
        <Ex label="HeatGrid (arrow keys move between cells)"><HeatGridExample /></Ex>
        <Ex label="RadarChart"><RadarChartExample /></Ex>
        <Ex label="BulletChart"><BulletChartExample /></Ex>
        <Ex label="Treemap" wide><TreemapExample /></Ex>
        <Ex label="CandlestickChart"><CandlestickChartExample /></Ex>
        <Ex label="ChartGroup" wide><ChartGroupExample /></Ex>
      </Section>

      <Section id="layout" title="Layout" desc="AppShell, TopBar, BottomTabs, SplitPane, Stack and DashboardGrid. The frames that hold a page together.">
        <Ex label="AppShell" wide><AppShellExample /></Ex>
        <Ex label="TopBar" wide><TopBarExample /></Ex>
        <Ex label="BottomTabs"><BottomTabsExample /></Ex>
        <Ex label="SplitPane" wide><SplitPaneExample /></Ex>
        <Ex label="Stack"><StackExample /></Ex>
        <Ex label="DashboardGrid" wide><DashboardGridExample /></Ex>
      </Section>

      <Section id="maps" title="Maps" desc="CountryMap, RegionMap, MapDrillDown, MapRoutes, MapBubbles, CountryRoute, Distances, CityLookup and DayNightMap. Plain SVG; map data loads on demand.">
        <Ex label="CountryMap" wide><CountryMapExample /></Ex>
        <Ex label="RegionMap" wide><RegionMapExample /></Ex>
        <Ex label="MapDrillDown" wide><MapDrillDownExample /></Ex>
        <Ex label="MapRoutes" wide><MapRoutesExample /></Ex>
        <Ex label="MapBubbles" wide><MapBubblesExample /></Ex>
        <Ex label="CountryRoute" wide><CountryRouteExample /></Ex>
        <Ex label="Distances" wide><DistancesExample /></Ex>
        <Ex label="CityLookup" wide><CityLookupExample /></Ex>
        <Ex label="DayNightMap" wide><DayNightMapExample /></Ex>
      </Section>

      <Modal open={modal} title="Delete workflow?" onClose={() => setModal(false)}
        actions={<><Button onClick={() => setModal(false)}>Cancel</Button><Button variant="danger" onClick={() => { setModal(false); toast("Deleted"); }}>Delete</Button></>}>
        Runs already finished stay in the history.
      </Modal>
      <Drawer open={drawer} title="Edit step" onClose={() => setDrawer(false)}
        footer={<><Button onClick={() => setDrawer(false)}>Cancel</Button><Button variant="primary" onClick={() => setDrawer(false)}>Save</Button></>}>
        <div style={{ display: "grid", gap: 14 }}>
          <Field label="Step name">{(id) => <Input id={id} defaultValue="Pull refunds" />}</Field>
          <Checkbox label="Retry failed runs" defaultChecked />
        </div>
      </Drawer>
      <CommandPalette open={palette} onClose={() => setPalette(false)} commands={[
        ...DOC_SECTIONS.map(([id, t]) => ({ id, label: `Go to ${t}`, group: "Library", run: () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }) })),
        { id: "toast", label: "Show a toast", group: "Actions", hint: "T", run: () => toast("Hello from the palette") },
        { id: "modal", label: "Open modal", group: "Actions", run: () => setModal(true) },
      ]} />
    </div>
  );
}
