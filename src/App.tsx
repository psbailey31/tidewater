import { useEffect, useState } from "react";
import { AreaChart, BarChart, Donut, LineChart, Sparkline, TideChart } from "./components/charts";
import {
  Avatar, Badge, Button, Card, EmptyState, Field, Input, Kbd, Modal, Segmented, Select, Switch, Table, Tabs, useToast,
} from "./components/ui";
import type { Column } from "./components/ui";

const ACCENTS = ["#7fd6c2", "#b9c6ff", "#f2c46d", "#f2877d"];
const HOURS = ["00", "06", "12", "18", "24"];
const RUNS = [2, 3, 2, 4, 6, 9, 14, 22, 30, 38, 44, 40, 36, 33, 38, 42, 35, 28, 22, 18, 14, 10, 6, 4];

type Flow = { name: string; route: string; trend: number[]; status: "ok" | "warn" | "bad"; label: string };
const FLOWS: Flow[] = [
  { name: "Invoice reconciliation", route: "stripe → netsuite", trend: [4, 5, 4, 7, 9, 8, 12, 14], status: "bad", label: "Slow 3.1×" },
  { name: "Employee onboarding", route: "rippling → okta", trend: [3, 3, 4, 3, 4, 4, 3, 4], status: "ok", label: "Healthy" },
  { name: "Quarterly access review", route: "cron → okta", trend: [1, 1, 2, 1, 1, 2, 1, 1], status: "warn", label: "Waiting on you" },
  { name: "Vendor renewals", route: "hubspot → gmail", trend: [6, 5, 6, 7, 6, 7, 6, 6], status: "ok", label: "Healthy" },
];
const APPROVALS = [
  { id: "AR-214", title: "Okta admin for Leo Park", meta: "Access review · Tomás Rivera", age: "12m" },
  { id: "RF-089", title: "Refund €7,420 to Northwind", meta: "Over the €5,000 auto-limit", age: "34m" },
];

