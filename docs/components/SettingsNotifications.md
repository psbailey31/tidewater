# SettingsNotifications

Which events reach you by email and Slack, with quiet hours.

## Example

```tsx
import { useState } from "react";
import { Card, Field, PageTitle, Stack, Switch, Table, TimeInput } from "@psbailey/tidewater";

export function SettingsNotificationsExample() {
  const events = ["A run fails", "A run is 3× slower than usual", "An approval waits on me", "An integration needs attention", "Weekly digest"];
  const [on, setOn] = useState<Record<string, boolean>>({ "A run fails|Email": true, "A run fails|Slack": true, "An approval waits on me|Slack": true, "Weekly digest|Email": true });
  const [quiet, setQuiet] = useState(true);
  const [from, setFrom] = useState<string | null>("20:00");
  const [to, setTo] = useState<string | null>("08:00");
  const cell = (e: string, ch: string) => (
    <Switch size="sm" label={`${e} by ${ch}`} checked={!!on[`${e}|${ch}`]} onChange={(v) => setOn({ ...on, [`${e}|${ch}`]: v })} />
  );
  return (
    <Stack gap={5} style={{ maxWidth: 720 }}>
      <PageTitle crumbs={["Settings"]} title="Notifications" subtitle="Choose what reaches you, and where." />
      <Card padding="none">
        <Table rowKey={(e) => e} rows={events} columns={[
          { key: "e", header: "When", render: (e) => e },
          { key: "email", header: "Email", render: (e) => cell(e, "Email") },
          { key: "slack", header: "Slack", render: (e) => cell(e, "Slack") },
        ]} />
      </Card>
      <Card title="Quiet hours" subtitle="Only failures reach you in this window."
        actions={<Switch label="Quiet hours" checked={quiet} onChange={setQuiet} />}>
        <Stack direction="row" gap={3} align="end" wrap>
          <Field label="From">{() => <TimeInput label="From" value={from} onChange={setFrom} disabled={!quiet} />}</Field>
          <Field label="Until">{() => <TimeInput label="Until" value={to} onChange={setTo} disabled={!quiet} />}</Field>
        </Stack>
      </Card>
    </Stack>
  );
}
```
