import { useState } from "react";
import { Badge, Banner, Button, Card, Freshness, Icon, IncidentTimeline, Input, SloBurnDown, UptimeBar, useToast } from "../lib";
import type { Incident, SloDay, UptimeDay } from "../lib";

/* A public status page for the made-up "Fieldnote" service. */
const DAY = 864e5;
const minutesAgo = (m: number) => new Date(Date.now() - m * 60000);

/* 90 days per service; the listed days had trouble. */
function history(bad: Record<number, ["down" | "degraded", number, string]>, unknown: number[] = []): UptimeDay[] {
  return Array.from({ length: 90 }, (_, i) => {
    const date = new Date(Date.now() - (89 - i) * DAY);
    const b = bad[i];
    if (b) return { date, status: b[0], uptime: b[1], note: b[2] };
    if (unknown.includes(i)) return { date, status: "unknown" };
    return { date, status: "up", uptime: 100 };
  });
}
const SERVICES: { name: string; state: "Operational" | "Degraded"; days: UptimeDay[] }[] = [
  { name: "API", state: "Operational", days: history({ 83: ["down", 96.7, "Dashboard and API unavailable for 47 minutes"] }) },
  { name: "Dashboard", state: "Operational", days: history({ 83: ["down", 96.7, "Dashboard and API unavailable for 47 minutes"], 40: ["degraded", 99.4, "Slow page loads in Europe"] }) },
  { name: "Checkout", state: "Degraded", days: history({ 89: ["degraded", 98.9, "Slow payment confirmations"], 22: ["degraded", 99.6, "Card provider errors"] }) },
  { name: "Webhooks", state: "Operational", days: history({ 61: ["degraded", 99.2, "Deliveries delayed by up to 6 minutes"] }) },
  { name: "Email", state: "Operational", days: history({ 88: ["degraded", 99.1, "Receipts delayed about 20 minutes"] }, [12]) },
];
const SLO: SloDay[] = [2, 3, 1, 0, 4, 2, 9, 3, 1, 2, 0, 1, 5, 2, 3, 1, 2, 31, 22, 4, 2, 1, 3, 2, 18, 6, 2, 1, 2, 3].map((bad) => ({ total: 42000, bad }));
const INCIDENTS: Incident[] = [
  { id: "i4", title: "Checkout is slow for some customers", severity: "major", status: "monitoring", start: minutesAgo(95), affected: ["Checkout", "Payments"],
    updates: [
      { at: minutesAgo(95), status: "investigating", text: "Payment confirmations are taking up to 40 seconds. We are looking into it." },
      { at: minutesAgo(70), status: "identified", text: "A connection pool on the payments database was running out of connections." },
      { at: minutesAgo(25), status: "monitoring", text: "We raised the pool size and response times are back to normal. We are watching it." },
    ] },
  { id: "i3", title: "Email receipts delayed", severity: "minor", status: "resolved", start: minutesAgo(60 * 30), end: minutesAgo(60 * 28), affected: ["Email"],
    updates: [
      { at: minutesAgo(60 * 30), status: "investigating", text: "Receipts are arriving about 20 minutes late." },
      { at: minutesAgo(60 * 28), status: "resolved", text: "The mail queue has drained and receipts are on time again." },
    ] },
  { id: "i2", title: "Webhook deliveries delayed", severity: "minor", status: "resolved", start: minutesAgo(60 * 24 * 28), end: minutesAgo(60 * 24 * 28 - 35), affected: ["Webhooks"] },
  { id: "i1", title: "Dashboard and API unavailable", severity: "critical", status: "resolved", start: minutesAgo(60 * 24 * 6), end: minutesAgo(60 * 24 * 6 - 47), affected: ["Dashboard", "API"],
    updates: [
      { at: minutesAgo(60 * 24 * 6), status: "investigating", text: "The dashboard and API are returning errors." },
      { at: minutesAgo(60 * 24 * 6 - 20), status: "identified", text: "A database failover did not complete. We are finishing it by hand." },
      { at: minutesAgo(60 * 24 * 6 - 47), status: "resolved", text: "Everything is back. We will publish a full review this week." },
    ] },
];

export function StatusShowcase() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const degraded = SERVICES.filter((s) => s.state !== "Operational");
  return (
    <div className="sc-status">
      <header className="sc-status__head">
        <span className="sc-brand"><span className="sc-logo sc-logo--field" />Fieldnote status</span>
        <form className="sc-status__sub" onSubmit={(e) => { e.preventDefault(); toast(email ? `We will email ${email} about incidents` : "Enter an email address", { tone: email ? "ok" : "bad" }); }}>
          <Input type="email" aria-label="Email address for updates" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" icon={<Icon name="bell" animate />}>Get updates</Button>
        </form>
      </header>

      <main className="sc-status__main">
        {degraded.length
          ? <Banner tone="warn" title={`${degraded.map((s) => s.name).join(", ")} ${degraded.length === 1 ? "is" : "are"} running slower than usual`} text="We know about it and are watching it. The details are under Incidents below." />
          : <Banner tone="ok" title="All systems operational" />}

        <Card title="Services" subtitle="Uptime over the last 90 days" actions={<Freshness compact updatedAt={Date.now() - 40_000} />} padding="md">
          <div className="sc-status__services">
            {SERVICES.map((s) => (
              <section key={s.name} className="sc-status__svc">
                <div className="sc-status__svc-head">
                  <strong>{s.name}</strong>
                  <Badge tone={s.state === "Operational" ? "ok" : "warn"} dot>{s.state}</Badge>
                </div>
                <UptimeBar label={`${s.name} uptime, last 90 days`} days={s.days} />
              </section>
            ))}
          </div>
        </Card>

        <Card title="Checkout availability" subtitle="Target 99.9% over 30 days. The line shows how much of the error budget is left.">
          <SloBurnDown label="Checkout availability" target={99.9} windowDays={30} days={SLO} />
        </Card>

        <Card title="Incidents" subtitle="This month and last">
          <IncidentTimeline incidents={INCIDENTS} />
        </Card>
      </main>

      <footer className="sc-status__foot tw-sub">
        <span>Times are shown in your time zone.</span>
        <a href="#" onClick={(e) => { e.preventDefault(); toast("An RSS feed in a real status page"); }}>RSS</a>
        <a href="#" onClick={(e) => { e.preventDefault(); toast("An Atom feed in a real status page"); }}>Atom</a>
      </footer>
    </div>
  );
}
