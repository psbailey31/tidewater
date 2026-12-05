import { useState } from "react";
import type { ReactNode } from "react";
import { Banner, Button, Checkbox, CodeBlock, Divider, Field, Icon, Input, OtpInput, PasswordInput, Stack, useToast } from "../../lib";

// #region setup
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
// #endregion

// #region SignIn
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
// #endregion

// #region TwoStepCheck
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
// #endregion

// #region ResetPassword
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
// #endregion

// #region NewPassword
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
// #endregion

// #region NotFound
export function NotFoundExample() {
  return (
    <div className="tw-errpage">
      <span className="tw-errpage__code tw-num">404</span>
      <h1 className="tw-errpage__title">This page isn't here</h1>
      <p className="tw-errpage__text">The workflow may have been deleted, or the link has a typo.</p>
      <Stack direction="row" gap={2} justify="center">
        <Button variant="primary" icon={<Icon name="overview" />}>Go to overview</Button>
        <Button icon={<Icon name="search" />}>Search workflows</Button>
      </Stack>
    </div>
  );
}
// #endregion

// #region ErrorPage
export function ErrorPageExample() {
  return (
    <div className="tw-errpage">
      <span className="tw-errpage__code tw-num">500</span>
      <h1 className="tw-errpage__title">Something broke on our side</h1>
      <p className="tw-errpage__text">Your workflows are still running. Try again in a minute; if it keeps happening, send us the details below.</p>
      <Stack direction="row" gap={2} justify="center">
        <Button variant="primary" icon={<Icon name="refresh" />} onClick={() => location.reload()}>Reload</Button>
        <Button icon={<Icon name="external" />}>Status page</Button>
      </Stack>
      <div className="tw-errpage__detail">
        <CodeBlock title="Error details" json={{ error: "internal", ref: "err_7f3a91", at: "2026-12-05T00:58:12Z" }} />
      </div>
    </div>
  );
}
// #endregion
