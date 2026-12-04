import { useMemo, useState } from "react";
import { ALL_FLOWS, QUEUE } from "./data";
import type { Flow } from "./data";
import { Avatar, Badge, Button, Card, Table, Tabs, useToast } from "./components/ui";
import type { Column } from "./components/ui";
import { Banner, Feed, Filter, Head, Pagination, RunBars, StatTile } from "./components/kit";

/* ---------------- Workflows (comfortable + compact) ---------------- */
export function Workflows({ compact = false }: { compact?: boolean }) {
  const [tab, setTab] = useState<"active" | "paused" | "drafts" | "archived">("active");
  const [folder, setFolder] = useState("All folders");
  const [page, setPage] = useState(1);
  const perPage = compact ? 16 : 9;
  const rows = useMemo(() => {
    if (tab !== "active") return [];
    return folder === "All folders" ? ALL_FLOWS : ALL_FLOWS.filter((f) => f.route.includes(folder.toLowerCase()));
  }, [tab, folder]);
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const slice = rows.slice((page - 1) * perPage, page * perPage);

  const cols: Column<Flow>[] = [
    { key: "n", header: "Workflow", render: (f) => compact
        ? <>{f.name}<span className="tw-sub">{f.route}</span></>
        : <><div>{f.name}</div><div className="tw-sub">{f.route}</div></> },
    { key: "r", header: "Last 24 runs", render: (f) => <RunBars runs={f.runs} /> },
    { key: "s", header: "Status", render: (f) => <Badge tone={f.tone}>{f.label}</Badge> },
  ];

  return (
    <>
      <Head crumb="Workflows" title="Workflows" sub={compact ? "Compact density: 32 px rows, 16 per page" : undefined}>
        <Button>Import</Button><Button variant="primary">New workflow</Button>
      </Head>
      <Card>
        <Tabs value={tab} onChange={(t) => { setTab(t); setPage(1); }}
          items={[{ id: "active", label: "Active · 18" }, { id: "paused", label: "Paused · 4" }, { id: "drafts", label: "Drafts · 2" }, { id: "archived", label: "Archived · 7" }]} />
        <div className="row" style={{ margin: "12px 0" }}>
          <Filter label="Folder" value={folder} onChange={(v) => { setFolder(v); setPage(1); }} options={["All folders", "Stripe", "Okta", "Netsuite"]} />
          <Filter label="Owner" value="Any owner" onChange={() => {}} options={["Any owner", "Dana Kim", "Priya Shah"]} />
          <Filter label="Trigger" value="Any trigger" onChange={() => {}} options={["Any trigger", "Schedule", "Webhook", "Manual"]} />
          <span className="tw-sub" style={{ marginLeft: "auto" }}>Sorted by last run</span>
        </div>
        <div className={compact ? "tw-table--compact" : ""}>
          <Table columns={cols} rows={slice} rowKey={(f) => f.name} />
        </div>
        <Pagination page={page} pages={pages} onChange={setPage} note={`Showing ${slice.length} of ${rows.length} workflows`} />
      </Card>
    </>
  );
}

/* ---------------- Workflow detail ---------------- */
const STEPS = [
  { n: "Fetch invoices", d: "Stripe · GET /v1/invoices since the last run", t: "3.2 s", app: "S" },
  { n: "Match payouts", d: "Stripe · match invoices to payouts by amount and date", t: "1.8 s", app: "S" },
  { n: "Pull refunds", d: "Stripe · GET /v1/refunds · 3 tries, then fail", t: "36.0 s", app: "S", fail: true },
  { n: "Post to ledger", d: "NetSuite · journal entries for matched invoices", t: "4.4 s", app: "N" },
  { n: "Notify #finance-ops", d: "Slack · summary with open items", t: "0.6 s", app: "Sl" },
];
export function WorkflowDetail() {
  const toast = useToast();
  return (
    <>
      <Head crumb="Workflows / Invoice reconciliation" title="Invoice reconciliation" sub="stripe → netsuite · weekdays at 09:40 · owner Dana Kim">
        <Badge tone="ok">Active</Badge><Button onClick={() => toast("Run started")}>Run now</Button><Button>Edit</Button>
      </Head>
      <Banner tone="warn" title="3.1× slower since 09:40" text="41 runs are queued behind Stripe webhook retries." action="Pause retries · 15 min" onAction={() => toast("Retries paused for 15 min")} />
      <div className="split">
        <Card title="Steps" actions={<Button size="sm">Add step</Button>}>
          {STEPS.map((s, i) => (
            <div key={s.n} className="stepcard">
              <span className="stepcard__n">{String(i + 1).padStart(2, "0")}</span>
              <span className="app-icon">{s.app}</span>
              <div><div>{s.n}</div><div className="tw-sub">{s.d}</div></div>
              <span className="row">{s.fail && <Badge tone="bad">Failing</Badge>}<span className="tw-sub">{s.t}</span></span>
            </div>
          ))}
        </Card>
        <div style={{ display: "grid", gap: 18 }}>
          <Card title="Recent runs">
            <Feed items={[
              { title: "R-8841 failed at Pull refunds", sub: "Schedule · 41.2 s", when: "09:40", tone: "bad" },
              { title: "R-8837 queued for retry", sub: "Retry · behind 40 runs", when: "10:40" },
              { title: "R-8790 finished", sub: "Schedule · 5.9 s", when: "Yesterday", tone: "ok" },
              { title: "R-8744 finished", sub: "Schedule · 6.3 s", when: "Mon", tone: "ok" },
            ]} />
          </Card>
          <Card title="Settings">
            <div className="stat"><span>Trigger</span><span>Weekdays at 09:40</span></div>
            <div className="stat"><span>Time zone</span><span>UTC+01:00</span></div>
            <div className="stat"><span>Retries</span><span>3, five minutes apart</span></div>
            <div className="stat"><span>Approvals</span><span>Refunds over €500</span></div>
          </Card>
        </div>
      </div>
    </>
  );
}

