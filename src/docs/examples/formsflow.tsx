import { useState } from "react";
import {
  AddressForm, AutosaveIndicator, BicInput, Button, DatePicker, EircodeInput, Field, FormWizard, IbanInput, Input, PhoneInput, RepeatableRows,
  StringsProvider, VatInput, emptyAddress, stringsGA, useAutosave, validateAddress, defaultStrings,
} from "../../lib";
import type { Address, WizardStep } from "../../lib";

// #region FormWizard
export function FormWizardExample() {
  type Signup = { name: string; email: string; iban: string; accepted: boolean };
  const [values, setValues] = useState<Signup>({ name: "", email: "", iban: "", accepted: false });
  const [sent, setSent] = useState<Signup | null>(null);
  const steps: WizardStep<Signup>[] = [
    {
      id: "you", title: "About you", description: "We use this to set up your account.",
      validate: (v) => ({ ...(v.name.trim() ? {} : { name: "Enter your name" }), ...(/^\S+@\S+\.\S+$/.test(v.email) ? {} : { email: "Enter a valid email address" }) }),
      render: ({ values: v, set, errors }) => (
        <>
          <Field label="Full name" required error={errors.name}>{(id) => <Input id={id} name="name" value={v.name} invalid={!!errors.name} onChange={(e) => set("name", e.target.value)} />}</Field>
          <Field label="Email" required error={errors.email}>{(id) => <Input id={id} name="email" type="email" value={v.email} invalid={!!errors.email} onChange={(e) => set("email", e.target.value)} />}</Field>
        </>
      ),
    },
    {
      id: "pay", title: "Payment", optional: true, description: "Leave this blank to pay by card later.",
      render: ({ values: v, set }) => <IbanInput name="iban" value={v.iban} onChange={(x) => set("iban", x)} />,
    },
    {
      id: "review", title: "Review",
      render: ({ values: v }) => <dl style={{ margin: 0 }}><dt className="tw-sub">Name</dt><dd style={{ margin: "0 0 8px" }}>{v.name}</dd><dt className="tw-sub">Email</dt><dd style={{ margin: "0 0 8px" }}>{v.email}</dd><dt className="tw-sub">IBAN</dt><dd style={{ margin: 0 }}>{v.iban || "Not given"}</dd></dl>,
    },
  ];
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <FormWizard values={values} onChange={setValues} steps={steps} label="Sign up" submitLabel="Create account" onSubmit={async (v) => { await new Promise((r) => setTimeout(r, 600)); setSent(v); }} />
      {sent && <p className="tw-sub" role="status">Account created for {sent.name}.</p>}
    </div>
  );
}
// #endregion

// #region RepeatableRows
export function RepeatableRowsExample() {
  type Line = { item: string; qty: number };
  const [rows, setRows] = useState<Line[]>([{ item: "Oat milk", qty: 2 }]);
  return (
    <RepeatableRows<Line> label="Order lines" rows={rows} onChange={setRows} newRow={() => ({ item: "", qty: 1 })} min={1} max={5} reorder addLabel="Add line"
      renderRow={(row, update, i) => (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 90px", gap: 8 }}>
          <Field label={`Item ${i + 1}`}>{(id) => <Input id={id} value={row.item} onChange={(e) => update({ item: e.target.value })} />}</Field>
          <Field label="Quantity">{(id) => <Input id={id} type="number" min={1} value={row.qty} onChange={(e) => update({ qty: Number(e.target.value) })} />}</Field>
        </div>
      )} />
  );
}
// #endregion

// #region AutosaveIndicator
export function AutosaveIndicatorExample() {
  const [note, setNote] = useState("Draft notes");
  const [fail, setFail] = useState(false);
  const autosave = useAutosave(note, async () => {
    await new Promise((r) => setTimeout(r, 500));
    if (fail) throw new Error("offline");
  }, { delay: 700 });
  return (
    <div style={{ display: "grid", gap: 8, maxWidth: 420 }}>
      <Field label="Notes">{(id) => <Input id={id} value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
      <AutosaveIndicator status={autosave.status} savedAt={autosave.savedAt} onRetry={autosave.retry} />
      <label className="tw-sub"><input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> Pretend the network is down</label>
    </div>
  );
}
// #endregion

// #region EircodeInput
export function EircodeInputExample() {
  const [code, setCode] = useState("");
  const [valid, setValid] = useState(true);
  return (
    <div style={{ maxWidth: 260 }}>
      <EircodeInput value={code} onChange={(v, ok) => { setCode(v); setValid(ok); }} hint="Find it on any Irish letter or at eircode.ie" />
      <p className="tw-sub" role="status">{code === "" ? "Empty" : valid ? "Looks like an Eircode" : "Not an Eircode yet"}</p>
    </div>
  );
}
// #endregion

// #region IbanInput
export function IbanInputExample() {
  const [iban, setIban] = useState("IE29 AIBK 9311 5212 3456 78");
  return <div style={{ maxWidth: 380 }}><IbanInput value={iban} onChange={(v) => setIban(v)} /></div>;
}
// #endregion

// #region BicInput
export function BicInputExample() {
  const [bic, setBic] = useState("");
  return <div style={{ maxWidth: 260 }}><BicInput value={bic} onChange={(v) => setBic(v)} hint="8 or 11 characters" /></div>;
}
// #endregion

// #region VatInput
export function VatInputExample() {
  const [vat, setVat] = useState("IE6388047V");
  return <div style={{ maxWidth: 300 }}><VatInput value={vat} onChange={(v) => setVat(v)} hint="Start with the country, such as IE or DE" /></div>;
}
// #endregion

// #region PhoneInput
export function PhoneInputExample() {
  const [phone, setPhone] = useState("");
  return (
    <div style={{ maxWidth: 420, display: "grid", gap: 6 }}>
      <PhoneInput value={phone} onChange={(v) => setPhone(v)} />
      <span className="tw-sub" role="status">Stored as: {phone || "nothing yet"}</span>
    </div>
  );
}
// #endregion

// #region AddressForm
export function AddressFormExample() {
  const [address, setAddress] = useState<Address>(emptyAddress("IE"));
  const [errors, setErrors] = useState<Partial<Record<keyof Address, string>>>({});
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 520 }}>
      <AddressForm legend="Delivery address" value={address} onChange={(a) => { setAddress(a); setErrors({}); }} errors={errors} />
      <div><Button variant="primary" onClick={() => setErrors(validateAddress(address, defaultStrings))}>Check address</Button></div>
    </div>
  );
}
// #endregion

// #region IrishStrings
export function IrishStringsExample() {
  const [irish, setIrish] = useState(true);
  const [date, setDate] = useState<Date | null>(null);
  const [code, setCode] = useState("");
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 360 }}>
      <label className="tw-sub"><input type="checkbox" checked={irish} onChange={(e) => setIrish(e.target.checked)} /> Gaeilge</label>
      <StringsProvider strings={irish ? stringsGA : undefined}>
        <EircodeInput value={code} onChange={(v) => setCode(v)} required />
        <DatePicker value={date} onChange={setDate} locale={irish ? "ga-IE" : "en-IE"} label="Dáta" />
      </StringsProvider>
    </div>
  );
}
// #endregion
