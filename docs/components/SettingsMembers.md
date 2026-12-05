# SettingsMembers

Invite people, change roles and remove members with a confirmation.

## Example

```tsx
import { useState } from "react";
import { Avatar, Badge, Button, Card, DataTable, Field, Input, PageTitle, Select, Stack, useConfirm, useToast } from "@psbailey/tidewater";
import type { Option, DataColumn } from "@psbailey/tidewater";

type Member = { id: string; name: string; email: string; role: string; last: string };
const ZONES: Option[] = ["Europe/Dublin", "Europe/London", "Europe/Berlin", "America/New_York", "Asia/Singapore"].map((z) => ({ value: z, label: z.replace("_", " ") }));
const SETTINGS_TABS = [{ id: "general", label: "General" }, { id: "notifications", label: "Notifications" }, { id: "members", label: "Members" }, { id: "billing", label: "Billing" }] as const;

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
```
