# NewPassword

Choose and repeat a new password, with a strength meter.

## Example

```tsx
import { useState } from "react";
import type { ReactNode } from "react";
import { Button, Field, PasswordInput, Stack, useToast } from "@psbailey/tidewater";

/* Centred card used by every sign-in screen. */
function AuthFrame({ title, subtitle, children, footer }: { title: string; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="tw-auth">
      <div className="tw-auth__card">
        <div className="tw-auth__brand"><span className="tw-auth__logo" />Fieldnote</div>
        <h1 className="tw-auth__title">{title}</h1>
        {subtitle && <p className="tw-auth__sub">{subtitle}</p>}
        {children}
      </div>
      {footer && <p className="tw-auth__foot">{footer}</p>}
    </div>
  );
}

export function NewPasswordExample() {
  const toast = useToast();
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const mismatch = again.length > 0 && again !== pw;
  return (
    <AuthFrame title="Choose a new password" subtitle="Use 12 or more characters. A short sentence works well.">
      <form onSubmit={(e) => { e.preventDefault(); if (!mismatch && pw.length >= 12) toast("Password changed", { tone: "ok" }); }}>
        <Stack gap={4}>
          <Field label="New password">{(id) => <PasswordInput id={id} value={pw} onChange={(e) => setPw(e.target.value)} strength autoComplete="new-password" />}</Field>
          <Field label="Type it again" error={mismatch ? "The two passwords are different" : undefined}>
            {(id) => <PasswordInput id={id} value={again} onChange={(e) => setAgain(e.target.value)} invalid={mismatch} autoComplete="new-password" />}
          </Field>
          <Button type="submit" variant="primary" block disabled={pw.length < 12 || mismatch || !again}>Save password</Button>
        </Stack>
      </form>
    </AuthFrame>
  );
}
```
