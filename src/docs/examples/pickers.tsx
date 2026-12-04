import { useState } from "react";
import { Calendar, Combobox, DatePicker, Field, FileDrop, MultiSelect } from "../../lib";
import type { DateRange, Option } from "../../lib";

// #region setup
const PEOPLE: Option[] = [
  { value: "dana", label: "Dana Kim", description: "Ops lead" },
  { value: "priya", label: "Priya Shah", description: "Finance" },
  { value: "tomas", label: "Tomás Rivera", description: "IT" },
  { value: "mia", label: "Mia Chen", description: "Left the team", disabled: true },
];
// #endregion

// #region Combobox
export function ComboboxExample() {
  const [owner, setOwner] = useState<string | null>(null);
  return (
    <Field label="Owner">
      {() => <Combobox label="Owner" options={PEOPLE} value={owner} onChange={setOwner} placeholder="Choose an owner" />}
    </Field>
  );
}
// #endregion

// #region MultiSelect
export function MultiSelectExample() {
  const apps: Option[] = ["Stripe", "NetSuite", "Slack", "Okta"].map((a) => ({ value: a.toLowerCase(), label: a }));
  const [picked, setPicked] = useState<string[]>(["stripe"]);
  return <Field label="Apps">{() => <MultiSelect label="Apps" options={apps} value={picked} onChange={setPicked} max={3} />}</Field>;
}
// #endregion

// #region DatePicker
export function DatePickerExample() {
  const [start, setStart] = useState<Date | null>(null);
  return <Field label="Start date">{() => <DatePicker label="Start date" value={start} onChange={setStart} min={new Date()} />}</Field>;
}
// #endregion

// #region Calendar
export function CalendarExample() {
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  return <Calendar range={range} onRangeChange={setRange} weekStartsOn={1} />;
}
// #endregion

// #region FileDrop
export function FileDropExample() {
  const [files, setFiles] = useState<File[]>([]);
  return <FileDrop files={files} onChange={setFiles} accept=".csv,application/pdf" maxSize={5 * 1024 * 1024} />;
}
// #endregion
