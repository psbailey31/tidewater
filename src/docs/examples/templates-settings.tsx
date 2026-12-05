import { useState } from "react";
import {
  Avatar, Badge, Button, Card, Combobox, DataTable, DescriptionList, Field, Input, InputGroup, Meter, PageTitle, Select,
  Stack, Switch, Table, Tabs, TimeInput, useConfirm, useToast,
} from "../../lib";
import type { DataColumn, Option } from "../../lib";

// #region setup
type Member = { id: string; name: string; email: string; role: string; last: string };
const ZONES: Option[] = ["Europe/Dublin", "Europe/London", "Europe/Berlin", "America/New_York", "Asia/Singapore"].map((z) => ({ value: z, label: z.replace("_", " ") }));
const SETTINGS_TABS = [{ id: "general", label: "General" }, { id: "notifications", label: "Notifications" }, { id: "members", label: "Members" }, { id: "billing", label: "Billing" }] as const;
// #endregion

// #region SettingsGeneral
export function SettingsGeneralExample() {
  const toast = useToast();
  const confirm = useConfirm();
  const [zone, setZone] = useState<string | null>("Europe/Dublin");
  return (
    <Stack gap={5} style={{ maxWidth: 720 }}>
      <PageTitle crumbs={["Settings"]} title="General" subtitle="Workspace details everyone in Fieldnote sees." />
      <Card title="Workspace">
        <form onSubmit={(e) => { e.preventDefault(); toast("Settings saved", { tone: "ok" }); }}>
          <Stack gap={4}>
            <Field label="Name">{(id) => <Input id={id} defaultValue="Fieldnote" />}</Field>
            <Field label="Address" hint="Changing it breaks old links.">
              {(id) => <InputGroup prefix="app.fieldnote.io/"><input id={id} className="tw-input" defaultValue="ops" /></InputGroup>}
            </Field>
            <Stack direction="row" gap={4} wrap>
              <div style={{ flex: "1 1 220px" }}><Field label="Time zone">{() => <Combobox label="Time zone" options={ZONES} value={zone} onChange={setZone} />}</Field></div>
              <div style={{ flex: "1 1 160px" }}><Field label="Week starts on">{(id) => <Select id={id}><option>Monday</option><option>Sunday</option></Select>}</Field></div>
            </Stack>
            <div><Button type="submit" variant="primary">Save changes</Button></div>
          </Stack>
        </form>
      </Card>
      <Card title="Delete workspace" subtitle="Removes every workflow, run and member. This cannot be undone.">
        <Button variant="danger" onClick={async () => {
          if (await confirm({ title: "Delete Fieldnote?", description: "Type nothing, just be sure. Every workflow and run goes.", confirmLabel: "Delete workspace", danger: true })) toast("Workspace scheduled for deletion", { tone: "bad" });
        }}>Delete workspace</Button>
      </Card>
    </Stack>
  );
}
// #endregion

// #region SettingsNotifications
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
// #endregion

// #region SettingsMembers
export function SettingsMembersExample() {
  const toast = useToast();
  const confirm = useConfirm();
  const [members, setMembers] = useState<Member[]>([
    { id: "1", name: "Dana Kim", email: "dana@fieldnote.io", role: "Owner", last: "Today" },
    { id: "2", name: "Priya Shah", email: "priya@fieldnote.io", role: "Editor", last: "Yesterday" },
    { id: "3", name: "Tomás Rivera", email: "tomas@fieldnote.io", role: "Viewer", last: "3 days ago" },
  ]);
  const remove = async (m: Member) => {
    if (await confirm({ title: `Remove ${m.name}?`, description: "They lose access straight away.", confirmLabel: "Remove", danger: true })) {
      setMembers(members.filter((x) => x.id !== m.id));
      toast(`${m.name} removed`);
    }
  };
  const columns: DataColumn<Member>[] = [
    { key: "name", header: "Member", sort: (m) => m.name, render: (m) => (
      <Stack direction="row" gap={3} align="center"><Avatar name={m.name} /><Stack gap={0}><span>{m.name}</span><span className="tw-sub">{m.email}</span></Stack></Stack>) },
    { key: "role", header: "Role", render: (m) => m.role === "Owner" ? <Badge>Owner</Badge> : (
      <Select aria-label={`Role for ${m.name}`} defaultValue={m.role} style={{ width: 120, height: 30 }}><option>Editor</option><option>Viewer</option></Select>) },
    { key: "last", header: "Last active", render: (m) => <span className="tw-sub">{m.last}</span> },
    { key: "x", header: "", align: "right", render: (m) => m.role !== "Owner" && <Button size="sm" variant="ghost" onClick={() => remove(m)}>Remove</Button> },
  ];
  return (
    <Stack gap={5} style={{ maxWidth: 820 }}>
      <PageTitle crumbs={["Settings"]} title="Members" subtitle={`${members.length} people in Fieldnote`} />
      <Card title="Invite someone">
        <form onSubmit={(e) => { e.preventDefault(); toast("Invite sent", { tone: "ok" }); (e.target as HTMLFormElement).reset(); }}>
          <Stack direction="row" gap={2} wrap align="end">
            <div style={{ flex: "1 1 260px" }}><Field label="Email">{(id) => <Input id={id} type="email" required placeholder="name@company.com" />}</Field></div>
            <Field label="Role">{(id) => <Select id={id} style={{ width: 130 }}><option>Editor</option><option>Viewer</option></Select>}</Field>
            <Button type="submit" variant="primary">Send invite</Button>
          </Stack>
        </form>
      </Card>
      <Card padding="none"><DataTable columns={columns} rows={members} rowKey={(m) => m.id} /></Card>
    </Stack>
  );
}
// #endregion

// #region SettingsBilling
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
// #endregion

// #region SettingsLayout
export function SettingsLayoutExample() {
  const [tab, setTab] = useState<(typeof SETTINGS_TABS)[number]["id"]>("general");
  return (
    <Stack gap={4}>
      <Tabs label="Settings" value={tab} onChange={setTab} items={[...SETTINGS_TABS]} />
      {tab === "general" && <SettingsGeneralExample />}
      {tab === "notifications" && <SettingsNotificationsExample />}
      {tab === "members" && <SettingsMembersExample />}
      {tab === "billing" && <SettingsBillingExample />}
    </Stack>
  );
}
// #endregion
