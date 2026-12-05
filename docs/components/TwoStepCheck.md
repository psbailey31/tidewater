# TwoStepCheck

Six-digit code from an authenticator app. The demo accepts 123456.

## Example

```tsx
import { useState } from "react";
import type { ReactNode } from "react";
import { Button, OtpInput, Stack, useToast } from "@psbailey/tidewater";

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

export function TwoStepCheckExample() {
  const toast = useToast();
  const [code, setCode] = useState("");
  const [bad, setBad] = useState(false);
  const check = (c: string) => { if (c === "123456") toast("Signed in", { tone: "ok" }); else { setBad(true); setCode(""); } };
  return (
    <AuthFrame title="Check it's you" subtitle={<>Enter the 6-digit code from your authenticator app. Try <span className="tw-mono">123456</span>.</>}
      footer={<a href="#usage/TwoStepCheck">Use a recovery code instead</a>}>
      <Stack gap={4}>
        <OtpInput label="Verification code" value={code} onChange={(c) => { setCode(c); setBad(false); }} onComplete={check} invalid={bad} autoFocus />
        {bad && <span className="tw-hint tw-hint--error" role="alert">That code didn't work. Codes change every 30 seconds.</span>}
        <Button variant="primary" block disabled={code.length < 6} onClick={() => check(code)}>Verify</Button>
      </Stack>
    </AuthFrame>
  );
}
```
