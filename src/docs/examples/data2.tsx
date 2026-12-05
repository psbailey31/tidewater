import { useMemo, useState } from "react";
import {
  Button, CodeBlock, ColumnToggle, DataTable, DescriptionList, Filter, Icon, StatusChip, TableToolbar, Timeline, VirtualTable,
} from "../../lib";
import type { DataColumn } from "../../lib";

// #region setup
type Run = { id: string; flow: string; owner: string; items: number; status: "done" | "failed" | "running" | "queued" };
const FLOWS = ["Invoice reconciliation", "Expense sync", "Payroll export", "Vendor renewals", "Contract intake"];
const OWNERS = ["Dana Kim", "Priya Shah", "Tomás Rivera"];
const STATES: Run["status"][] = ["done", "done", "done", "failed", "running", "queued"];
const RUNS: Run[] = Array.from({ length: 2000 }, (_, i) => ({
  id: `R-${9000 - i}`, flow: FLOWS[i % 5], owner: OWNERS[i % 3], items: (i * 37) % 400, status: STATES[i % 6],
}));
// #endregion

// #region TableToolbar
export function TableToolbarExample() {
  const [q, setQ] = useState("");
  const [owner, setOwner] = useState("Any owner");
  const [hidden, setHidden] = useState<string[]>(["items"]);
  const columns: DataColumn<Run>[] = [
    { key: "id", header: "Run", render: (r) => <span className="tw-mono">{r.id}</span>, sort: (r) => r.id },
    { key: "flow", header: "Workflow", render: (r) => r.flow, sort: (r) => r.flow },
    { key: "owner", header: "Owner", render: (r) => r.owner, sort: (r) => r.owner },
    { key: "items", header: "Items", render: (r) => r.items, sort: (r) => r.items, align: "right" },
    { key: "status", header: "Status", render: (r) => <StatusChip status={r.status} /> },
  ];
  const rows = useMemo(() => RUNS.slice(0, 60).filter((r) =>
    (owner === "Any owner" || r.owner === owner) && `${r.id} ${r.flow}`.toLowerCase().includes(q.toLowerCase())), [q, owner]);
  return (
    <>
      <TableToolbar
        search={{ value: q, onChange: setQ, placeholder: "Search runs" }}
        filters={<Filter label="Owner" value={owner} onChange={setOwner} options={["Any owner", ...OWNERS]} />}
        actions={<>
          <ColumnToggle columns={columns} hidden={hidden} onChange={setHidden} locked={["id"]} />
          <Button size="sm" icon={<Icon name="download" />}>Export</Button>
        </>} />
      <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} hiddenColumns={hidden} pageSize={8} density="compact" />
    </>
  );
}
// #endregion

// #region ColumnToggle
export function ColumnToggleExample() {
  const [hidden, setHidden] = useState<string[]>([]);
  const cols = [{ key: "id", header: "Run" }, { key: "owner", header: "Owner" }, { key: "items", header: "Items" }];
  return <span className="row"><ColumnToggle columns={cols} hidden={hidden} onChange={setHidden} locked={["id"]} /><span className="tw-sub">Hidden: {hidden.join(", ") || "none"}</span></span>;
}
// #endregion

// #region VirtualTable
export function VirtualTableExample() {
  return (
    <VirtualTable rows={RUNS} rowKey={(r) => r.id} height={320} columns={[
      { key: "id", header: "Run", width: 100, render: (r) => <span className="tw-mono">{r.id}</span> },
      { key: "flow", header: "Workflow", render: (r) => r.flow },
      { key: "items", header: "Items", align: "right", width: 80, render: (r) => r.items },
      { key: "status", header: "Status", width: 120, render: (r) => <StatusChip status={r.status} /> },
    ]} />
  );
}
// #endregion

// #region DescriptionList
export function DescriptionListExample() {
  return (
    <DescriptionList columns={2} items={[
      { label: "Trigger", value: "Weekdays at 09:40" }, { label: "Time zone", value: "Europe/Dublin" },
      { label: "Owner", value: "Dana Kim" }, { label: "Retries", value: "3, five minutes apart" },
      { label: "Status", value: <StatusChip status="running" /> }, { label: "Run ID", value: <span className="tw-mono">R-8846</span> },
    ]} />
  );
}
// #endregion

// #region Timeline
export function TimelineExample() {
  return (
    <Timeline items={[
      { id: "1", title: "Fetched 214 invoices", detail: "Stripe · GET /v1/invoices", time: "09:40:02", tone: "ok", icon: "check" },
      { id: "2", title: "Matched 212 payouts", detail: "2 left for review", time: "09:40:04", tone: "ok", icon: "check" },
      { id: "3", title: "Pull refunds failed", detail: "Stripe returned 502 after 3 tries", time: "09:40:40", tone: "bad", icon: "x" },
      { id: "4", title: "Retry scheduled", detail: "Next try 09:45", time: "09:40:41", tone: "accent", icon: "clock" },
    ]} />
  );
}
// #endregion

// #region CodeBlock
export function CodeBlockExample() {
  return (
    <CodeBlock title="Response from Stripe" json={{
      error: { type: "api_error", code: "upstream_timeout", message: "Request timed out", retryable: true, attempts: 3 }, request_id: "req_8841",
    }} />
  );
}
// #endregion
