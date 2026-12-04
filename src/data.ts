export type Tone = "ok" | "warn" | "bad" | "accent" | "neutral";
export type Flow = { name: string; route: string; runs: string; label: string; tone: Tone };

const ok = "oooooooooooooooooooooooo";
const mix = (at: number, ch: string) => ok.slice(0, at) + ch + ok.slice(at + 1);

export const ALL_FLOWS: Flow[] = [
  { name: "Invoice reconciliation", route: "stripe → netsuite", runs: "ooooooooooooooooooosfffs", label: "3.1× slower", tone: "bad" },
  { name: "Employee onboarding", route: "rippling → okta → slack", runs: ok, label: "Healthy", tone: "ok" },
  { name: "Quarterly access review", route: "okta → jira", runs: ok, label: "Waiting on you", tone: "accent" },
  { name: "Vendor renewals", route: "gmail → notion", runs: mix(12, "f"), label: "Healthy", tone: "ok" },
  { name: "Payroll export", route: "gusto → netsuite", runs: ok, label: "Next 14:00", tone: "neutral" },
  { name: "Expense sync", route: "ramp → netsuite", runs: mix(15, "f"), label: "Healthy", tone: "ok" },
  { name: "Contract intake", route: "docusign → drive", runs: ok, label: "Healthy", tone: "ok" },
  { name: "Laptop returns", route: "rippling → linear", runs: mix(14, "f"), label: "2 retries", tone: "warn" },
  { name: "Weekly ops digest", route: "mullion → slack", runs: ok, label: "Next Mon 09:00", tone: "neutral" },
  { name: "Month-end close checklist", route: "netsuite → slack", runs: ok, label: "Healthy", tone: "ok" },
  { name: "Refund review", route: "stripe → zendesk", runs: ok, label: "Next 15:00", tone: "neutral" },
  { name: "New vendor setup", route: "docusign → netsuite", runs: ok, label: "Healthy", tone: "ok" },
  { name: "Offboarding", route: "rippling → okta", runs: mix(10, "f"), label: "1 retry", tone: "warn" },
  { name: "Card spend alerts", route: "ramp → slack", runs: ok, label: "Healthy", tone: "ok" },
  { name: "Purchase orders", route: "gmail → netsuite", runs: ok, label: "Healthy", tone: "ok" },
  { name: "Access requests", route: "slack → okta", runs: ok, label: "Waiting on you", tone: "accent" },
  { name: "Receipt chasing", route: "gmail → ramp", runs: ok, label: "Healthy", tone: "ok" },
  { name: "Audit pack", route: "drive → notion", runs: ok, label: "Next Fri", tone: "neutral" },
];

export type QueueRun = { id: string; flow: string; route: string; trigger: string; started: string };
export const QUEUE: QueueRun[] = [
  { id: "R-8837", flow: "Invoice reconciliation", route: "stripe → netsuite", trigger: "Retry", started: "10:40:12" },
  { id: "R-8843", flow: "Invoice reconciliation", route: "stripe → netsuite", trigger: "Schedule", started: "10:45:00" },
  { id: "R-8844", flow: "Expense sync", route: "ramp → netsuite", trigger: "Schedule", started: "10:45:00" },
  { id: "R-8846", flow: "Payroll export", route: "gusto → netsuite", trigger: "Manual", started: "10:47:31" },
  { id: "R-8848", flow: "Vendor renewals", route: "gmail → notion", trigger: "Schedule", started: "10:50:00" },
  { id: "R-8849", flow: "Contract intake", route: "docusign → drive", trigger: "Webhook", started: "10:52:18" },
  { id: "R-8851", flow: "Invoice reconciliation", route: "stripe → netsuite", trigger: "Retry", started: "10:55:12" },
  { id: "R-8852", flow: "Expense sync", route: "ramp → netsuite", trigger: "Schedule", started: "11:00:00" },
  { id: "R-8853", flow: "Employee onboarding", route: "rippling → okta → slack", trigger: "Webhook", started: "11:01:02" },
];
