import { useState } from "react";
import { AreaChart, BarChart, Donut, LineChart, Sparkline, TideChart } from "./components/charts";
import {
  Avatar, Badge, Button, Card, EmptyState, Field, Input, Kbd, Modal, Segmented, Select, Switch, Table, Tabs, useToast,
} from "./components/ui";
import type { Column } from "./components/ui";

export type Chart = "tide" | "bars" | "area" | "line";
const HOURS = ["00", "06", "12", "18", "24"];
const RUNS = [2, 3, 2, 4, 6, 9, 14, 22, 30, 38, 44, 40, 36, 33, 38, 42, 35, 28, 22, 18, 14, 10, 6, 4];

const Head = ({ crumb, title, children }: { crumb: string; title: string; children?: React.ReactNode }) => (
  <div className="top">
    <div><div className="crumb">Tidewater / {crumb}</div><h1>{title}</h1></div>
    <div className="row">{children}</div>
  </div>
);

export function MainChart({ kind }: { kind: Chart }) {
  return kind === "tide" ? <TideChart data={RUNS} labels={HOURS} />
    : kind === "bars" ? <BarChart data={RUNS} labels={HOURS} highlight={10} />
    : kind === "area" ? <AreaChart data={RUNS} labels={HOURS} />
    : <LineChart data={RUNS} labels={HOURS} />;
}

/* ---------------- Overview ---------------- */
type Flow = { name: string; route: string; trend: number[]; status: "ok" | "warn" | "bad"; label: string };
const FLOWS: Flow[] = [
  { name: "Invoice reconciliation", route: "stripe → netsuite", trend: [4, 5, 4, 7, 9, 8, 12, 14], status: "bad", label: "Slow 3.1×" },
  { name: "Employee onboarding", route: "rippling → okta", trend: [3, 3, 4, 3, 4, 4, 3, 4], status: "ok", label: "Healthy" },
  { name: "Quarterly access review", route: "cron → okta", trend: [1, 1, 2, 1, 1, 2, 1, 1], status: "warn", label: "Waiting on you" },
  { name: "Vendor renewals", route: "hubspot → gmail", trend: [6, 5, 6, 7, 6, 7, 6, 6], status: "ok", label: "Healthy" },
];
const flowCols: Column<Flow>[] = [
  { key: "n", header: "Workflow", render: (f) => <><div>{f.name}</div><div className="tw-sub">{f.route}</div></> },
  { key: "t", header: "Last 8 runs", render: (f) => <Sparkline data={f.trend} /> },
  { key: "s", header: "Status", render: (f) => <Badge tone={f.status}>{f.label}</Badge> },
];

export type Approval = { id: string; title: string; meta: string; age: string };
export const APPROVALS: Approval[] = [
  { id: "AR-214", title: "Okta admin for Leo Park", meta: "Access review · Tomás Rivera", age: "12m" },
  { id: "RF-089", title: "Refund €7,420 to Northwind", meta: "Over the €5,000 auto-limit", age: "34m" },
  { id: "VD-031", title: "Remove 3 stale vendors", meta: "Vendor renewals · no activity for 18 months", age: "1h" },
];

