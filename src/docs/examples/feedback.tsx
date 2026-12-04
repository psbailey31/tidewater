import { useState } from "react";
import { Banner, Button, EmptyState, ErrorState, Progress, Skeleton, Spinner, Tooltip, useToast } from "../../lib";

// #region Toast
export function ToastExample() {
  const toast = useToast();
  return (
    <div className="row">
      <Button onClick={() => toast("Workflow saved", { tone: "ok" })}>Save</Button>
      <Button onClick={() => toast("Run R-8841 failed", {
        tone: "bad", description: "Stripe returned 502", action: { label: "Retry", onClick: () => toast("Retrying") },
      })}>Fail a run</Button>
    </div>
  );
}
// #endregion

// #region Banner
export function BannerExample() {
  const [open, setOpen] = useState(true);
  if (!open) return <Button size="sm" onClick={() => setOpen(true)}>Show banner</Button>;
  return (
    <Banner tone="warn" title="Okta token expires in 3 days" text="Reconnect before Friday or access reviews pause."
      action="Reconnect" onAction={() => setOpen(false)} onDismiss={() => setOpen(false)} />
  );
}
// #endregion

// #region Progress
export function ProgressExample() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Progress label="API quota" value={72} />
      <Progress label="Near limit" value={94} tone="bad" />
    </div>
  );
}
// #endregion

// #region Spinner
export function SpinnerExample() {
  return <div className="row"><Spinner size="sm" /><Spinner /><Spinner size="lg" label="Loading runs" /></div>;
}
// #endregion

// #region Skeleton
export function SkeletonExample() {
  return (
    <div className="row" style={{ alignItems: "flex-start" }}>
      <Skeleton width={28} height={28} round />
      <div style={{ flex: 1, display: "grid", gap: 6 }}><Skeleton width="60%" /><Skeleton width="35%" height={10} /></div>
    </div>
  );
}
// #endregion

// #region EmptyState
export function EmptyStateExample() {
  return <EmptyState title="No runs yet" hint="Runs appear here once the workflow fires." action={<Button size="sm">Run now</Button>} />;
}
// #endregion

// #region ErrorState
export function ErrorStateExample() {
  const toast = useToast();
  return <ErrorState title="Couldn't load runs" detail="NetSuite did not answer within 30 seconds." onRetry={() => toast("Retrying")} />;
}
// #endregion

// #region Tooltip
export function TooltipExample() {
  return (
    <Tooltip text="Retries every 5 minutes">
      <Button>Pause retries</Button>
    </Tooltip>
  );
}
// #endregion
