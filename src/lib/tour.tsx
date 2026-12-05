import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Portal, Floating, useEscape, useFocusTrap } from "./a11y";
import { Button } from "./core";
import { useStrings } from "./strings";

/** One stop on a tour. */
export type TourStep = {
  /** A CSS selector for the element to point at, or a function that returns it. Leave it out, or let it match nothing, to show the step centred on the page. */
  target?: string | (() => Element | null);
  title: ReactNode;
  body: ReactNode;
  /** Which side of the element the card goes on. It flips when there is no room. */
  placement?: "top" | "bottom";
};

const find = (t: TourStep["target"]): HTMLElement | null => {
  if (!t) return null;
  try { return (typeof t === "string" ? document.querySelector(t) : t()) as HTMLElement | null; } catch { return null; }
};

/**
 * A guided tour: a card that points at one element at a time and dims the rest of the page.
 * `open` shows it. Back, Next and Finish move through `steps`; Esc or Skip calls `onClose("skip")`
 * and Finish calls `onClose("finish")`. Remember that the tour was seen (for example with `useLocalStorage`)
 * so it does not start again.
 */
export function Tour({ steps, open, onClose, step: stepProp, onStepChange }: {
  steps: TourStep[];
  open: boolean;
  onClose: (reason: "finish" | "skip") => void;
  /** Controls the current step (0-based). Leave it out and the tour keeps its own count. */
  step?: number;
  onStepChange?: (step: number) => void;
}) {
  const str = useStrings();
  const id = useId();
  const [own, setOwn] = useState(0);
  const step = Math.max(0, Math.min(steps.length - 1, stepProp ?? own));
  const s = steps[step];
  const card = useRef<HTMLElement | null>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const go = (n: number) => { setOwn(n); onStepChange?.(n); };
  useEffect(() => { if (open && stepProp === undefined) setOwn(0); }, [open, stepProp]);

  // Find the element, scroll it into view, and keep the dimmed hole on it.
  useLayoutEffect(() => {
    if (!open || !s) { anchor.current = null; setRect(null); return; }
    const el = find(s.target);
    anchor.current = el;
    if (!el) { setRect(null); return; }
    el.scrollIntoView?.({ block: "center", inline: "nearest" });
    const measure = () => setRect(el.getBoundingClientRect());
    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => { window.removeEventListener("scroll", measure, true); window.removeEventListener("resize", measure); };
  }, [open, s, step]);

  useEscape(open, () => onClose("skip"));
  useFocusTrap(card as React.RefObject<HTMLElement>, open && !!s);
  // Move focus to the card when the step changes, so the new title is read out.
  useEffect(() => { if (open) card.current?.focus(); }, [open, step]);

  if (!open || !s) return null;
  const last = step === steps.length - 1;
  const pad = 6;
  const body = (
    <>
      <p className="tw-sub">{str.tourStep(step + 1, steps.length)}</p>
      <h3 id={`${id}-t`} className="tw-tour__title">{s.title}</h3>
      <div id={`${id}-b`} className="tw-tour__body">{s.body}</div>
      <div className="tw-tour__foot">
        <Button size="sm" variant="ghost" onClick={() => onClose("skip")}>{str.skipTour}</Button>
        <span className="tw-tour__nav">
          {step > 0 && <Button size="sm" onClick={() => go(step - 1)}>{str.back}</Button>}
          <Button size="sm" variant="primary" onClick={() => (last ? onClose("finish") : go(step + 1))}>{last ? str.finish : str.next}</Button>
        </span>
      </div>
    </>
  );
  const common = { role: "dialog", "aria-modal": true, "aria-labelledby": `${id}-t`, "aria-describedby": `${id}-b`, tabIndex: -1 } as const;
  return (
    <Portal>
      <div className={rect ? "tw-tour__block" : "tw-tour__dim"} aria-hidden="true" />
      {rect && <div className="tw-tour__hole" aria-hidden="true"
        style={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }} />}
      {rect ? (
        <Floating {...common} anchor={anchor} placement={s.placement ?? "bottom"} align="center" offset={pad + 8} className="tw-tour__card" ref={card}>{body}</Floating>
      ) : (
        <section {...common} className="tw-tour__card tw-tour__card--center" ref={card as React.RefObject<HTMLElement>}>{body}</section>
      )}
    </Portal>
  );
}
