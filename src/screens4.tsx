import { useState } from "react";
import { Badge, Button, Card, Field, Input, Select, Switch, useToast } from "./components/ui";
import { Banner, ChoiceCard, Head, StatTile, Stepper } from "./components/kit";

/* ---------------- New workflow (3-step wizard) ---------------- */
const STEP_NAMES = ["Trigger", "Steps", "Review"];
type Trig = "schedule" | "event" | "manual";
type Step = { n: string; d: string; app: string; tested: boolean };

export function NewWorkflow({ start = 0 }: { start?: number }) {
  const toast = useToast();
  const [cur, setCur] = useState(start);
  const [trig, setTrig] = useState<Trig>("schedule");
  const [name, setName] = useState("Invoice reconciliation");
  const [holidays, setHolidays] = useState(true);
  const [steps] = useState<Step[]>([
    { n: "Fetch invoices", d: "Stripe · List invoices created yesterday", app: "S", tested: true },
    { n: "Match payouts", d: "Stripe · Match each invoice to a payout", app: "S", tested: true },
    { n: "Pull refunds", d: "Stripe · List refunds since the last run", app: "S", tested: false },
    { n: "Post to ledger", d: "NetSuite · One journal entry per matched invoice", app: "N", tested: false },
  ]);
  const [sel, setSel] = useState(2);
  const [retry, setRetry] = useState(true);
  const [ask, setAsk] = useState(false);

  return (
    <>
      <Head crumb="Workflows / New" title="New workflow">
        <Button variant="ghost">Save draft</Button>
      </Head>
      <Stepper steps={STEP_NAMES} current={cur} onGo={setCur} />

      {cur === 0 && (
        <div className="split">
          <Card title="How should it start?">
            <div className="choices" role="radiogroup" aria-label="Trigger">
              <ChoiceCard title="On a schedule" text="Every day, every weekday or on set dates." selected={trig === "schedule"} onSelect={() => setTrig("schedule")} />
              <ChoiceCard title="When an app sends an event" text="Stripe, NetSuite, Slack or any webhook." selected={trig === "event"} onSelect={() => setTrig("event")} />
              <ChoiceCard title="By hand" text="Someone presses Run now." selected={trig === "manual"} onSelect={() => setTrig("manual")} />
            </div>
            {trig === "schedule" && (
              <div style={{ display: "grid", gap: 14, marginTop: 20 }}>
                <div className="row">
                  <Field label="Repeat">{(id) => <Select id={id}><option>Every weekday</option><option>Every day</option></Select>}</Field>
                  <Field label="At">{(id) => <Input id={id} defaultValue="09:40" />}</Field>
                  <Field label="Time zone">{(id) => <Select id={id}><option>Berlin, UTC+1</option><option>Dublin, UTC+0</option></Select>}</Field>
                </div>
                <Field label="Name" hint="Shown in runs, alerts and approvals.">{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} />}</Field>
                <div className="row"><Switch checked={holidays} onChange={setHolidays} label="Skip public holidays" /><span>Skip public holidays</span></div>
              </div>
            )}
          </Card>
          <div style={{ display: "grid", gap: 18 }}>
            <Card title="Next 3 runs"><div className="stat"><span>Wed 25 Nov</span><span>09:40</span></div><div className="stat"><span>Thu 26 Nov</span><span>09:40</span></div><div className="stat"><span>Fri 27 Nov</span><span>09:40</span></div></Card>
            <Card title="Summary">
              <div className="stat"><span>Name</span><span>{name}</span></div>
              <div className="stat"><span>Trigger</span><span>{trig === "schedule" ? "Weekdays at 09:40" : trig === "event" ? "App event" : "By hand"}</span></div>
              <div className="stat"><span>Steps</span><span>None yet</span></div>
              <div className="stat"><span>Owner</span><span>Dana Kim</span></div>
            </Card>
            <Card title="Start from a template"><div className="chips">{["Invoice reconciliation", "Vendor renewals", "Payroll export"].map((t) => <button key={t} className="chip">{t}</button>)}</div></Card>
          </div>
        </div>
      )}

      {cur === 1 && (
        <div className="split">
          <Card title="What should it do?" actions={<Button size="sm">Add step</Button>}>
            {steps.map((s, i) => (
              <button key={s.n} className="stepcard" onClick={() => setSel(i)} style={{ width: "100%", background: sel === i ? "var(--surface-2)" : "none", border: 0, textAlign: "left", color: "inherit", cursor: "pointer" }}>
                <span className="stepcard__n">{i + 1}</span><span className="app-icon">{s.app}</span>
                <span><div>{s.n}</div><div className="tw-sub">{s.d}</div></span>
                <Badge tone={s.tested ? "ok" : "neutral"}>{s.tested ? "Tested" : "Not tested"}</Badge>
              </button>
            ))}
          </Card>
          <Card title={steps[sel].n} actions={<span className="tw-sub">STEP {sel + 1} OF {steps.length}</span>}>
            <div style={{ display: "grid", gap: 14 }}>
              <Field label="App">{(id) => <Select id={id}><option>Stripe</option><option>NetSuite</option></Select>}</Field>
              <Field label="Action">{(id) => <Select id={id}><option>List refunds</option><option>List invoices</option></Select>}</Field>
              <Field label="Since">{(id) => <Select id={id}><option>Last successful run</option><option>Yesterday</option></Select>}</Field>
              <div className="row"><Switch checked={retry} onChange={setRetry} label="Retry failed runs" /><span>Retry failed runs<div className="tw-sub">Up to 3 times, 5 minutes apart.</div></span></div>
              <div className="row"><Switch checked={ask} onChange={setAsk} label="Ask before posting" /><span>Ask before posting</span></div>
              <div className="row"><Button onClick={() => toast("Step passed")}>Test this step</Button><Button variant="danger">Remove</Button></div>
            </div>
          </Card>
        </div>
      )}

      {cur === 2 && (
        <div className="split">
          <Card title="Check and publish">
            <Banner tone="ok" title="Test run passed" text="214 invoices checked, 2 refunds found, nothing posted. Took 3.4 s." />
            <div style={{ marginTop: 12 }}>
              {[["Name", "Invoice reconciliation"], ["Trigger", "Weekdays at 09:40, Berlin time, skips public holidays"], ["Steps", "4 steps in Stripe and NetSuite"],
                ["Approvals", "Two people before anything over €1,000 is posted"], ["Alerts", "#finance-ops in Slack when a run fails"], ["Owner", "Dana Kim"]].map(([k, v]) => (
                <div key={k} className="stat"><span>{k}</span><span style={{ textAlign: "right" }}>{v}</span></div>
              ))}
            </div>
            <div className="row" style={{ justifyContent: "flex-end", marginTop: 16 }}>
              <Button onClick={() => setCur(1)}>Back</Button>
              <Button variant="primary" onClick={() => toast("Workflow published")}>Publish workflow</Button>
            </div>
          </Card>
          <Card title="Test run" actions={<Badge tone="ok">Passed</Badge>}>
            <div className="tw-sub" style={{ marginBottom: 8 }}>11:05:48 · 3.4 s · dry run</div>
            {[["Fetch invoices", "214 invoices", "1.2 s"], ["Match payouts", "212 matched, 2 left for review", "0.9 s"], ["Pull refunds", "2 refunds", "0.8 s"], ["Post to ledger", "Dry run: 212 entries ready, none posted", "0.5 s"]].map(([n, d, t]) => (
              <div key={n} className="step"><span className="step__dot" /><span>{n}<div className="tw-sub">{d}</div></span><span className="tw-sub">{t}</span></div>
            ))}
          </Card>
        </div>
      )}

      {cur < 2 && (
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <Button disabled={cur === 0} onClick={() => setCur(cur - 1)}>Back</Button>
          <Button variant="primary" onClick={() => setCur(cur + 1)}>Continue</Button>
        </div>
      )}
    </>
  );
}

