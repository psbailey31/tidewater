# SignIn

Email and password with SSO, a remembered session and a clear error.

## Example

```tsx
import { useState } from "react";
import type { ReactNode, FormEvent } from "react";
import { Banner, Button, Checkbox, Divider, Field, Icon, Input, PasswordInput, Stack } from "@psbailey/tidewater";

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

export function SignInExample() {
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    setTimeout(() => { setBusy(false); setError(true); }, 700);
  };
  return (
    <AuthFrame title="Sign in" subtitle="Welcome back to your ops workspace." footer={<>New to Fieldnote? <a href="#usage/SignIn">Create an account</a></>}>
      <Stack gap={4}>
        <Button block icon={<Icon name="link" />}>Continue with SSO</Button>
        <Divider label="or" />
        <form onSubmit={submit} noValidate>
          <Stack gap={4}>
            {error && <Banner tone="bad" title="That email and password don't match" text="Check both, or reset your password." />}
            <Field label="Work email">{(id) => <Input id={id} type="email" autoComplete="email" invalid={error} defaultValue="dana@fieldnote.io" />}</Field>
            <Field label="Password">{(id) => <PasswordInput id={id} autoComplete="current-password" invalid={error} />}</Field>
            <Stack direction="row" justify="space-between" align="center">
              <Checkbox label="Keep me signed in" defaultChecked />
              <a href="#usage/ResetPassword">Forgot password?</a>
            </Stack>
            <Button type="submit" variant="primary" block loading={busy}>Sign in</Button>
          </Stack>
        </form>
      </Stack>
    </AuthFrame>
  );
}
```
