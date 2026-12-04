import { useState } from "react";
import {
  Checkbox, ChoiceCard, Field, Input, NumberInput, RadioGroup, SearchInput, Segmented, Select, Slider, Switch, Textarea, ToggleGroup,
} from "../../lib";

// #region Input
export function InputExample() {
  const [name, setName] = useState("");
  return (
    <Field label="Workflow name" required hint="Shown in runs and alerts" error={name.length > 40 ? "Keep it under 40 characters" : undefined}>
      {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} placeholder="Invoice reconciliation" />}
    </Field>
  );
}
// #endregion

// #region Field
export function FieldExample() {
  return (
    <Field label="Owner email" error="Enter a work email address">
      {(id) => <Input id={id} type="email" defaultValue="dana@" invalid />}
    </Field>
  );
}
// #endregion

// #region Select
export function SelectExample() {
  return (
    <Field label="Time zone">
      {(id) => (
        <Select id={id} defaultValue="Europe/Dublin">
          <option value="Europe/Dublin">Dublin (UTC+0)</option>
          <option value="Europe/Berlin">Berlin (UTC+1)</option>
        </Select>
      )}
    </Field>
  );
}
// #endregion

// #region Textarea
export function TextareaExample() {
  return <Field label="Notes">{(id) => <Textarea id={id} rows={3} placeholder="Why this workflow exists" />}</Field>;
}
// #endregion

// #region SearchInput
export function SearchInputExample() {
  const [q, setQ] = useState("");
  return <SearchInput aria-label="Search workflows" placeholder="Search workflows" shortcut="⌘K" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} />;
}
// #endregion

// #region Checkbox
export function CheckboxExample() {
  const [on, setOn] = useState(true);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Checkbox label="Retry failed runs" description="Up to 3 times, 5 minutes apart" checked={on} onChange={(e) => setOn(e.target.checked)} />
      <Checkbox label="Ask before posting" disabled />
    </div>
  );
}
// #endregion

// #region RadioGroup
export function RadioGroupExample() {
  const [trigger, setTrigger] = useState("schedule");
  return (
    <RadioGroup name="trigger" label="How should it start?" value={trigger} onChange={setTrigger} options={[
      { value: "schedule", label: "On a schedule" },
      { value: "event", label: "When an app sends an event", description: "Stripe, NetSuite or any webhook" },
      { value: "manual", label: "By hand" },
    ]} />
  );
}
// #endregion

// #region Switch
export function SwitchExample() {
  const [alerts, setAlerts] = useState(true);
  return (
    <label className="row">
      <Switch label="Failure alerts" checked={alerts} onChange={setAlerts} />
      <span>Failure alerts {alerts ? "on" : "off"}</span>
    </label>
  );
}
// #endregion

// #region Slider
export function SliderExample() {
  const [delay, setDelay] = useState(5);
  return <Slider label="Retry delay" value={delay} onChange={setDelay} min={1} max={30} unit=" min" />;
}
// #endregion

// #region Segmented
export function SegmentedExample() {
  const [range, setRange] = useState<"day" | "week" | "month">("week");
  return (
    <Segmented label="Range" value={range} onChange={setRange}
      items={[{ id: "day", label: "Today" }, { id: "week", label: "7 days" }, { id: "month", label: "30 days" }]} />
  );
}
// #endregion

// #region ToggleGroup
export function ToggleGroupExample() {
  const [show, setShow] = useState<string[]>(["failed"]);
  return (
    <ToggleGroup label="Show" value={show} onChange={setShow} items={[
      { id: "failed", label: "Failed", icon: "error" }, { id: "slow", label: "Slow", icon: "clock" }, { id: "mine", label: "Mine", icon: "user" },
    ]} />
  );
}
// #endregion

// #region ChoiceCard
export function ChoiceCardExample() {
  const [plan, setPlan] = useState("daily");
  return (
    <div role="radiogroup" aria-label="Schedule" style={{ display: "grid", gap: 8 }}>
      <ChoiceCard title="Every weekday" text="Runs at 09:40" selected={plan === "daily"} onSelect={() => setPlan("daily")} />
      <ChoiceCard title="On webhook" text="Runs when Stripe sends an event" selected={plan === "hook"} onSelect={() => setPlan("hook")} />
    </div>
  );
}
// #endregion

// #region NumberInput
export function NumberInputExample() {
  const [tries, setTries] = useState<number | null>(3);
  return <Field label="Retries">{() => <NumberInput aria-label="Retries" value={tries} onChange={setTries} min={0} max={10} />}</Field>;
}
// #endregion