/* ---------------- Integrations ---------------- */
type App = { k: string; n: string; cat: string; d: string; state: "ok" | "bad" | "off" };
const APPS: App[] = [
  { k: "S", n: "Stripe", cat: "Payments", d: "Invoices, refunds and payouts for reconciliation.", state: "ok" },
  { k: "N", n: "NetSuite", cat: "Ledger", d: "Posts matched invoices and journal entries.", state: "ok" },
  { k: "Sl", n: "Slack", cat: "Messages", d: "Alerts, approvals and the weekly digest.", state: "ok" },
  { k: "O", n: "Okta", cat: "Identity", d: "Admin roles and access reviews. Token expires Friday.", state: "bad" },
  { k: "R", n: "Rippling", cat: "HR", d: "New hires, role changes and leavers.", state: "ok" },
  { k: "G", n: "Gusto", cat: "Payroll", d: "Payroll runs and exports to the ledger.", state: "ok" },
  { k: "Ra", n: "Ramp", cat: "Spend", d: "Card spend and receipts for expense sync.", state: "ok" },
  { k: "D", n: "DocuSign", cat: "Contracts", d: "Signed contracts land in Drive and Notion.", state: "ok" },
  { k: "L", n: "Linear", cat: "Issues", d: "Open issues for failed runs and laptop returns.", state: "off" },
];
export function Integrations() {
  const toast = useToast();
  const [apps, setApps] = useState(APPS);
  const [alert, setAlert] = useState(true);
  const act = (n: string) => {
    setApps((a) => a.map((x) => (x.n === n ? { ...x, state: "ok", d: x.d.replace(" Token expires Friday.", "") } : x)));
    setAlert(false);
    toast(`${n} updated`);
  };
  const count = (s: App["state"]) => apps.filter((a) => a.state === s).length;
  return (
    <>
      <Head crumb="Integrations" title="Integrations" sub="Connected apps and the ones you can add."><Button variant="primary">Browse 24 more</Button></Head>
      {alert && <Banner tone="warn" title="Okta token expires in 3 days" text="Reconnect before Friday or Quarterly access review pauses." action="Reconnect Okta" onAction={() => act("Okta")} />}
      <div className="tiles">
        <StatTile label="Connected" value={String(count("ok"))} />
        <StatTile label="Needs attention" value={String(count("bad"))} />
        <StatTile label="Available" value="24" />
      </div>
      <div className="kit">
        {apps.map((a) => (
          <Card key={a.n}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span className="row"><span className="app-icon">{a.k}</span><span><strong>{a.n}</strong><div className="tw-sub">{a.cat.toUpperCase()}</div></span></span>
              <Badge tone={a.state === "ok" ? "ok" : a.state === "bad" ? "warn" : "neutral"}>{a.state === "ok" ? "Connected" : a.state === "bad" ? "Needs attention" : "Not connected"}</Badge>
            </div>
            <p style={{ color: "var(--muted)", margin: "12px 0" }}>{a.d}</p>
            <Button size="sm" variant={a.state === "ok" ? "default" : "primary"} onClick={() => a.state === "ok" ? toast(`Managing ${a.n}`) : act(a.n)}>
              {a.state === "ok" ? "Manage" : a.state === "bad" ? "Reconnect" : "Connect"}
            </Button>
          </Card>
        ))}
      </div>
    </>
  );
}

