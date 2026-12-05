import { createContext, createElement, forwardRef, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";

/* Overlays render into a node inside <ThemeProvider> so they keep the theme's tokens
   but escape parents with overflow:hidden or transforms. */
export const PortalCtx = createContext<HTMLElement | null>(null);

export function Portal({ children }: { children: ReactNode }) {
  const target = useContext(PortalCtx);
  const [fallback, setFallback] = useState<HTMLElement | null>(null);
  useEffect(() => { if (!target) setFallback(document.body); }, [target]);
  const el = target ?? fallback;
  return el ? createPortal(children, el) : null;
}

export function useEscape(active: boolean, onEscape: () => void) {
  const cb = useRef(onEscape);
  cb.current = onEscape;
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); cb.current(); } };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [active]);
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Keeps Tab inside `ref` while active, focuses the first field on open, and restores focus on close. */
export function useFocusTrap(ref: RefObject<HTMLElement>, active: boolean) {
  useLayoutEffect(() => {
    if (!active || !ref.current) return;
    const root = ref.current;
    const before = document.activeElement as HTMLElement | null;
    const first = root.querySelector<HTMLElement>("[autofocus]") ?? root.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? root).focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const els = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
      if (!els.length) { e.preventDefault(); return; }
      const a = els[0], z = els[els.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    root.addEventListener("keydown", onKey);
    return () => {
      root.removeEventListener("keydown", onKey);
      // Restore after React's commit finishes: React re-focuses the previously focused element
      // at the end of a commit (restoreSelection), which would undo a synchronous focus here.
      queueMicrotask(() => { if (before?.isConnected) before.focus(); });
    };
  }, [active, ref]);
}

/** Stops the page behind an overlay from scrolling. Safe with several overlays open. */
let locks = 0;
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    if (locks++ === 0) document.documentElement.style.overflow = "hidden";
    return () => { if (--locks === 0) document.documentElement.style.overflow = ""; };
  }, [active]);
}

/** Keeps a closing overlay mounted long enough to play its exit animation. */
export function usePresence(open: boolean, ms = 160) {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) { setMounted(true); return; }
    const t = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(t);
  }, [open, ms]);
  return { mounted, state: open ? "open" : "closed" } as const;
}

/* ---------- Floating ---------- */
type FloatingProps = Omit<HTMLAttributes<HTMLElement>, "style"> & {
  /** The element the panel lines up with. */
  anchor: RefObject<HTMLElement | null>;
  placement?: "top" | "bottom";
  align?: "start" | "end" | "center";
  /** Make the panel at least as wide as the anchor (for select lists). */
  matchWidth?: boolean;
  offset?: number;
  /** Renders a click-outside layer that calls this. */
  onDismiss?: () => void;
  as?: "div" | "ul" | "span";
  style?: CSSProperties;
  children?: ReactNode;
};

/**
 * A panel rendered in the theme's portal layer and positioned against its anchor,
 * so a parent with overflow: hidden or a transform can never clip it. It flips to the other
 * side when there is no room, stays inside the viewport, and follows scrolling and resizing.
 */
export const Floating = forwardRef<HTMLElement, FloatingProps>(function Floating(
  { anchor, placement = "bottom", align = "start", matchWidth, offset = 4, onDismiss, as = "div", style, children, ...rest }, ref) {
  const inner = useRef<HTMLElement | null>(null);
  const [pos, setPos] = useState<{ style: CSSProperties; side: "top" | "bottom" }>({
    style: { position: "fixed", top: 0, left: 0, visibility: "hidden" }, side: placement,
  });
  const place = useCallback(() => {
    const a = anchor.current, el = inner.current;
    if (!a || !el) return;
    const r = a.getBoundingClientRect();
    const w = Math.max(el.offsetWidth, matchWidth ? r.width : 0);
    const vw = window.innerWidth, vh = window.innerHeight, m = 8;
    // Natural height, ignoring a cap set on an earlier pass.
    const prevMax = el.style.maxHeight;
    el.style.maxHeight = "";
    const full = el.scrollHeight || el.offsetHeight;
    el.style.maxHeight = prevMax;
    const roomBelow = vh - r.bottom - offset - m, roomAbove = r.top - offset - m;
    let side = placement;
    if (side === "bottom" && full > roomBelow && roomAbove > roomBelow) side = "top";
    else if (side === "top" && full > roomAbove && roomBelow > roomAbove) side = "bottom";
    // When it fits neither way, cap the height to the side it is on rather than covering the trigger.
    const room = side === "bottom" ? roomBelow : roomAbove;
    const h = Math.min(full, room);
    const maxHeight = full > room ? Math.max(120, room) : undefined;
    let top = side === "bottom" ? r.bottom + offset : r.top - offset - h;
    top = Math.max(m, Math.min(top, vh - h - m));
    let left = align === "end" ? r.right - w : align === "center" ? r.left + r.width / 2 - w / 2 : r.left;
    left = Math.max(m, Math.min(left, vw - w - m));
    setPos({
      side,
      style: { position: "fixed", top, left, right: "auto", bottom: "auto", margin: 0, transform: "none", minWidth: matchWidth ? r.width : undefined, maxHeight, overflowY: maxHeight ? "auto" : undefined },
    });
  }, [anchor, placement, align, matchWidth, offset]);
  useLayoutEffect(() => { place(); }, [place]);
  useEffect(() => {
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => place()) : null;
    if (inner.current) ro?.observe(inner.current);
    return () => { window.removeEventListener("scroll", place, true); window.removeEventListener("resize", place); ro?.disconnect(); };
  }, [place]);
  const setRef = (el: HTMLElement | null) => {
    inner.current = el;
    if (typeof ref === "function") ref(el); else if (ref) (ref as { current: HTMLElement | null }).current = el;
  };
  return (
    <Portal>
      {onDismiss && <div className="tw-scrim" onMouseDown={onDismiss} />}
      {createElement(as, { ...rest, ref: setRef, "data-placement": pos.side, style: { ...style, ...pos.style, zIndex: 80 } }, children)}
    </Portal>
  );
});
