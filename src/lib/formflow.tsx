import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Button, IconButton, cx } from "./core";
import { Icon } from "./icons";
import { useStrings } from "./strings";

/* ---------- FormWizard ---------- */

/** What a step's `render` gets. */
export type WizardContext<V> = {
  values: V;
  /** Sets one value. The error for that key clears. */
  set: <K extends keyof V>(key: K, value: V[K]) => void;
  /** Messages by field key, from the last time the reader tried to move on. Pass `errors[key]` to `Field`'s `error`. */
  errors: Record<string, string>;
};

/** One step of a `FormWizard`. */
export type WizardStep<V> = {
  id: string;
  title: string;
  /** One line under the title. */
  description?: string;
  /** Marks the step "optional" in the step list. It is still validated if `validate` is given. */
  optional?: boolean;
  /** Returns messages by field key, or nothing when the step is fine. Runs before the reader can leave the step. */
  validate?: (values: V) => Record<string, string> | undefined | void;
  render: (ctx: WizardContext<V>) => ReactNode;
};

/**
 * A form split into steps. "Next" runs the step's `validate`. When it finds problems the reader stays put,
 * an error summary appears and focus moves to the first field that has one. Earlier steps can be revisited at any time;
 * later steps open only after the ones before them pass. The last step shows the submit button and re-checks every step first.
 * The form is controlled: keep `values` in your state. Field keys in `errors` are matched to `name` or `id` attributes, so give
 * each input `name={key}` for focus to land on it.
 */
