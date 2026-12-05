import { useState } from "react";
import {
  Button, DescriptionList, Icon, Input, Segmented, formatBytes, formatCompact, formatCurrency, formatDate, formatDateRange, formatDelta,
  formatDuration, formatList, formatNumber, formatPercent, formatRelative, toCSV, useClipboard, useDebounced, useLocalStorage, useMediaQuery, usePolling,
} from "../../lib";

// #region Formatting
export function FormattingExample() {
  const [locale, setLocale] = useState("en-IE");
  const now = Date.now();
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Segmented label="Locale" value={locale} onChange={setLocale} items={[{ id: "en-IE", label: "en-IE" }, { id: "de-DE", label: "de-DE" }, { id: "fr-FR", label: "fr-FR" }, { id: "ja-JP", label: "ja-JP" }]} />
      <DescriptionList columns={2} items={[
        { label: "formatNumber(1234567.891)", value: formatNumber(1234567.891, { locale }) },
        { label: "formatCompact(2_480_000)", value: formatCompact(2_480_000, { locale }) },
        { label: 'formatCurrency(7420, "EUR")', value: formatCurrency(7420, "EUR", { locale }) },
        { label: "formatPercent(0.994)", value: formatPercent(0.994, { locale }) },
        { label: "formatDelta(0.204, percent)", value: formatDelta(0.204, { locale, percent: true }) },
        { label: "formatBytes(48_300_000)", value: formatBytes(48_300_000, { locale }) },
        { label: "formatDuration(8_040_000)", value: formatDuration(8_040_000) },
        { label: "formatDuration(3725000, clock)", value: formatDuration(3_725_000, { style: "clock" }) },
        { label: "formatRelative(-3 h)", value: formatRelative(now - 3 * 3_600_000, { locale, now }) },
        { label: 'formatDate(now, "long")', value: formatDate(now, "long", { locale }) },
        { label: "formatDateRange(3–9 Mar)", value: formatDateRange(new Date(2026, 2, 3), new Date(2026, 2, 9), { locale }) },
        { label: "formatList([...])", value: formatList(["Stripe", "NetSuite", "Slack"], { locale }) },
      ]} />
    </div>
  );
}
// #endregion

// #region Hooks
export function HooksExample() {
  const narrow = useMediaQuery("(max-width: 760px)");
  const [view, setView] = useLocalStorage<"list" | "board">("tw-docs-view", "list");
  const { copy, copied } = useClipboard();
  const [q, setQ] = useState("");
  const query = useDebounced(q, 400);
  const [ticks, setTicks] = useState(0);
  const { lastRun, refresh } = usePolling(() => setTicks((t) => t + 1), 5000);
  return (
    <DescriptionList items={[
      { label: "useMediaQuery", value: narrow ? "Narrow window (≤ 760px)" : "Wide window (> 760px)" },
      { label: "useLocalStorage", value: <Segmented label="View" size="sm" value={view} onChange={setView} items={[{ id: "list", label: "List" }, { id: "board", label: "Board" }]} /> },
      { label: "useClipboard", value: <Button size="sm" icon={<Icon name={copied ? "check" : "copy"} />} onClick={() => copy("R-8841")}>{copied ? "Copied" : "Copy R-8841"}</Button> },
      { label: "useDebounced", value: <div className="row"><Input aria-label="Search" placeholder="Type…" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 160 }} /><span className="tw-sub">Searching: “{query}”</span></div> },
      { label: "usePolling", value: <div className="row"><span className="tw-num">{ticks} polls, last {lastRun?.toLocaleTimeString() ?? "–"}</span><Button size="sm" variant="ghost" onClick={() => void refresh()}>Poll now</Button></div> },
    ]} />
  );
}
// #endregion

// #region CSV
export function CSVExample() {
  const rows = [
    { id: "R-8841", flow: "Invoice reconciliation", items: 1204, note: 'Stripe said "502"' },
    { id: "R-8842", flow: "Payroll, monthly", items: 88, note: "" },
  ];
  const csv = toCSV(rows, [
    { key: "id", header: "Run", render: (r) => r.id },
    { key: "flow", header: "Workflow", render: (r) => r.flow },
    { key: "items", header: "Items", render: (r) => r.items },
    { key: "note", header: "Note", render: (r) => r.note },
  ]);
  return <pre className="tw-mono" style={{ margin: 0, whiteSpace: "pre-wrap" }}>{csv}</pre>;
}
// #endregion