/* ---------------- Assistant ---------------- */
type Msg = { from: "me" | "ai"; text: string; evidence?: [string, string][]; actions?: string[] };
const FIRST: Msg[] = [
  { from: "me", text: "Why is Invoice reconciliation slow today?" },
  { from: "ai", text: "It is 3.1× slower since 09:40. Step 3, Pull refunds, keeps getting 502 from Stripe, and every try waits for the timeout before the next one starts.",
    evidence: [["Failed runs today", "2 · R-8841 and R-8835"], ["Queued behind it", "41 runs"], ["Stripe status", "Degraded since 09:31"]],
    actions: ["Pause retries · 15 min", "Open R-8841"] },
];
export function Assistant() {
  const toast = useToast();
  const [msgs, setMsgs] = useState<Msg[]>(FIRST);
  const [draft, setDraft] = useState("");
  const [chat, setChat] = useState("Why is invoice recon slow?");
  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: "me", text }, { from: "ai", text: "Looking into that. This is a demo reply." }]);
    setDraft("");
  };
  const chats = [["TODAY", ["Why is invoice recon slow?", "Draft a retry rule for Stripe"]], ["EARLIER", ["Who approved Okta admin last week?", "Summarise yesterday's failures", "Vendors with no activity in 90 days"]]] as const;
  return (
    <>
      <Head crumb="Assistant" title="Assistant" sub="Answers from your runs, workflows and approvals"><Button onClick={() => { setMsgs([]); setChat("New chat"); }}>New chat</Button></Head>
      <div className="split split--chat">
        <Card title="Chats">
          {chats.map(([g, items]) => (
            <div key={g} className="chatlist"><div className="tw-dd__group">{g}</div>
              {items.map((c) => <button key={c} className={chat === c ? "on" : ""} onClick={() => setChat(c)}>{c}</button>)}
            </div>
          ))}
        </Card>
        <Card>
          <div className="chat" style={{ minHeight: 320 }}>
            {msgs.length === 0 && <div className="tw-empty"><strong>New chat</strong>Ask about a run, a workflow or an approval.</div>}
            {msgs.map((m, i) => (
              <div key={i} className={`chat__msg chat__msg--${m.from}`}>
                <div>{m.text}</div>
                {m.evidence && <div className="evidence">{m.evidence.map(([k, v]) => <div key={k}><span className="tw-sub">{k}</span><span>{v}</span></div>)}</div>}
                {m.actions && <div className="chips">{m.actions.map((a, j) => <Button key={a} size="sm" variant={j === 0 ? "primary" : "default"} onClick={() => toast(a)}>{a}</Button>)}</div>}
              </div>
            ))}
          </div>
          <div className="chips" style={{ margin: "14px 0 10px" }}>
            {["Show failed runs this week", "Draft an approval rule", "Compare to last Tuesday"].map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
          </div>
          <div className="row">
            <Input aria-label="Message" style={{ flex: 1 }} placeholder="Ask about a run, a workflow or an approval…" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(draft)} />
            <Button variant="primary" onClick={() => send(draft)}>Send</Button>
          </div>
          <div className="tw-sub" style={{ marginTop: 8 }}>The assistant can be wrong. Check before you approve.</div>
        </Card>
      </div>
    </>
  );
}