export function FormWizard<V extends object>({ steps, values, onChange, onSubmit, submitLabel, label, defaultStep = 0 }: {
  steps: WizardStep<V>[];
  values: V;
  onChange: (values: V) => void;
  /** Called with the values once every step passes. May return a promise: the button shows a spinner until it settles. */
  onSubmit: (values: V) => void | Promise<void>;
  submitLabel?: string;
  /** Accessible name of the form. */
  label?: string;
  /** Index of the step to start on. */
  defaultStep?: number;
}) {
  const str = useStrings();
  const [index, setIndex] = useState(Math.min(defaultStep, steps.length - 1));
  const [reached, setReached] = useState(Math.min(defaultStep, steps.length - 1));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [say, setSay] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const step = steps[index];
  const last = index === steps.length - 1;

  const set = useCallback(<K extends keyof V>(key: K, value: V[K]) => {
    onChange({ ...values, [key]: value });
    setErrors((e) => { if (!(key as string in e)) return e; const n = { ...e }; delete n[key as string]; return n; });
  }, [values, onChange]);

  // After a step change, move focus to the step heading and say where the reader is.
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus();
    setSay(str.wizardStep(index + 1, steps.length, step.title));
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const check = (s: WizardStep<V>) => s.validate?.(values) ?? {};
  const focusFirst = (errs: Record<string, string>) => {
    const keys = Object.keys(errs);
    const root = form.current;
    if (!root) return;
    for (const k of keys) {
      const el = [...root.querySelectorAll<HTMLElement>("[name], [id]")].find((n) => n.getAttribute("name") === k || n.id === k);
      if (el) { el.focus(); return; }
    }
    summary.current?.focus();
  };
  const fail = (errs: Record<string, string>) => {
    setErrors(errs);
    // Wait a frame so the error text and aria-invalid are in the DOM before focus lands.
    requestAnimationFrame(() => focusFirst(errs));
  };
  const go = (i: number) => { moved.current = true; setErrors({}); setIndex(i); };

  const next = () => {
    const errs = check(step);
    if (Object.keys(errs).length) return fail(errs);
    const to = index + 1;
    setReached((r) => Math.max(r, to));
    go(to);
  };
  const submit = async () => {
    // Check every step, and send the reader to the first one that fails.
    for (let i = 0; i < steps.length; i++) {
      const errs = check(steps[i]);
      if (Object.keys(errs).length) {
        if (i !== index) { moved.current = true; setIndex(i); }
        return fail(errs);
      }
    }
    setBusy(true);
    try { await onSubmit(values); } finally { setBusy(false); }
  };
  const onFormSubmit = (e: FormEvent) => { e.preventDefault(); if (busy) return; last ? void submit() : next(); };

  const problems = Object.values(errors);
  return (
    <form ref={form} className="tw-wizard" aria-label={label} noValidate onSubmit={onFormSubmit}>
      <ol className="tw-wizard__steps" aria-label={str.wizardSteps}>
        {steps.map((s, i) => {
          const state = i === index ? "on" : i < index || i < reached ? "done" : "";
          return (
            <li key={s.id} className={state}>
              <button type="button" disabled={i > reached && i !== index} aria-current={i === index ? "step" : undefined}
                onClick={() => {
                  if (i === index) return;
                  // Going forward through the strip checks each step on the way.
                  if (i > index) { for (let j = index; j < i; j++) { const errs = check(steps[j]); if (Object.keys(errs).length) { if (j !== index) { moved.current = true; setIndex(j); } return fail(errs); } } }
                  go(i);
                }}>
                <span className="tw-wizard__n">{i < index || (i < reached && i !== index) ? <Icon name="check" size={12} /> : i + 1}</span>
                <span className="tw-wizard__t">{s.title}{s.optional && <span className="tw-sub"> ({str.optionalStep})</span>}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="tw-wizard__body">
        <h3 ref={heading} tabIndex={-1} className="tw-wizard__title">{step.title}</h3>
        {step.description && <p className="tw-sub tw-wizard__desc">{step.description}</p>}
        {problems.length > 0 && (
          <div ref={summary} tabIndex={-1} className="tw-wizard__errors" role="group" aria-label={str.fixProblems(problems.length)}>
            <strong>{str.fixProblems(problems.length)}</strong>
            <ul>{problems.map((p, i) => <li key={i}>{p}</li>)}</ul>
          </div>
        )}
        <div className="tw-wizard__fields">{step.render({ values, set, errors })}</div>
      </div>
      <div className="tw-wizard__actions">
        <Button type="button" variant="ghost" disabled={index === 0 || busy} onClick={() => go(index - 1)}>{str.back}</Button>
        <span className="tw-sub" aria-hidden="true">{index + 1} / {steps.length}</span>
        {last
          ? <Button type="submit" variant="primary" loading={busy}>{submitLabel ?? str.submit}</Button>
          : <Button type="submit" variant="primary">{str.next}</Button>}
      </div>
      <div className="tw-sr" role="status" aria-live="polite">{say}</div>
    </form>
  );
}

/* ---------- RepeatableRows ---------- */

/**
 * A list of field groups the reader can add to and remove from: phone numbers, line items, team members.
 * It is controlled. `renderRow` draws one row's fields, and `update` merges changes into that row.
 * Adding a row moves focus into it; removing one moves focus to a neighbour, and both are announced.
 */
export function RepeatableRows<T>({ rows, onChange, newRow, renderRow, rowKey, min = 0, max, label, addLabel, reorder, empty }: {
  rows: T[];
  onChange: (rows: T[]) => void;
  /** Makes the blank row that "Add row" appends. */
  newRow: () => T;
  /** The fields of one row. */
  renderRow: (row: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
  /** A stable key for a row. Without one the position is used, which is fine unless rows hold uncontrolled state. */
  rowKey?: (row: T, index: number) => string;
  /** Fewest rows. The remove button is disabled at this count. */
  min?: number;
  /** Most rows. The add button is disabled at this count. */
  max?: number;
  /** Accessible name of the group. */
  label: string;
  /** Text of the add button. */
  addLabel?: string;
  /** Shows move up and down buttons on each row. */
  reorder?: boolean;
  /** Shown when there are no rows. */
  empty?: ReactNode;
}) {
  const str = useStrings();
  const root = useRef<HTMLDivElement>(null);
  const addBtn = useRef<HTMLButtonElement>(null);
  const focusRow = useRef<number | null>(null);
  const [say, setSay] = useState("");
  const canAdd = max === undefined || rows.length < max;
  const canRemove = rows.length > min;

  useLayoutEffect(() => {
    const i = focusRow.current;
    if (i === null) return;
    focusRow.current = null;
    const row = root.current?.querySelectorAll<HTMLElement>(":scope > .tw-rows__list > .tw-rows__row")[i];
    const target = row?.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea, button:not(.tw-rows__tool)");
    if (target) target.focus(); else addBtn.current?.focus();
  });

  const update = (i: number, patch: Partial<T>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const add = () => { onChange([...rows, newRow()]); focusRow.current = rows.length; setSay(str.rowAdded(rows.length + 1)); };
  const remove = (i: number) => {
    onChange(rows.filter((_, j) => j !== i));
    focusRow.current = rows.length > 1 ? Math.min(i, rows.length - 2) : null;
    if (rows.length <= 1) requestAnimationFrame(() => addBtn.current?.focus());
    setSay(str.rowRemoved(i + 1));
  };
  const move = (i: number, to: number) => {
    const next = rows.slice();
    const [r] = next.splice(i, 1);
    next.splice(to, 0, r);
    onChange(next);
    setSay(str.rowNumber(to + 1, rows.length));
  };

  return (
    <div ref={root} className="tw-rows" role="group" aria-label={label}>
      {rows.length === 0 && <p className="tw-sub tw-rows__empty">{empty ?? str.noRowsYet}</p>}
      <div className="tw-rows__list">
        {rows.map((row, i) => (
          <div key={rowKey ? rowKey(row, i) : i} className="tw-rows__row" role="group" aria-label={str.rowNumber(i + 1, rows.length)}>
            <div className="tw-rows__fields">{renderRow(row, (patch) => update(i, patch), i)}</div>
            <div className="tw-rows__tools">
              {reorder && <>
                <IconButton className="tw-rows__tool" label={str.moveRowUp(i + 1)} variant="ghost" size="sm" disabled={i === 0} onClick={() => move(i, i - 1)}><Icon name="chevron-up" size={14} /></IconButton>
                <IconButton className="tw-rows__tool" label={str.moveRowDown(i + 1)} variant="ghost" size="sm" disabled={i === rows.length - 1} onClick={() => move(i, i + 1)}><Icon name="chevron-down" size={14} /></IconButton>
              </>}
              <IconButton className="tw-rows__tool" label={str.removeRow(i + 1)} variant="ghost" size="sm" disabled={!canRemove} onClick={() => remove(i)}><Icon name="trash" size={14} /></IconButton>
            </div>
          </div>
        ))}
      </div>
      <Button ref={addBtn} type="button" size="sm" disabled={!canAdd} onClick={add}>{addLabel ?? str.addRow}</Button>
      <div className="tw-sr" role="status" aria-live="polite">{say}</div>
    </div>
  );
}

/* ---------- Autosave ---------- */

export type AutosaveStatus = "idle" | "unsaved" | "saving" | "saved" | "error";

/**
 * Saves `value` a short while after it stops changing. The first value is treated as already saved.
 * Only the latest save counts: if the value changes while a save is running, a new save follows it.
 * A failed save (a rejected promise) sets `status` to "error"; `retry()` tries again.
 */
export function useAutosave<T>(value: T, save: (value: T) => void | Promise<void>, { delay = 800, enabled = true }: { delay?: number; enabled?: boolean } = {}) {
  const [status, setStatus] = useState<AutosaveStatus>("idle");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const latest = useRef(value);
  const saver = useRef(save);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const running = useRef(false);
  const again = useRef(false);
  const first = useRef(true);
  saver.current = save;
  latest.current = value;

  const run = useCallback(async () => {
    if (running.current) { again.current = true; return; }
    running.current = true;
    setStatus("saving");
    const sent = latest.current;
    try {
      await saver.current(sent);
      setSavedAt(new Date());
      setStatus(latest.current === sent && !again.current ? "saved" : "unsaved");
    } catch {
      setStatus("error");
      again.current = false;
    } finally {
      running.current = false;
      if (again.current) { again.current = false; void run(); }
    }
  }, []);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!enabled) return;
    setStatus("unsaved");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void run(), delay);
    return () => clearTimeout(timer.current);
  }, [value, delay, enabled, run]);

  /** Saves now, without waiting for the delay. */
  const flush = useCallback(() => { clearTimeout(timer.current); return run(); }, [run]);
  return { status, savedAt, flush, retry: flush };
}

/**
 * A small status line for a form that saves itself: "Unsaved changes", "Saving…", "Saved at 14:32" or "Could not save" with a retry button.
 * Pair it with `useAutosave`, or drive `status` yourself. Changes are announced politely; the saved state does not move the layout.
 */
export function AutosaveIndicator({ status, savedAt, onRetry, locale }: {
  status: AutosaveStatus;
  /** When the last save finished. Shown as a time. */
  savedAt?: Date | null;
  /** Called by the retry button in the error state. */
  onRetry?: () => void;
  /** BCP 47 tag for the time. Defaults to the browser's. */
  locale?: string;
}) {
  const str = useStrings();
  const id = useId();
  const time = savedAt ? savedAt.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }) : "";
  const text = status === "saving" ? str.saving
    : status === "saved" ? (time ? str.savedAt(time) : str.saved)
    : status === "unsaved" ? str.unsaved
    : status === "error" ? str.saveFailed : "";
  return (
    <span className={cx("tw-autosave", `tw-autosave--${status}`)} aria-labelledby={id}>
      {/* Shape differs by state as well as colour: a spinner, a tick, a dash and a cross. */}
      {status === "saving" && <span className="tw-spinner tw-spinner--sm" aria-hidden="true" />}
      {status === "saved" && <Icon name="check" size={12} />}
      {status === "unsaved" && <Icon name="minus" size={12} />}
      {status === "error" && <Icon name="x" size={12} />}
      <span id={id} role="status" aria-live="polite">{text}</span>
      {status === "error" && onRetry && <button type="button" className="tw-autosave__retry" onClick={onRetry}>{str.tryAgain}</button>}
    </span>
  );
}
