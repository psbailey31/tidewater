import { useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Avatar, Button, cx } from "./core";
import type { AvatarProps } from "./core";
import { Icon } from "./icons";
import { useStrings } from "./strings";
import { Floating } from "./a11y";

export type Status = "running" | "queued" | "done" | "failed" | "paused" | "waiting" | "scheduled";
const STATUS: Record<Status, { label: string; tone: string }> = {
  running: { label: "Running", tone: "accent" }, queued: { label: "Queued", tone: "neutral" },
  done: { label: "Done", tone: "ok" }, failed: { label: "Failed", tone: "bad" }, paused: { label: "Paused", tone: "warn" },
  waiting: { label: "Waiting on you", tone: "accent" }, scheduled: { label: "Scheduled", tone: "neutral" },
};

/** Status chip for runs and workflows. `label` overrides the default text. */
export function StatusChip({ status, label }: { status: Status; label?: string }) {
  const s = STATUS[status];
  return (
    <span className={`tw-status tw-status--${s.tone} tw-status--${status}`}>
      <span className="tw-status__mark" aria-hidden="true" />{label ?? s.label}
    </span>
  );
}

/** Removable tag. */
export function Tag({ children, onRemove }: { children: ReactNode; onRemove?: () => void }) {
  const str = useStrings();
  return (
    <span className="tw-tag">
      {children}
      {onRemove && <button className="tw-tag__x" aria-label={str.remove(typeof children === "string" ? children : "tag")} onClick={onRemove}><Icon name="x" size={12} /></button>}
    </span>
  );
}

export function AvatarGroup({ names, people, max = 3, size = "md", shape = "circle", label }: {
  /** Names only. Use `people` for photos and presence. */
  names?: string[];
  people?: Pick<AvatarProps, "name" | "src" | "status" | "statusLabel">[];
  /** How many to show before +N. */
  max?: number;
  size?: AvatarProps["size"];
  shape?: AvatarProps["shape"];
  /** Accessible name for the group. Defaults to the count, e.g. "5 people". */
  label?: string;
}) {
  const list = people ?? (names ?? []).map((name) => ({ name }));
  const shown = list.slice(0, max), hidden = list.slice(max);
  return (
    <span className={cx("tw-avatars", size !== "md" && `tw-avatars--${size}`)} role="group" aria-label={label ?? `${list.length} ${list.length === 1 ? "person" : "people"}`}>
      {/* Earlier avatars sit on top so each presence dot stays visible. */}
      {shown.map((p, i) => <span key={`${p.name}-${i}`} className="tw-avatars__item" style={{ zIndex: shown.length - i }}><Avatar {...p} size={size} shape={shape} /></span>)}
      {hidden.length > 0 && (
        <span className={cx("tw-avatar tw-avatar--more", size !== "md" && `tw-avatar--${size}`, shape === "square" && "tw-avatar--square")}
          role="img" aria-label={`${hidden.length} more: ${hidden.map((p) => p.name).join(", ")}`} title={hidden.map((p) => p.name).join(", ")}>
          <span className="tw-avatar__initials" aria-hidden="true">+{hidden.length}</span>
        </span>
      )}
    </span>
  );
}

export const Divider = ({ label }: { label?: string }) =>
  label ? <div className="tw-divider tw-divider--label" role="separator"><span>{label}</span></div> : <hr className="tw-divider" />;

export function Spinner({ size = "md", label }: { size?: "sm" | "md" | "lg"; label?: string }) {
  const str = useStrings();
  return <span className={`tw-spinner tw-spinner--${size}`} role="status" aria-label={label ?? str.loading} />;
}

/** Placeholder block while content loads. */
export const Skeleton = ({ width = "100%", height = 12, round }: { width?: number | string; height?: number; round?: boolean }) =>
  <span className="tw-skeleton" aria-hidden="true" style={{ width, height, borderRadius: round ? 999 : undefined }} />;

export function Progress({ value, tone = "accent", label }: { value: number; tone?: "accent" | "ok" | "warn" | "bad"; label?: string }) {
  return (
    <div className="tw-field">
      {label && <div className="tw-slider__head"><span className="tw-label">{label}</span><span className="tw-sub">{Math.round(value)}%</span></div>}
      <div className="tw-progress" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <span className={`tw-progress__bar tw-progress__bar--${tone}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
    </div>
  );
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="tw-crumbs">
        {items.map((i, n) => (
          <li key={i.label}>{i.href && n < items.length - 1 ? <a href={i.href}>{i.label}</a> : <span aria-current={n === items.length - 1 ? "page" : undefined}>{i.label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

/** Page title block: breadcrumb, title, subtitle and actions. */
export function PageTitle({ crumbs, title, subtitle, actions }: { crumbs?: string[]; title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="tw-pagetitle">
      <div>
        {crumbs && <div className="tw-pagetitle__crumb">{crumbs.join(" / ")}</div>}
        <h1>{title}</h1>
        {subtitle && <div className="tw-sub">{subtitle}</div>}
      </div>
      {actions && <div className="tw-pagetitle__actions">{actions}</div>}
    </div>
  );
}

/** Error panel with a retry action. */
export function ErrorState({ title, detail, onRetry }: { title?: string; detail?: string; onRetry?: () => void }) {
  const str = useStrings();
  return (
    <div className="tw-empty tw-error" role="alert">
      <Icon name="error" size={20} className="tw-error__icon" />
      <strong>{title ?? str.somethingWrong}</strong>{detail}
      {onRetry && <div style={{ marginTop: 12 }}><Button size="sm" onClick={onRetry}>{str.tryAgain}</Button></div>}
    </div>
  );
}

/** Hover/focus tooltip. Wraps one focusable child. */
export function Tooltip({ text, children, side = "top" }: { text: string; children: ReactNode; side?: "top" | "bottom" }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  return (
    <span ref={wrap} className="tw-tip" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)} onBlur={() => setShow(false)} aria-describedby={show ? id : undefined}>
      {children}
      {show && <Floating as="span" anchor={wrap} placement={side} align="center" offset={8} id={id} role="tooltip" className="tw-tip__box">{text}</Floating>}
    </span>
  );
}
