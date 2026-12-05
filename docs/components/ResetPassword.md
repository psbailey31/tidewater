# ResetPassword

Ask for an email and confirm the link was sent, without saying whether the account exists.

## Example

```tsx
import { useState } from "react";
import type { ReactNode } from "react";
import { Banner, Button, Field, Input, Stack } from "@psbailey/tidewater";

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

export function ResetPasswordExample() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <AuthFrame title="Reset your password" subtitle="We'll email you a link that works for 30 minutes." footer={<a href="#usage/SignIn">Back to sign in</a>}>
      {sent ? (
        <Banner tone="ok" title="Check your inbox" text={`If ${sent} has an account, the link is on its way.`} />
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setSent(new FormData(e.currentTarget).get("email") as string); }}>
          <Stack gap={4}>
            <Field label="Work email">{(id) => <Input id={id} name="email" type="email" required autoComplete="email" />}</Field>
            <Button type="submit" variant="primary" block>Send reset link</Button>
          </Stack>
        </form>
      )}
    </AuthFrame>
  );
}
```
