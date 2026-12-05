import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, DateRangePicker, Field, Input, InputGroup, OtpInput, PasswordInput, Select, TimeInput, useToast } from "../../lib";
import type { DateRange } from "../../lib";

// #region InputGroup
export function InputGroupExample() {
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 360 }}>
      <Field label="Refund limit">{(id) => <InputGroup prefix="€" suffix=".00"><input id={id} className="tw-input" inputMode="numeric" defaultValue="5000" /></InputGroup>}</Field>
      <Field label="Webhook URL">{(id) => <InputGroup prefix="https://"><input id={id} className="tw-input" placeholder="hooks.example.com/stripe" /></InputGroup>}</Field>
    </div>
  );
}
// #endregion

// #region PasswordInput
export function PasswordInputExample() {
  const [pw, setPw] = useState("");
  return (
    <div style={{ maxWidth: 320 }}>
      <Field label="New password" hint="At least 12 characters">
        {(id) => <PasswordInput id={id} value={pw} onChange={(e) => setPw(e.target.value)} strength autoComplete="new-password" />}
      </Field>
    </div>
  );
}
// #endregion

// #region OtpInput
export function OtpInputExample() {
  const toast = useToast();
  const [code, setCode] = useState("");
  return <OtpInput label="Verification code" value={code} onChange={setCode} onComplete={(c) => toast(`Checking ${c}`)} />;
}
// #endregion

// #region TimeInput
export function TimeInputExample() {
  const [at, setAt] = useState<string | null>("09:40");
  return <Field label="Run at" hint="Type 930, 9:30 or 2pm">{() => <TimeInput label="Run at" value={at} onChange={setAt} step={15} />}</Field>;
}
// #endregion

// #region DateRangePicker
export function DateRangePickerExample() {
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  return <Field label="Period">{() => <DateRangePicker label="Period" value={range} onChange={setRange} />}</Field>;
}
// #endregion

// #region ReactHookForm
type Values = { name: string; email: string; role: string };

export function ReactHookFormExample() {
  const toast = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ defaultValues: { role: "editor" } });
  const onSubmit = async (v: Values) => { await new Promise((r) => setTimeout(r, 600)); toast(`Invited ${v.email}`, { tone: "ok" }); };
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: "grid", gap: 14, maxWidth: 380 }}>
      <Field label="Name" required error={errors.name?.message}>
        {(id) => <Input id={id} invalid={!!errors.name} {...register("name", { required: "Enter a name" })} />}
      </Field>
      <Field label="Work email" required error={errors.email?.message}>
        {(id) => <Input id={id} type="email" invalid={!!errors.email}
          {...register("email", { required: "Enter an email address", pattern: { value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: "That is not an email address" } })} />}
      </Field>
      <Field label="Role">
        {(id) => <Select id={id} {...register("role")}><option value="viewer">Viewer</option><option value="editor">Editor</option><option value="owner">Owner</option></Select>}
      </Field>
      <div><Button type="submit" variant="primary" loading={isSubmitting}>Send invite</Button></div>
    </form>
  );
}
// #endregion
