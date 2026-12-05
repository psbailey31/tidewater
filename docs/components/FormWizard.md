# FormWizard

A form in steps, with validation before each Next, an error summary and focus that goes to the first bad field.

**Use it for:** Sign-up, checkout and setup flows that are too long for one page. Give each step a validate function that returns messages by field key. When the reader presses Next and there are problems, they stay on the step, a summary lists the problems, and focus moves to the first field with a message. Name each input with the same key (name="email") so focus can find it. Earlier steps can be revisited at any time; later steps open only after the ones before pass. The last step shows the submit button and checks every step again, so a value changed on an earlier step cannot slip through.

**Use something else:** A plain form with Field and Input when everything fits on one screen. Stepper alone when you only need a progress indicator.

## Example

```tsx
import { useState } from "react";
import { Field, FormWizard, IbanInput, Input } from "@psbailey/tidewater";
import type { WizardStep } from "@psbailey/tidewater";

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
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(values: V) => void` | – | Called with the whole new values object. |
| `onSubmit` (required) | `(values: V) => void \| Promise<void>` | – | Called with the values once every step passes. Return a promise to show a busy button. |
| `steps` (required) | `WizardStep<V>[]` | – | The steps in order. Each has id, title, render and optionally description, optional and validate. |
| `values` (required) | `object` | – | All field values, in one object (controlled). |
| `defaultStep` | `number` | `0` | Index of the step to start on. |
| `label` | `string` | – | Accessible name of the form. |
| `submitLabel` | `string` | – | Text of the button on the last step. |

## Keyboard and accessibility

- The step list is an ordered list of buttons, and the current one has aria-current="step".
- Each step change moves focus to the step heading and announces Step 2 of 3 and its title to screen readers.
- Problems are listed in a group named Fix N problems to continue, and each field also carries its own message through Field.
- Enter moves to the next step, and submits on the last. Steps that are not reached yet are disabled in the list.
