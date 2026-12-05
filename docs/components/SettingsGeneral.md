# SettingsGeneral

Workspace name, address and time zone, plus a danger zone that asks before deleting.

## Example

```tsx
import { useState } from "react";
import { Button, Card, Combobox, Field, Input, InputGroup, PageTitle, Select, Stack, useConfirm, useToast } from "@psbailey/tidewater";
import type { Option } from "@psbailey/tidewater";

type Member = { id: string; name: string; email: string; role: string; last: string };
const ZONES: Option[] = ["Europe/Dublin", "Europe/London", "Europe/Berlin", "America/New_York", "Asia/Singapore"].map((z) => ({ value: z, label: z.replace("_", " ") }));
const SETTINGS_TABS = [{ id: "general", label: "General" }, { id: "notifications", label: "Notifications" }, { id: "members", label: "Members" }, { id: "billing", label: "Billing" }] as const;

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
```