function Queue({ items, onDecide }: { items: Approval[]; onDecide: (id: string, verb: string) => void }) {
  if (!items.length) return <EmptyState title="All clear" hint="Nothing is waiting on you." />;
  return (
    <div className="queue">
      {items.map((a) => (
        <div key={a.id} className="q-item">
          <div className="row" style={{ justifyContent: "space-between" }}><span className="tw-sub">{a.id}</span><span className="tw-sub">{a.age}</span></div>
          <div>{a.title}</div><div className="tw-sub">{a.meta}</div>
          <div className="row">
            <Button size="sm" variant="primary" onClick={() => onDecide(a.id, "approved")}>Approve</Button>
            <Button size="sm" onClick={() => onDecide(a.id, "declined")}>Decline</Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Overview({ chart, setChart, pending, decide, openModal }: {
  chart: Chart; setChart: (c: Chart) => void; pending: Approval[]; decide: (id: string, v: string) => void; openModal: () => void;
}) {
  const [range, setRange] = useState<"today" | "7d" | "30d">("today");
  const [tab, setTab] = useState<"active" | "paused" | "drafts">("active");
  return (
    <>
      <Head crumb="Overview" title="Overview">
        <Segmented value={range} onChange={setRange} items={[{ id: "today", label: "Today" }, { id: "7d", label: "7 days" }, { id: "30d", label: "30 days" }]} />
        <Button variant="primary" onClick={openModal}>New workflow</Button>
      </Head>
      <Card title="Runs today" actions={
        <Segmented value={chart} onChange={setChart} items={[{ id: "tide", label: "Tide" }, { id: "bars", label: "Bars" }, { id: "area", label: "Area" }, { id: "line", label: "Line" }]} />}>
        <div className="hero">
          <div>
            <div className="big">340</div>
            <div style={{ margin: "8px 0 12px" }}><Badge tone="ok">+20.4% vs last week</Badge></div>
            <div className="stat"><span>Success rate</span><span>99.4%</span></div>
            <div className="stat"><span>Median run</span><span>4.1 s</span></div>
            <div className="stat"><span>Peak</span><span>09:00</span></div>
          </div>
          <MainChart kind={chart} />
        </div>
      </Card>
      <div className="grid2">
        <Card title="Workflows">
          <Tabs value={tab} onChange={setTab} items={[{ id: "active", label: "Active" }, { id: "paused", label: "Paused" }, { id: "drafts", label: "Drafts" }]} />
          <Table columns={flowCols} rows={tab === "active" ? FLOWS : []} rowKey={(f) => f.name}
            empty={<EmptyState title={`No ${tab} workflows`} hint="Create one to see it here." />} />
        </Card>
        <Card title={<>Needs you <Badge tone="accent">{pending.length}</Badge></>}><Queue items={pending} onDecide={decide} /></Card>
      </div>
    </>
  );
}

/* ---------------- Approvals ---------------- */
export function Approvals({ pending, decide }: { pending: Approval[]; decide: (id: string, v: string) => void }) {
  return (
    <>
      <Head crumb="Approvals" title="Approvals"><Badge tone="accent">{pending.length} waiting</Badge></Head>
      <Card title="Queue"><Queue items={pending} onDecide={decide} /></Card>
      <Card title="Decided today">
        <Table rowKey={(r) => r[0]} rows={[["AR-210", "Sandbox access for Mia", "Approved"], ["RF-081", "Refund €310 to Acme", "Declined"]]}
          columns={[
            { key: "i", header: "ID", render: (r) => <span className="tw-sub">{r[0]}</span> },
            { key: "t", header: "Request", render: (r) => r[1] },
            { key: "s", header: "Outcome", render: (r) => <Badge tone={r[2] === "Approved" ? "ok" : "bad"}>{r[2]}</Badge> },
          ]} />
      </Card>
    </>
  );
}

/* ---------------- Run detail ---------------- */
export function RunDetail() {
  const toast = useToast();
  const steps = [
    { n: "Fetch Stripe payouts", t: "1.2 s", s: "ok" }, { n: "Match to ledger", t: "3.8 s", s: "ok" },
    { n: "Post to NetSuite", t: "timeout after 30 s", s: "bad" }, { n: "Notify #finance", t: "skipped", s: "idle" },
  ];
  return (
    <>
      <Head crumb="Run history / run-4821" title="Invoice reconciliation">
        <Badge tone="bad">Failed</Badge>
        <Button onClick={() => toast("Run queued again")}>Retry</Button>
        <Button variant="primary" onClick={() => toast("Paused retries for 15 min")}>Pause retries</Button>
      </Head>
      <div className="grid2">
        <Card title="Steps">
          <div className="steps">
            {steps.map((s) => (
              <div key={s.n} className="step">
                <span className={`step__dot ${s.s === "bad" ? "step__dot--bad" : s.s === "idle" ? "step__dot--idle" : ""}`} />
                <span>{s.n}</span><span className="tw-sub">{s.t}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="What broke">
          <p style={{ marginTop: 0 }}>NetSuite did not answer within 30 seconds. 41 runs are queued behind this one.</p>
          <div className="stat"><span>Started</span><span>11:02</span></div>
          <div className="stat"><span>Trigger</span><span>Webhook</span></div>
          <div className="stat"><span>Attempt</span><span>3 of 5</span></div>
        </Card>
      </div>
    </>
  );
}

/* ---------------- Components gallery ---------------- */
export function Gallery() {
  const toast = useToast();
  const [on, setOn] = useState(true);
  const [modal, setModal] = useState(false);
  return (
    <>
      <Head crumb="Kit" title="Components" />
      <div className="kit">
        <Card title="Buttons">
          <div className="row">
            <Button>Default</Button><Button variant="primary">Primary</Button><Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button><Button disabled>Disabled</Button><Button size="sm">Small</Button>
          </div>
        </Card>
        <Card title="Badges, keys, avatars">
          <div className="row">
            <Badge>Neutral</Badge><Badge tone="ok">Healthy</Badge><Badge tone="warn">Slow</Badge><Badge tone="bad">Failed</Badge>
            <Badge tone="accent">New</Badge><Kbd>⌘K</Kbd><Avatar name="Dana Kim" /><Avatar name="Leo Park" />
          </div>
        </Card>
        <Card title="Form controls">
          <div style={{ display: "grid", gap: 12 }}>
            <Field label="Workflow name" hint="Shown in the sidebar">{(id) => <Input id={id} placeholder="Invoice recon" />}</Field>
            <Field label="Owner" error="Pick an owner">{(id) => <Select id={id} aria-invalid defaultValue=""><option value="" disabled>Choose…</option><option>Dana Kim</option></Select>}</Field>
            <div className="row"><Switch checked={on} onChange={setOn} label="Alerts" /><span>Alerts</span></div>
          </div>
        </Card>
        <Card title="Overlays">
          <div className="row"><Button onClick={() => setModal(true)}>Open modal</Button><Button onClick={() => toast("Saved")}>Show toast</Button></div>
        </Card>
        <Card title="Empty state"><EmptyState title="No runs yet" hint="Runs appear once a workflow fires." /></Card>
        <Card title="Donut">
          <Donut parts={[{ label: "Done", value: 310, color: "var(--accent)" }, { label: "Queued", value: 22, color: "var(--warn)" }, { label: "Failed", value: 8, color: "var(--bad)" }]} />
        </Card>
        <Card title="Tide"><TideChart data={RUNS} /></Card>
        <Card title="Bars"><BarChart data={RUNS.slice(0, 12)} /></Card>
        <Card title="Area"><AreaChart data={RUNS} /></Card>
        <Card title="Line"><LineChart data={RUNS} /></Card>
        <Card title="Sparkline"><Sparkline data={RUNS} width={220} height={40} /></Card>
      </div>
      <Modal open={modal} title="Example modal" onClose={() => setModal(false)} actions={<Button variant="primary" onClick={() => setModal(false)}>Close</Button>}>
        Modals close with Esc or a click outside.
      </Modal>
    </>
  );
}
