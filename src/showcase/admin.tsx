import { useMemo, useState } from "react";
import {
  AnimatedNumber, AreaChart, Avatar, Badge, BarChart, Button, Card, ChartGroup, DataTable, Donut, Feed, Icon, Legend, NavGroup, NavItem,
  NotificationCenter, SearchInput, Segmented, Sidebar, Sparkline, WorldMap, formatCurrency,
} from "../lib";
import type { ChartMarker, DataColumn, NotificationItem } from "../lib";

/* A made-up online shop, "Harbourline", so the numbers read like a real business. */
type Range = "7d" | "30d" | "90d";
type Order = { id: string; customer: string; country: string; total: number; status: "Paid" | "Pending" | "Refunded" | "Failed"; date: Date };

const DAY = 864e5;
const wave = (n: number, base: number, amp: number, phase = 0) =>
  // A gentle upward trend (about 30% over the period) with weekly ups and downs.
  Array.from({ length: n }, (_, i) => Math.round(base * (0.85 + (0.3 * i) / Math.max(n - 1, 1)) + amp * 0.6 * Math.sin(i / 1.1 + phase) + amp * 0.25 * Math.sin(i / 2.7)));

const ORDERS: Order[] = [
  ["HL-48213", "Aoife Byrne", "Ireland", 184.5, "Paid", 0], ["HL-48212", "Lukas Becker", "Germany", 92.0, "Pending", 1],
  ["HL-48211", "Chloé Martin", "France", 310.25, "Paid", 2], ["HL-48210", "Cian Walsh", "Ireland", 45.99, "Refunded", 4],
  ["HL-48209", "Sofia Rossi", "Italy", 128.4, "Paid", 6], ["HL-48208", "Emma de Vries", "Netherlands", 76.0, "Failed", 9],
  ["HL-48207", "James Carter", "United Kingdom", 219.9, "Paid", 12], ["HL-48206", "Niamh Kelly", "Ireland", 59.5, "Paid", 15],
].map(([id, customer, country, total, status, h]) => ({ id, customer, country, total, status, date: new Date(Date.now() - (h as number) * 36e5) }) as Order);

const STATUS_TONE = { Paid: "ok", Pending: "warn", Refunded: "neutral", Failed: "bad" } as const;
const eur = (v: number) => formatCurrency(v, "EUR", { decimals: 0 });

const NOTES: NotificationItem[] = [
  { id: "n1", title: "Payout of €18,420 sent", body: "It should arrive in 1 to 2 working days.", time: Date.now() - 20 * 60000, tone: "ok" },
  { id: "n2", title: "3 orders need a refund decision", time: Date.now() - 2 * 36e5, tone: "warn" },
  { id: "n3", title: "Stock low: Linen apron, sand", time: Date.now() - 26 * 36e5, read: true },
];

/* `lowerIsBetter` turns a fall green, for figures like the refund rate. */
function Kpi({ label, value, delta, trend, format, lowerIsBetter }: { label: string; value: number; delta: number; trend: number[]; format: (v: number) => string; lowerIsBetter?: boolean }) {
  const good = lowerIsBetter ? delta <= 0 : delta >= 0;
  return (
    <Card padding="sm" className="sc-kpi">
      <span className="tw-sub">{label}</span>
      <AnimatedNumber value={value} format={format} className="sc-kpi__value" />
      <span className="sc-kpi__foot">
        <Badge tone={good ? "ok" : "bad"}>{delta >= 0 ? "+" : "−"}{Math.abs(delta).toFixed(1)}%</Badge>
        <span className="tw-sub">vs last period</span>
        <span className="sc-kpi__spark"><Sparkline data={trend} width={88} height={26} title={label} /></span>
      </span>
    </Card>
  );
}