export function App() {
  const toast = useToast();
  const [theme, setTheme] = useState<"dusk" | "sand">("dusk");
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [range, setRange] = useState<"today" | "7d" | "30d">("today");
  const [chart, setChart] = useState<"tide" | "bars" | "area" | "line">("tide");
  const [tab, setTab] = useState<"active" | "paused" | "drafts">("active");
  const [modal, setModal] = useState(false);
  const [pending, setPending] = useState(APPROVALS);
  const [alerts, setAlerts] = useState(true);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.style.setProperty("--accent", accent); }, [accent]);

  const cols: Column<Flow>[] = [
    { key: "n", header: "Workflow", render: (f) => <><div>{f.name}</div><div className="tw-sub">{f.route}</div></> },
    { key: "t", header: "Last 8 runs", render: (f) => <Sparkline data={f.trend} /> },
    { key: "s", header: "Status", render: (f) => <Badge tone={f.status}>{f.label}</Badge> },
  ];

  const decide = (id: string, verb: string) => {
    setPending((p) => p.filter((a) => a.id !== id));
    toast(`${id} ${verb}`);
  };

  return (
    <div className="app">
      <aside className="side">
        <div className="side__brand"><span className="side__logo" />Tidewater</div>
        <a className="on" href="#overview">Overview</a>
        <a href="#flows">Workflows <Badge>24</Badge></a>
        <a href="#approvals">Approvals {pending.length > 0 && <Badge tone="accent">{pending.length}</Badge>}</a>
        <a href="#history">Run history</a>
        <div className="side__group">Kit</div>
        <a href="#kit">Components</a>
      </aside>

      <main className="main">
        <div className="top">
          <div>
            <div className="crumb">Tidewater / Overview</div>
            <h1>Overview</h1>
          </div>
          <div className="row">
            <Segmented value={theme} onChange={setTheme} items={[{ id: "dusk", label: "Dusk" }, { id: "sand", label: "Sand" }]} />
            <div className="swatches">
              {ACCENTS.map((c) => (
                <button key={c} className="swatch" style={{ background: c }} aria-label={`Accent ${c}`} aria-pressed={accent === c} onClick={() => setAccent(c)} />
              ))}
            </div>
            <Segmented value={range} onChange={setRange} items={[{ id: "today", label: "Today" }, { id: "7d", label: "7 days" }, { id: "30d", label: "30 days" }]} />
            <Button variant="primary" onClick={() => setModal(true)}>New workflow</Button>
          </div>
        </div>

        <Card
          title="Runs today"
          actions={
            <Segmented value={chart} onChange={setChart}
              items={[{ id: "tide", label: "Tide" }, { id: "bars", label: "Bars" }, { id: "area", label: "Area" }, { id: "line", label: "Line" }]} />
          }
        >
          <div className="hero">
            <div>
              <div className="big">340</div>
              <div style={{ margin: "8px 0 12px" }}><Badge tone="ok">+20.4% vs last week</Badge></div>
              <div className="stat"><span>Success rate</span><span>99.4%</span></div>
              <div className="stat"><span>Median run</span><span>4.1 s</span></div>
              <div className="stat"><span>Peak</span><span>09:00</span></div>
            </div>
            <div>
              {chart === "tide" && <TideChart data={RUNS} labels={HOURS} />}
              {chart === "bars" && <BarChart data={RUNS} labels={HOURS} highlight={10} />}
              {chart === "area" && <AreaChart data={RUNS} labels={HOURS} />}
              {chart === "line" && <LineChart data={RUNS} labels={HOURS} />}
            </div>
          </div>
        </Card>

        <div className="grid2" id="flows">
          <Card title="Workflows" actions={<Button size="sm" variant="ghost">All 24</Button>}>
            <Tabs value={tab} onChange={setTab} items={[{ id: "active", label: "Active" }, { id: "paused", label: "Paused" }, { id: "drafts", label: "Drafts" }]} />
            <Table columns={cols} rows={tab === "active" ? FLOWS : []} rowKey={(f) => f.name}
              empty={<EmptyState title={`No ${tab} workflows`} hint="Create one to see it here." />} />
          </Card>

          <div id="approvals">
            <Card title={<>Needs you <Badge tone="accent">{pending.length}</Badge></>}>
              <div className="queue">
                {pending.length === 0 && <EmptyState title="All clear" hint="Nothing is waiting on you." />}
                {pending.map((a) => (
                  <div key={a.id} className="q-item">
                    <div className="row" style={{ justifyContent: "space-between" }}>
                      <span className="tw-sub">{a.id}</span><span className="tw-sub">{a.age}</span>
                    </div>
                    <div>{a.title}</div>
                    <div className="tw-sub">{a.meta}</div>
                    <div className="row">
                      <Button size="sm" variant="primary" onClick={() => decide(a.id, "approved")}>Approve</Button>
                      <Button size="sm" onClick={() => decide(a.id, "declined")}>Decline</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        <div className="kit" id="kit">
          <Card title="Outcomes">
            <div className="row" style={{ gap: 18 }}>
              <Donut parts={[
                { label: "Done", value: 310, color: "var(--accent)" },
                { label: "Queued", value: 22, color: "var(--warn)" },
                { label: "Failed", value: 8, color: "var(--bad)" },
              ]} />
              <div className="tw-sub" style={{ display: "grid", gap: 4 }}>
                <span>● Done 310</span><span>● Queued 22</span><span>● Failed 8</span>
              </div>
            </div>
          </Card>
          <Card title="Form controls">
            <div style={{ display: "grid", gap: 12 }}>
              <Field label="Workflow name" hint="Shown in the sidebar">{(id) => <Input id={id} placeholder="Invoice recon" />}</Field>
              <Field label="Owner" error="Pick an owner">{(id) => <Select id={id} aria-invalid defaultValue=""><option value="" disabled>Choose…</option><option>Dana Kim</option></Select>}</Field>
              <div className="row"><Switch checked={alerts} onChange={setAlerts} label="Alerts" /><span>Alerts</span><Kbd>⌘K</Kbd></div>
            </div>
          </Card>
          <Card title="Team">
            <div className="row">
              <Avatar name="Dana Kim" /><Avatar name="Leo Park" /><Avatar name="Tomás Rivera" />
              <Badge tone="ok">Online</Badge><Badge tone="warn">Away</Badge><Badge tone="bad">Blocked</Badge>
            </div>
          </Card>
        </div>
      </main>

      <Modal open={modal} title="New workflow" onClose={() => setModal(false)}
        actions={<><Button onClick={() => setModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => { setModal(false); toast("Workflow created"); }}>Create</Button></>}>
        Give it a name and an owner. You can change both later.
      </Modal>
    </div>
  );
}