/* ---------------- Live queue ---------------- */
export function LiveQueue() {
  const toast = useToast();
  const [shown, setShown] = useState(true);
  const [flow, setFlow] = useState("All workflows");
  const rows = flow === "All workflows" ? QUEUE : QUEUE.filter((r) => r.flow === flow);
  const cols: Column<(typeof QUEUE)[number]>[] = [
    { key: "i", header: "Run", render: (r) => <span className="tw-sub">{r.id}</span> },
    { key: "f", header: "Workflow", render: (r) => <><div>{r.flow}</div><div className="tw-sub">{r.route}</div></> },
    { key: "s", header: "Status", render: () => <Badge>Queued</Badge> },
    { key: "t", header: "Trigger", render: (r) => r.trigger },
    { key: "st", header: "Started", render: (r) => <span className="tw-sub">{r.started}</span> },
  ];
  return (
    <>
      <Head crumb="Live / Queued" title="Queued" sub="41 runs waiting behind Stripe · oldest 22 min">
        <Button onClick={() => toast("Queue paused")}>Pause queue</Button>
        <Button variant="primary" onClick={() => toast("Retrying all")}>Retry all now</Button>
      </Head>
      {shown && <Banner title="Stripe is returning 502 errors" text="41 runs are queued behind it. Tidewater retries every 5 minutes." action="Retry now" onAction={() => setShown(false)} />}
      <div className="tiles">
        <StatTile label="Waiting" value="41" sub="runs in the queue" />
        <StatTile label="Oldest" value="22 min" sub="R-8837 since 10:40" />
        <StatTile label="Next try" value="11:05" sub="then every 5 minutes" />
        <StatTile label="Blocked by" value="Stripe" sub="502 on /v1/refunds" />
      </div>
      <Card title={<>Oldest first <Badge tone="accent">41</Badge></>} actions={
        <Filter label="Workflow" value={flow} onChange={setFlow} options={["All workflows", "Invoice reconciliation", "Expense sync", "Payroll export"]} />}>
        <Table columns={cols} rows={rows} rowKey={(r) => r.id} />
      </Card>
    </>
  );
}

/* ---------------- Folder ---------------- */
export function Folder() {
  return (
    <>
      <Head crumb="Folders / Finance" title="Finance" sub="13 workflows · 3 subfolders"><Button>Share</Button><Button variant="primary">New workflow</Button></Head>
      <div className="split">
        <div style={{ display: "grid", gap: 18 }}>
          <Card title="Workflows">
            <Table rowKey={(f) => f.name} rows={ALL_FLOWS.slice(0, 5)} columns={[
              { key: "n", header: "Workflow", render: (f) => <><div>{f.name}</div><div className="tw-sub">{f.route}</div></> },
              { key: "s", header: "Status", render: (f) => <Badge tone={f.tone}>{f.label}</Badge> },
            ]} />
          </Card>
          <Card title="Subfolders">
            <div className="tiles">
              {[["Month-end close", "Close checklist, accruals, bank recs", 4], ["Invoice recon", "Stripe and NetSuite matching", 3], ["Vendors", "Renewals, onboarding, offboarding", 6]].map(([n, d, c]) => (
                <div key={n as string} className="tw-tile"><strong>{n}</strong><span className="tw-sub">{d}</span><Badge>{c} workflows</Badge></div>
              ))}
            </div>
          </Card>
          <Card title="Activity">
            <Feed items={[
              { title: "Expense sync finished", sub: "R-8839 · 212 receipts", when: "11:00", tone: "ok" },
              { title: "Invoice reconciliation failed at step 3", sub: "R-8841 · Stripe 502", when: "09:40", tone: "bad" },
              { title: "Priya Shah edited Payroll export", sub: "Changed the export folder", when: "Yesterday" },
              { title: "Tomás Rivera joined Finance", sub: "Added by Dana Kim", when: "Mon" },
            ]} />
          </Card>
        </div>
        <div style={{ display: "grid", gap: 18 }}>
          <Card title="About this folder">
            <div className="stat"><span>Runs this week</span><span>1,204</span></div>
            <div className="stat"><span>Success rate</span><span>98.9%</span></div>
            <div className="stat"><span>Median run</span><span>4.8 s</span></div>
            <div className="stat"><span>Created</span><span>2 Mar 2025</span></div>
          </Card>
          <Card title="People">
            {[["Dana Kim", "Owner"], ["Priya Shah", "Editor"], ["Tomás Rivera", "Viewer"]].map(([n, r]) => (
              <div key={n} className="person"><Avatar name={n} /><div>{n}<div className="tw-sub">{r}</div></div></div>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}
