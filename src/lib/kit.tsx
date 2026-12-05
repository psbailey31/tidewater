import type { ReactNode } from "react";
import { Button, ToneIcon } from "./core";
import { Icon } from "./icons";
import { useStrings } from "./strings";

/* Page header used by every screen */
export const Head = ({ crumb, title, sub, children }: { crumb: string; title: string; sub?: string; children?: ReactNode }) => (
  <div className="top">
    <div>
      <div className="crumb">Tidewater / {crumb}</div>
      <h1>{title}</h1>
      {sub && <div className="tw-sub" style={{ marginTop: 4 }}>{sub}</div>}
    </div>
    <div className="row">{children}</div>
  </div>
);

/* Banner: inline alert with an action */
export function Banner({ tone = "bad", title, text, action, onAction, onDismiss }: { tone?: "bad" | "warn" | "ok" | "neutral"; title: string; text?: string; action?: string; onAction?: () => void; onDismiss?: () => void }) {
  const str = useStrings();
  return (
    <div className={`tw-banner tw-banner--${tone}`} role={tone === "bad" ? "alert" : "status"}>
      <ToneIcon tone={tone} className="tw-banner__icon" />
      <div className="tw-banner__text"><strong>{title}</strong>{text && <span>{text}</span>}</div>
      {action && <Button size="sm" onClick={onAction}>{action}</Button>}
      {onDismiss && <button type="button" className="tw-toast__x" aria-label={str.dismiss} onClick={onDismiss}><Icon name="x" size={14} /></button>}
    </div>
  );
}

/* Stat tile */
export const StatTile = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
  <div className="tw-tile">
    <div className="tw-label">{label}</div>
    <div className="tw-tile__value">{value}</div>
    {sub && <div className="tw-sub">{sub}</div>}
  </div>
);

/* Last-N-runs bar strip. Marks 'f' as failed, 's' slow, anything else ok. */
export function RunBars({ runs }: { runs: string }) {
  return (
    <div className="tw-runs" aria-label="Recent runs">
      {runs.split("").map((r, i) => <span key={i} className={r === "f" ? "bad" : r === "s" ? "warn" : r === "-" ? "idle" : ""} />)}
    </div>
  );
}

/* Wizard stepper */
export function Stepper({ steps, current, onGo }: { steps: string[]; current: number; onGo?: (i: number) => void }) {
  return (
    <ol className="tw-stepper">
      {steps.map((s, i) => (
        <li key={s} className={i === current ? "on" : i < current ? "done" : ""}>
          <button onClick={() => onGo?.(i)} aria-current={i === current ? "step" : undefined}>
            <span className="tw-stepper__n">{i < current ? <Icon name="check" size={12} /> : i + 1}</span>{s}
          </button>
        </li>
      ))}
    </ol>
  );
}

/* Option card (radio-like) */
export function ChoiceCard({ title, text, selected, onSelect }: { title: string; text: string; selected: boolean; onSelect: () => void }) {
  return (
    <button role="radio" aria-checked={selected} className="tw-choice" onClick={onSelect}>
      <strong>{title}</strong><span className="tw-sub">{text}</span>
    </button>
  );
}

/* Pagination */
export function Pagination({ page, pages, onChange, note }: { page: number; pages: number; onChange: (p: number) => void; note: string }) {
  const str = useStrings();
  return (
    <div className="tw-pager">
      <span className="tw-sub">{note}</span>
      <div className="row" style={{ gap: 6 }}>
        <Button size="sm" variant="ghost" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label={str.previousPage} icon={<Icon name="chevron-left" />} className="tw-btn--icon" />
        <span className="tw-sub">{page} / {pages}</span>
        <Button size="sm" variant="ghost" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label={str.nextPage} icon={<Icon name="chevron-right" />} className="tw-btn--icon" />
      </div>
    </div>
  );
}

/* Filter select, small pill with a native select inside */
export function Filter({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <select className="tw-select tw-filter" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

/* Activity feed */
export function Feed({ items }: { items: { title: string; sub: string; when: string; tone?: "bad" | "ok" }[] }) {
  return (
    <ul className="tw-feed">
      {items.map((i) => (
        <li key={i.title}>
          <span className={`tw-feed__dot ${i.tone ?? ""}`} />
          <div><div>{i.title}</div><div className="tw-sub">{i.sub}</div></div>
          <span className="tw-sub">{i.when}</span>
        </li>
      ))}
    </ul>
  );
}
