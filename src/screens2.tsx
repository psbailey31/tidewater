import { useState } from "react";
import { Badge, Button, Card, Field, Input, Switch, useToast } from "./components/ui";
import { Sparkline } from "./components/charts";

const Head = ({ crumb, title, children }: { crumb: string; title: string; children?: React.ReactNode }) => (
  <div className="top">
    <div><div className="crumb">Tidewater / {crumb}</div><h1>{title}</h1></div>
    <div className="row">{children}</div>
  </div>
);

/* New components used here: Progress, ChatBubble, Tree */
export const Progress = ({ value, tone = "accent" }: { value: number; tone?: "accent" | "warn" | "bad" }) => (
  <div className="tw-progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
    <span className={`tw-progress__bar tw-progress__bar--${tone}`} style={{ width: `${value}%` }} />
  </div>
);

/* ---------------- Integrations ---------------- */
const APPS = [
  { n: "Stripe", d: "Payments and payouts", on: true, tone: "ok" as const, s: "Connected", use: 72 },
  { n: "NetSuite", d: "Ledger and invoices", on: true, tone: "bad" as const, s: "Needs attention", use: 94 },
  { n: "Okta", d: "Identity and access", on: true, tone: "ok" as const, s: "Connected", use: 31 },
  { n: "Slack", d: "Notifications", on: false, tone: "neutral" as const, s: "Not connected", use: 0 },
  { n: "HubSpot", d: "CRM and deals", on: true, tone: "warn" as const, s: "Rate limited", use: 88 },
  { n: "Gmail", d: "Outbound email", on: false, tone: "neutral" as const, s: "Not connected", use: 0 },
];
export function Integrations() {
  const toast = useToast();
  const [apps, setApps] = useState(APPS);
  const [q, setQ] = useState("");
  return (
    <>
      <Head crumb="Integrations" title="Integrations">
        <Badge tone="bad">1 needs attention</Badge>
        <Input aria-label="Search apps" placeholder="Search apps" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 200 }} />
      </Head>
      <div className="kit">
        {apps.filter((a) => a.n.toLowerCase().includes(q.toLowerCase())).map((a) => (
          <Card key={a.n} title={a.n} actions={<Badge tone={a.tone}>{a.s}</Badge>}>
            <p style={{ margin: "0 0 12px", color: "var(--muted)" }}>{a.d}</p>
            <div className="tw-label" style={{ marginBottom: 6 }}>API quota used · {a.use}%</div>
            <Progress value={a.use} tone={a.use > 90 ? "bad" : a.use > 80 ? "warn" : "accent"} />
            <div className="row" style={{ justifyContent: "space-between", marginTop: 14 }}>
              <Switch label={`${a.n} enabled`} checked={a.on}
                onChange={(v) => { setApps((x) => x.map((i) => (i.n === a.n ? { ...i, on: v } : i))); toast(`${a.n} ${v ? "enabled" : "disabled"}`); }} />
              <Button size="sm">{a.on ? "Configure" : "Connect"}</Button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

/* ---------------- Assistant ---------------- */
type Msg = { from: "me" | "ai"; text: string; evidence?: string[]; action?: string };
export function Assistant() {
  const toast = useToast();
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "me", text: "Why is invoice reconciliation slow today?" },
    { from: "ai", text: "It has run 3.1× slower since 09:40. NetSuite is timing out and 41 runs are queued behind it.",
      evidence: ["Run 4821 · step 3 timed out after 30 s", "NetSuite quota at 94%", "Median step time 3.8 s → 11.9 s"], action: "Pause retries for 15 min" },
  ]);
  const [draft, setDraft] = useState("");
  const send = () => {
    if (!draft.trim()) return;
    setMsgs((m) => [...m, { from: "me", text: draft }, { from: "ai", text: "I'll look into that. This is a demo reply." }]);
    setDraft("");
  };
  return (
    <>
      <Head crumb="Assistant" title="Assistant" />
      <Card>
        <div className="chat">
          {msgs.map((m, i) => (
            <div key={i} className={`chat__msg chat__msg--${m.from}`}>
              <div>{m.text}</div>
              {m.evidence && (
                <ul className="chat__evidence">{m.evidence.map((e) => <li key={e} className="tw-sub">{e}</li>)}</ul>
              )}
              {m.action && <Button size="sm" variant="primary" onClick={() => toast(m.action!)}>{m.action}</Button>}
            </div>
          ))}
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <Field label="Ask about runs, workflows or approvals">
            {(id) => <Input id={id} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />}
          </Field>
          <Button variant="primary" onClick={send} style={{ alignSelf: "end" }}>Send</Button>
        </div>
      </Card>
    </>
  );
}

/* ---------------- Folders ---------------- */
type Node = { name: string; count: number; children?: Node[] };
const TREE: Node[] = [
  { name: "Finance", count: 13, children: [{ name: "Month-end close", count: 6 }, { name: "Invoice recon", count: 4 }, { name: "Vendors", count: 3 }] },
  { name: "People ops", count: 5, children: [{ name: "Onboarding", count: 3 }, { name: "Offboarding", count: 2 }] },
  { name: "IT & access", count: 6 },
];
function TreeRow({ node, depth, sel, onSel }: { node: Node; depth: number; sel: string; onSel: (n: string) => void }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <div className={`tw-tree__row ${sel === node.name ? "on" : ""}`} style={{ paddingLeft: 10 + depth * 18 }}>
        <button className="tw-tree__twist" aria-label={open ? "Collapse" : "Expand"} disabled={!node.children} onClick={() => setOpen(!open)}>
          {node.children ? (open ? "▾" : "▸") : ""}
        </button>
        <button className="tw-tree__name" onClick={() => onSel(node.name)}>{node.name}</button>
        <span className="tw-sub">{node.count}</span>
      </div>
      {open && node.children?.map((c) => <TreeRow key={c.name} node={c} depth={depth + 1} sel={sel} onSel={onSel} />)}
    </>
  );
}
export function Folders() {
  const [sel, setSel] = useState("Finance");
  return (
    <>
      <Head crumb={`Folders / ${sel}`} title={sel}><Button>New folder</Button></Head>
      <div className="grid2" style={{ gridTemplateColumns: "1fr 1.6fr" }}>
        <Card title="Folders">{TREE.map((n) => <TreeRow key={n.name} node={n} depth={0} sel={sel} onSel={setSel} />)}</Card>
        <Card title="Last 30 days">
          <div className="stat"><span>Workflows</span><span>13</span></div>
          <div className="stat"><span>Runs</span><span>9,214</span></div>
          <div className="stat"><span>Failure rate</span><span>0.6%</span></div>
          <div style={{ marginTop: 14 }}><Sparkline data={[4, 6, 5, 8, 9, 7, 11, 12, 10, 14]} width={360} height={60} /></div>
        </Card>
      </div>
    </>
  );
}
