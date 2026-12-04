import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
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
    return () => { root.removeEventListener("keydown", onKey); before?.focus?.(); };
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
