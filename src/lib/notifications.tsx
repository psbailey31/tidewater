import { useCallback, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "./icons";
import type { IconName } from "./icons";
import { Popover } from "./overlays";
import { useToast } from "./core";
import { formatRelative } from "./format";

export type NotificationItem = {
  id: string; title: ReactNode; body?: ReactNode; time: Date | number; read?: boolean;
  tone?: "neutral" | "ok" | "warn" | "bad"; icon?: IconName; href?: string;
  /** Heading to list this item under when `groupBy="group"`, such as "Deployments" or "Mentions". */
  group?: string;
};

const DAY = 86400000;
/** "Today", "Yesterday", or "Earlier" for a time, relative to `now`. */
export function dayGroup(time: Date | number, now: Date | number = Date.now()): string {
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  const t = +new Date(time);
  return t >= +start ? "Today" : t >= +start - DAY ? "Yesterday" : "Earlier";
}

/** Splits items into headed groups, keeping each group's items in their given order and the groups in order of first appearance. */
export function groupNotifications(items: NotificationItem[], by: "day" | "group", now: Date | number = Date.now()): { title: string; items: NotificationItem[] }[] {
  const out: { title: string; items: NotificationItem[] }[] = [];
  for (const n of items) {
    const title = by === "day" ? dayGroup(n.time, now) : n.group ?? "Other";
    const g = out.find((x) => x.title === title);
    if (g) g.items.push(n); else out.push({ title, items: [n] });
  }
  return out;
}

/**
 * Desktop notifications from the browser, for things that matter when the tab is in the background.
 * Ask for permission from a button click (browsers ignore it otherwise), then call `notify`.
 *   const bn = useBrowserNotifications();
 *   if (bn.permission === "default") <Button onClick={bn.request}>Turn on alerts</Button>
 *   bn.notify("Deploy failed", { body: "api-gateway · production", onClick: () => open() });
 */
export function useBrowserNotifications() {
  const supported = typeof window !== "undefined" && "Notification" in window;
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">(supported ? Notification.permission : "unsupported");
  const request = useCallback(async () => {
    if (!supported) return "unsupported" as const;
    const p = await Notification.requestPermission();
    setPermission(p);
    return p;
  }, [supported]);
  const notify = useCallback((title: string, { body, tag, icon, onClick, onlyWhenHidden = true }: { body?: string; tag?: string; icon?: string; onClick?: () => void; onlyWhenHidden?: boolean } = {}) => {
    if (!supported || Notification.permission !== "granted") return null;
    if (onlyWhenHidden && document.visibilityState === "visible") return null;
    const n = new Notification(title, { body, tag, icon });
    n.onclick = () => { window.focus(); onClick?.(); n.close(); };
    return n;
  }, [supported]);
  return { supported, permission, request, notify };
}

const TONE_ICON: Record<string, IconName> = { ok: "success", warn: "warning", bad: "error", neutral: "bell" };

/**
 * A bell with an unread count that opens the notification list. You own the list:
 * mark items read in onRead / onReadAll, remove them in onDismiss.
 */
export function NotificationCenter({ items, onRead, onReadAll, onDismiss, onOpen, title = "Notifications", empty = "You're all caught up.", locale, footer, groupBy = "none" }: {
  /** List under headings: "day" (Today, Yesterday, Earlier) or "group" (each item's `group`). Default "none". */
  groupBy?: "none" | "day" | "group";
  items: NotificationItem[];
  onRead?: (id: string) => void;
  onReadAll?: () => void;
  onDismiss?: (id: string) => void;
  /** Called when an item is clicked, after it is marked read. */
  onOpen?: (item: NotificationItem) => void;
  title?: string; empty?: ReactNode; locale?: string; footer?: ReactNode;
}) {
  const unread = items.filter((i) => !i.read).length;
  const sections = useMemo(() => (groupBy === "none" ? [{ title: "", items }] : groupNotifications(items, groupBy)), [items, groupBy]);
  const row = (n: NotificationItem) => (
    <li key={n.id} className={`tw-notif__item${n.read ? "" : " is-unread"}`}>
      <button type="button" className="tw-notif__main" onClick={() => { if (!n.read) onRead?.(n.id); onOpen?.(n); }}>
        <span className={`tw-notif__icon tw-notif__icon--${n.tone ?? "neutral"}`}><Icon name={n.icon ?? TONE_ICON[n.tone ?? "neutral"]} size={14} /></span>
        <span className="tw-notif__text">
          <span className="tw-notif__title">{n.title}</span>
          {n.body && <span className="tw-notif__body">{n.body}</span>}
          <time className="tw-sub">{formatRelative(n.time, { locale })}</time>
        </span>
        {!n.read && <span className="tw-notif__dot" aria-label="Unread" />}
      </button>
      {onDismiss && <button type="button" className="tw-tag__x tw-notif__x" aria-label="Dismiss" onClick={() => onDismiss(n.id)}><Icon name="x" size={12} /></button>}
    </li>
  );
  return (
    <Popover align="end" title={undefined} trigger={(p) => (
      <button {...p} type="button" className="tw-btn tw-btn--ghost tw-btn--icon tw-bell" aria-label={unread ? `${title}, ${unread} unread` : title}>
        <Icon name="bell" />{unread > 0 && <span className="tw-bell__count tw-num" aria-hidden="true">{unread > 99 ? "99+" : unread}</span>}
      </button>
    )}>
      <div className="tw-notif">
        <div className="tw-notif__head">
          <strong>{title}</strong>
          {unread > 0 && onReadAll && <button type="button" className="tw-notif__link" onClick={onReadAll}>Mark all read</button>}
        </div>
        {items.length === 0 ? (
          <div className="tw-notif__empty"><Icon name="inbox" size={20} /><span>{empty}</span></div>
        ) : (
          <div className="tw-notif__scroll">
            {sections.map((s) => (
              <section key={s.title || "all"} aria-label={s.title || undefined}>
                {s.title && <h4 className="tw-notif__group">{s.title}<span className="tw-sub"> · {s.items.filter((i) => !i.read).length ? `${s.items.filter((i) => !i.read).length} unread` : "read"}</span></h4>}
                <ul className="tw-notif__list">{s.items.map(row)}</ul>
              </section>
            ))}
          </div>
        )}
        {footer && <div className="tw-notif__foot">{footer}</div>}
      </div>
    </Popover>
  );
}

/**
 * Do the action now, offer Undo in a toast, and only call `commit` when the toast runs out.
 *   const undoable = useUndoToast();
 *   undoable("Workflow deleted", { apply: () => hide(id), undo: () => show(id), commit: () => api.delete(id) });
 */
export function useUndoToast() {
  const toast = useToast();
  const timers = useRef(new Set<number>());
  return useCallback((text: string, { apply, undo, commit, duration = 6000, description }: {
    apply?: () => void; undo: () => void; commit?: () => void; duration?: number; description?: string;
  }) => {
    apply?.();
    let undone = false;
    const t = window.setTimeout(() => { timers.current.delete(t); if (!undone) commit?.(); }, duration);
    timers.current.add(t);
    toast(text, { description, duration, action: { label: "Undo", onClick: () => { undone = true; window.clearTimeout(t); timers.current.delete(t); undo(); } } });
  }, [toast]);
}
