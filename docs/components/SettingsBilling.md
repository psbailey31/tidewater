# SettingsBilling

Plan, usage meters, payment method and invoices.

## Example

```tsx
import { Badge, Button, Card, DescriptionList, Meter, PageTitle, Stack, Table } from "@psbailey/tidewater";

export function SettingsBillingExample() {
  const invoices = [
    { id: "INV-1042", date: "1 Dec 2026", amount: "€149.00", status: "Paid" },
    { id: "INV-1031", date: "1 Nov 2026", amount: "€149.00", status: "Paid" },
    { id: "INV-1019", date: "1 Oct 2026", amount: "€104.00", status: "Paid" },
  ];
  return (
    <Stack gap={5} style={{ maxWidth: 820 }}>
      <PageTitle crumbs={["Settings"]} title="Billing" subtitle="Plan, usage and invoices." />
      <Card title={<>Team plan <Badge tone="accent">Monthly</Badge></>} subtitle="€149 a month · renews 1 January 2027" actions={<Button size="sm">Change plan</Button>}>
        <Stack gap={4}>
          <Meter label="Seats" value={8} max={10} warnAt={8} badAt={10} format={(v) => `${v} of 10`} />
          <Meter label="Runs this month" value={9214} max={20000} warnAt={16000} badAt={19000} format={(v) => `${v.toLocaleString()} of 20,000`} />
        </Stack>
      </Card>
      <Card title="Payment method" actions={<Button size="sm" variant="ghost">Update</Button>}>
        <DescriptionList columns={2} items={[{ label: "Card", value: "Visa ending 4242" }, { label: "Expires", value: "08 / 2028" }, { label: "Billing email", value: "finance@fieldnote.io" }, { label: "VAT number", value: "IE1234567T" }]} />
      </Card>
      <Card title="Invoices" padding="none">
        <Table rowKey={(i) => i.id} rows={invoices} columns={[
          { key: "id", header: "Invoice", render: (i) => <span className="tw-mono">{i.id}</span> },
          { key: "date", header: "Date", render: (i) => i.date },
          { key: "amount", header: "Amount", align: "right", render: (i) => <span className="tw-num">{i.amount}</span> },
          { key: "status", header: "Status", render: (i) => <Badge tone="ok">{i.status}</Badge> },
          { key: "dl", header: "", align: "right", render: () => <Button size="sm" variant="ghost">PDF</Button> },
        ]} />
      </Card>
    </Stack>
  );
}
```