export function AdminShowcase() {
  const [range, setRange] = useState<Range>("30d");
  const [notes, setNotes] = useState(NOTES);
  const [tab, setTab] = useState("dashboard");
  const n = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  const d = useMemo(() => {
    const names = Array.from({ length: n }, (_, i) => new Date(Date.now() - (n - 1 - i) * DAY).toLocaleDateString(undefined, { day: "numeric", month: "short" }));
    const revenue = wave(n, 6200, 1400, 0.4).map((v, i) => (i === Math.floor(n * 0.62) ? v * 1.6 : v));
    const orders = revenue.map((v) => Math.round(v / 62));
    return { names, revenue, orders, ticks: names.filter((_, i) => i % Math.ceil(n / 6) === 0) };
  }, [n]);
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  // Far enough apart that their labels don't meet: the left one's label runs right, the right one's runs left.
  const markers: ChartMarker[] = [{ at: d.names[Math.floor(n * 0.62)], label: "Winter sale" }, { at: d.names[Math.floor(n * 0.14)], label: "Checkout outage", tone: "bad" }];

  const columns: DataColumn<Order>[] = [
    { key: "id", header: "Order", render: (o) => <span className="tw-mono">{o.id}</span>, sort: (o) => o.id },
    { key: "customer", header: "Customer", render: (o) => <span className="sc-who"><Avatar name={o.customer} size="sm" />{o.customer}</span>, sort: (o) => o.customer },
    { key: "country", header: "Country", render: (o) => o.country },
    { key: "date", header: "Placed", render: (o) => o.date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), sort: (o) => o.date, firstDir: "desc" },
    { key: "status", header: "Status", render: (o) => <Badge tone={STATUS_TONE[o.status]}>{o.status}</Badge> },
    { key: "total", header: "Total", align: "right", render: (o) => formatCurrency(o.total, "EUR"), sort: (o) => o.total },
  ];
  const nav = (id: string, label: string, icon: Parameters<typeof Icon>[0]["name"], count?: number) =>
    <NavItem key={id} icon={<Icon name={icon} />} label={label} count={count} active={tab === id} onClick={() => setTab(id)} />;

  return (
    <div className="sc-shell">
      <aside className="sc-shell__side">
        <Sidebar brand={<><span className="sc-logo sc-logo--harbour" />Harbourline</>} footer={<span className="sc-who"><Avatar name="Aoife Byrne" size="sm" status="online" /><span>Aoife Byrne<br /><span className="tw-sub">Owner</span></span></span>}>
          <NavGroup label="Store">
            {nav("dashboard", "Dashboard", "overview")}{nav("orders", "Orders", "cart", 12)}{nav("products", "Products", "package")}
            {nav("customers", "Customers", "users")}{nav("payouts", "Payouts", "wallet")}
          </NavGroup>
          <NavGroup label="Grow">
            {nav("campaigns", "Campaigns", "send")}{nav("reports", "Reports", "chart-bar")}{nav("settings", "Settings", "settings")}
          </NavGroup>
        </Sidebar>
      </aside>

      <div className="sc-shell__main">
        <header className="sc-top">
          <div className="sc-top__search"><SearchInput aria-label="Search orders, products and customers" placeholder="Search orders, products, customers" shortcut="/" /></div>
          <NotificationCenter items={notes} onRead={(id) => setNotes((x) => x.map((i) => (i.id === id ? { ...i, read: true } : i)))}
            onReadAll={() => setNotes((x) => x.map((i) => ({ ...i, read: true })))} />
          <Button variant="primary" icon={<Icon name="plus" />}>New product</Button>
        </header>

        <div className="sc-page">
          <div className="sc-page__head">
            <div>
              <h1 className="sc-h1">Good morning, Aoife</h1>
              <p className="tw-sub">Here is how Harbourline is doing. Revenue is up and two orders need you.</p>
            </div>
            <Segmented label="Period" value={range} onChange={setRange} items={[{ id: "7d", label: "7 days" }, { id: "30d", label: "30 days" }, { id: "90d", label: "90 days" }]} />
          </div>

          <div className="sc-kpis">
            <Kpi label="Revenue" value={sum(d.revenue)} delta={12.4} trend={d.revenue.slice(-14)} format={eur} />
            <Kpi label="Orders" value={sum(d.orders)} delta={8.1} trend={d.orders.slice(-14)} format={(v) => Math.round(v).toLocaleString()} />
            <Kpi label="Average order" value={sum(d.revenue) / sum(d.orders)} delta={3.9} trend={d.revenue.slice(-14).map((v, i) => v / d.orders.slice(-14)[i])} format={(v) => formatCurrency(v, "EUR")} />
            <Kpi label="Refund rate" value={2.1} delta={-0.4} trend={[2.6, 2.4, 2.5, 2.3, 2.2, 2.4, 2.1]} format={(v) => `${v.toFixed(1)}%`} lowerIsBetter />
          </div>

          {/* Hovering either chart shows the same day on both; the markers appear on both. */}
          <ChartGroup markers={markers}>
            <div className="sc-grid sc-grid--2-1">
              <Card title="Revenue" subtitle={`Last ${n} days`}>
                <AreaChart data={d.revenue} pointLabels={d.names} labels={d.ticks} title="Revenue" format={eur} summary />
              </Card>
              <Card title="Orders" subtitle="Per day">
                <BarChart data={d.orders} pointLabels={d.names} labels={d.ticks.filter((_, i) => i % 2 === 0)} title="Orders" summary />
              </Card>
            </div>
          </ChartGroup>

          <div className="sc-grid sc-grid--2-1">
            <Card title="Recent orders" actions={<Button size="sm" variant="ghost" iconRight={<Icon name="arrow-right" animate />}>All orders</Button>} padding="none">
              <DataTable columns={columns} rows={ORDERS} rowKey={(o) => o.id} defaultSort={{ key: "date", dir: "desc" }} cards />
            </Card>
            <Card title="Sales by channel">
              <div className="sc-donut">
                {/* Order counts, so the centre shows the total number of orders. */}
                <Donut title="Orders by channel" parts={[{ label: "Online store", value: 1887, color: "var(--chart-1)" }, { label: "Marketplace", value: 743, color: "var(--chart-2)" }, { label: "Wholesale", value: 464, color: "var(--chart-3)" }]} />
                <Legend items={[{ label: "Online store 61%", color: "var(--chart-1)" }, { label: "Marketplace 24%", color: "var(--chart-2)" }, { label: "Wholesale 15%", color: "var(--chart-3)" }]} />
              </div>
            </Card>
          </div>

          <div className="sc-grid sc-grid--2-1">
            <Card title="Where customers are" subtitle="Orders this period">
              <WorldMap values={{ IE: 1840, GB: 1210, DE: 760, FR: 540, NL: 410, IT: 300, ES: 280, US: 650, CA: 120, AU: 90 }} format={(v) => `${v.toLocaleString()} orders`} title="Orders by country" />
            </Card>
            <Card title="Activity">
              <Feed items={[
                { title: "Payout sent", sub: "€18,420 to AIB •• 4471", when: "20 min", tone: "ok" },
                { title: "Refund requested", sub: "HL-48210 · Cian Walsh", when: "4 h" },
                { title: "Card payment failed", sub: "HL-48208 · Emma de Vries", when: "9 h", tone: "bad" },
                { title: "New product published", sub: "Waxed canvas tote, olive", when: "Yesterday" },
              ]} />
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
