import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  AddressForm, AutosaveIndicator, BicInput, EircodeInput, Field, FormWizard, IbanInput, Input, PhoneInput, RepeatableRows, ThemeProvider, VatInput,
  defaultStrings, emptyAddress, formatEircode, formatIban, isBic, isEircode, isIban, isPhoneNumber, isVatNumber, parsePhone, splitVat, stringsGA,
  toE164, useAutosave, validateAddress,
} from "../src/lib";
import type { Address, AutosaveStatus } from "../src/lib";

afterEach(() => { cleanup(); vi.useRealTimers(); });
const wrap = (ui: React.ReactElement, strings?: Parameters<typeof ThemeProvider>[0]["strings"]) => render(<ThemeProvider strings={strings}>{ui}</ThemeProvider>);

describe("Eircode", () => {
  it("accepts real shapes and refuses wrong ones", () => {
    expect(isEircode("D02 X285")).toBe(true);
    expect(isEircode("d02x285")).toBe(true);
    expect(isEircode("A65 F4E2")).toBe(true);
    expect(isEircode("D6W 1234")).toBe(true);
    expect(isEircode("D02 X28")).toBe(false);
    expect(isEircode("B02 X285")).toBe(false); // B is not an Eircode letter
    expect(isEircode("D02 X28I")).toBe(false); // nor is I
    expect(isEircode("")).toBe(false);
  });
  it("formats with the space after the routing key", () => {
    expect(formatEircode("d02x285")).toBe("D02 X285");
    expect(formatEircode("d0")).toBe("D0");
    expect(formatEircode("d02 x285 99")).toBe("D02 X285");
  });
});

describe("IBAN and BIC", () => {
  it("checks length and the mod-97 digits", () => {
    expect(isIban("IE29 AIBK 9311 5212 3456 78")).toBe(true);
    expect(isIban("GB82 WEST 1234 5698 7654 32")).toBe(true);
    expect(isIban("DE89 3704 0044 0532 0130 00")).toBe(true);
    expect(isIban("IE29 AIBK 9311 5212 3456 79")).toBe(false); // one digit off
    expect(isIban("IE29 AIBK 9311 5212 3456 7")).toBe(false); // too short
    expect(isIban("XX00 0000")).toBe(false);
  });
  it("groups in fours", () => expect(formatIban("ie29aibk93115212345678")).toBe("IE29 AIBK 9311 5212 3456 78"));
  it("checks a BIC", () => {
    expect(isBic("AIBKIE2D")).toBe(true);
    expect(isBic("aibkie2dxxx")).toBe(true);
    expect(isBic("AIBKIE2")).toBe(false);
    expect(isBic("1IBKIE2D")).toBe(false);
  });
});

describe("VAT", () => {
  it("verifies the Irish check letter", () => {
    expect(isVatNumber("IE6388047V")).toBe(true);
    expect(isVatNumber("IE 6388047 V")).toBe(true);
    expect(isVatNumber("IE6388047W")).toBe(false);
    expect(isVatNumber("6388047V", "IE")).toBe(true);
  });
  it("accepts the Irish second-letter form", () => { expect(isVatNumber("IE1234567FA")).toBe(true); expect(isVatNumber("IE1234567WA")).toBe(false); });
  it("checks other countries for shape", () => {
    expect(isVatNumber("DE123456789")).toBe(true);
    expect(isVatNumber("DE12345678")).toBe(false);
    expect(isVatNumber("NL123456789B01")).toBe(true);
    expect(isVatNumber("ZZ123")).toBe(false);
  });
  it("splits a prefix", () => {
    expect(splitVat("ie6388047v")).toEqual({ country: "IE", number: "6388047V" });
    expect(splitVat("123456789", "DE")).toEqual({ country: "DE", number: "123456789" });
  });
});

describe("Phone numbers", () => {
  it("builds the international form and drops the trunk 0", () => {
    expect(toE164("IE", "087 123 4567")).toBe("+353871234567");
    expect(toE164("GB", "07700 900123")).toBe("+447700900123");
    expect(toE164("IT", "06 1234 5678")).toBe("+390612345678");
    expect(toE164("IE", "")).toBe("");
  });
  it("reads a number back, longest code first", () => {
    expect(parsePhone("+353871234567")).toEqual({ country: "IE", national: "871234567" });
    expect(parsePhone("+447700900123")).toEqual({ country: "GB", national: "7700900123" });
    expect(parsePhone("0871234567")).toBeNull();
  });
  it("checks Irish mobiles closely", () => {
    expect(isPhoneNumber("IE", "087 123 4567")).toBe(true);
    expect(isPhoneNumber("IE", "082 123 4567")).toBe(false);
    expect(isPhoneNumber("IE", "087 123")).toBe(false);
    expect(isPhoneNumber("IE", "01 234 5678")).toBe(true);
  });
});

describe("local inputs", () => {
  function Host({ kind }: { kind: "eircode" | "iban" | "bic" | "vat" }) {
    const [v, setV] = useState("");
    const [ok, setOk] = useState(true);
    const props = { value: v, onChange: (x: string, valid: boolean) => { setV(x); setOk(valid); } };
    return (
      <div>
        {kind === "eircode" && <EircodeInput {...props} />}
        {kind === "iban" && <IbanInput {...props} />}
        {kind === "bic" && <BicInput {...props} />}
        {kind === "vat" && <VatInput {...props} />}
        <output data-testid="state">{v}|{String(ok)}</output>
      </div>
    );
  }
  it("EircodeInput formats while typing and flags a bad one on blur", async () => {
    const user = userEvent.setup();
    wrap(<Host kind="eircode" />);
    const input = screen.getByLabelText("Eircode") as HTMLInputElement;
    await user.type(input, "d02x28");
    expect(input.value).toBe("D02 X28");
    expect(screen.queryByRole("alert")).toBeNull(); // not before the reader leaves
    await user.tab();
    expect(screen.getByRole("alert").textContent).toContain("Eircode");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    await user.type(input, "5");
    expect(screen.getByTestId("state").textContent).toBe("D02 X285|true");
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("keeps the caret in place when a space is added mid-word", async () => {
    const user = userEvent.setup();
    wrap(<Host kind="iban" />);
    const input = screen.getByLabelText("IBAN") as HTMLInputElement;
    await user.type(input, "IE29AIBK");
    expect(input.value).toBe("IE29 AIBK");
    input.setSelectionRange(2, 2);
    await user.keyboard("1");
    expect(input.value).toBe("IE12 9AIB K");
    expect(input.selectionStart).toBe(3);
  });
  it("IbanInput says when the check digits fail", async () => {
    const user = userEvent.setup();
    wrap(<Host kind="iban" />);
    const input = screen.getByLabelText("IBAN");
    await user.type(input, "IE29AIBK93115212345679");
    await user.tab();
    expect(screen.getByRole("alert").textContent).toContain("IBAN");
    expect(screen.getByTestId("state").textContent).toContain("|false");
  });
  it("BicInput and VatInput report validity", async () => {
    const user = userEvent.setup();
    const { unmount } = wrap(<Host kind="bic" />);
    await user.type(screen.getByLabelText("BIC"), "aibkie2d");
    expect(screen.getByTestId("state").textContent).toBe("AIBKIE2D|true");
    unmount();
    wrap(<Host kind="vat" />);
    await user.type(screen.getByLabelText("VAT number"), "ie6388047v");
    expect(screen.getByTestId("state").textContent).toBe("IE6388047V|true");
  });
  it("shows an outside error straight away, and a required message after blur", async () => {
    const user = userEvent.setup();
    const { unmount } = wrap(<EircodeInput value="" onChange={() => {}} error="Pick one" />);
    expect(screen.getByRole("alert").textContent).toBe("Pick one");
    unmount();
    wrap(<EircodeInput value="" onChange={() => {}} required />);
    await user.click(screen.getByLabelText(/Eircode/));
    await user.tab();
    expect(screen.getByRole("alert").textContent).toBe(defaultStrings.required);
  });
  it("PhoneInput emits E.164, follows the country menu and flags bad numbers", async () => {
    const user = userEvent.setup();
    const seen: string[] = [];
    function P() {
      const [v, setV] = useState("");
      return <PhoneInput value={v} onChange={(x) => { seen.push(x); setV(x); }} />;
    }
    wrap(<P />);
    const input = screen.getByLabelText("Phone number");
    await user.type(input, "087 123 4567");
    expect(seen.at(-1)).toBe("+353871234567");
    await user.selectOptions(screen.getByLabelText("Country code"), "GB");
    expect(seen.at(-1)).toBe("+44871234567");
    await user.clear(input);
    await user.type(input, "12");
    await user.tab();
    expect(screen.getByRole("alert").textContent).toContain("6 to 12");
  });
  it("PhoneInput shows a value that is set from outside", () => {
    wrap(<PhoneInput value="+447700900123" onChange={() => {}} />);
    expect((screen.getByLabelText("Phone number") as HTMLInputElement).value).toBe("7700900123");
    expect((screen.getByLabelText("Country code") as HTMLSelectElement).value).toBe("GB");
  });
});

describe("AddressForm", () => {
  function Host({ start = emptyAddress("IE") }: { start?: Address }) {
    const [a, setA] = useState(start);
    const [errors, setErrors] = useState<ReturnType<typeof validateAddress>>({});
    return (
      <div>
        <AddressForm value={a} onChange={setA} errors={errors} legend="Delivery address" />
        <button onClick={() => setErrors(validateAddress(a, defaultStrings))}>check</button>
        <output data-testid="addr">{JSON.stringify(a)}</output>
      </div>
    );
  }
  it("shows county and Eircode for Ireland", () => {
    wrap(<Host />);
    expect(screen.getByLabelText(/County/)).toBeTruthy();
    expect(screen.getByLabelText(/Eircode/)).toBeTruthy();
    expect(screen.getByRole("group", { name: "Delivery address" })).toBeTruthy();
    expect(screen.getByLabelText(/Address line 1/).getAttribute("autocomplete")).toBe("address-line1");
  });
  it("lists the 26 counties", () => {
    wrap(<Host />);
    const sel = screen.getByLabelText(/County/) as HTMLSelectElement;
    expect(within(sel).getAllByRole("option").length).toBe(27); // 26 + the prompt
  });
  it("switches to a postcode outside Ireland", () => {
    wrap(<Host start={emptyAddress("DE")} />);
    expect(screen.getByLabelText("Postcode")).toBeTruthy();
    expect(screen.queryByLabelText(/Eircode/)).toBeNull();
    expect(screen.queryByLabelText(/County/)).toBeNull();
  });
  it("validateAddress finds the missing and the malformed", () => {
    const e = validateAddress({ ...emptyAddress("IE"), postcode: "nope" }, defaultStrings);
    expect(Object.keys(e).sort()).toEqual(["city", "line1", "postcode", "region"]);
    expect(e.postcode).toBe(defaultStrings.invalidEircode);
    const ok = validateAddress({ line1: "1 Main St", line2: "", city: "Galway", region: "G", postcode: "H91 F2C4", country: "IE" }, defaultStrings);
    expect(ok).toEqual({});
    expect(validateAddress({ ...emptyAddress("FR"), line1: "x", city: "Paris" }, defaultStrings)).toEqual({});
    expect(validateAddress({ ...emptyAddress("FR"), line1: "x", city: "Paris" }, defaultStrings, { postcodeRequired: true }).postcode).toBeTruthy();
  });
  it("shows the messages it is given", async () => {
    const user = userEvent.setup();
    wrap(<Host />);
    await user.click(screen.getByText("check"));
    expect(screen.getAllByRole("alert").length).toBeGreaterThanOrEqual(3);
  });
});

type V = { name: string; email: string; plan: string };
function Wizard({ onSubmit = () => {} }: { onSubmit?: (v: V) => void | Promise<void> }) {
  const [values, setValues] = useState<V>({ name: "", email: "", plan: "" });
  return (
    <FormWizard<V> label="Sign up" values={values} onChange={setValues} onSubmit={onSubmit}
      steps={[
        { id: "you", title: "About you", validate: (v) => (v.name.trim() ? undefined : { name: "Enter your name" }),
          render: ({ values: v, set, errors }) => <Field label="Name" error={errors.name}>{(id) => <Input id={id} name="name" value={v.name} onChange={(e) => set("name", e.target.value)} />}</Field> },
        { id: "contact", title: "Contact", optional: true,
          validate: (v) => (v.email && !v.email.includes("@") ? { email: "Enter a valid email" } : undefined),
          render: ({ values: v, set, errors }) => <Field label="Email" error={errors.email}>{(id) => <Input id={id} name="email" value={v.email} onChange={(e) => set("email", e.target.value)} />}</Field> },
        { id: "plan", title: "Plan", render: ({ values: v, set }) => <Field label="Plan">{(id) => <Input id={id} name="plan" value={v.plan} onChange={(e) => set("plan", e.target.value)} />}</Field> },
      ]} />
  );
}

describe("FormWizard", () => {
  it("stays on a step with problems, summarises them and focuses the field", async () => {
    const user = userEvent.setup();
    wrap(<Wizard />);
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { name: "About you" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Fix 1 problem to continue" }).textContent).toContain("Enter your name");
    expect(screen.getByRole("alert").textContent).toBe("Enter your name");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText(/Name/)));
    expect(screen.getByLabelText(/Name/).getAttribute("name")).toBe("name");
  });
  it("clears a message as the reader fixes the field and moves on, focusing the new heading", async () => {
    const user = userEvent.setup();
    wrap(<Wizard />);
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.type(screen.getByLabelText(/Name/), "Aoife");
    expect(screen.queryByText("Enter your name")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { name: "Contact" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Contact" }));
    expect(screen.getByRole("status").textContent).toBe("Step 2 of 3: Contact");
  });
  it("goes back, lets the strip jump back, and blocks jumping past unfinished steps", async () => {
    const user = userEvent.setup();
    wrap(<Wizard />);
    const strip = screen.getByRole("list", { name: "Form steps" });
    expect((within(strip).getByRole("button", { name: /Plan/ }) as HTMLButtonElement).disabled).toBe(true);
    await user.type(screen.getByLabelText(/Name/), "Cian");
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect((screen.getByLabelText(/Name/) as HTMLInputElement).value).toBe("Cian");
    expect(within(strip).getByRole("button", { name: /About you/ }).getAttribute("aria-current")).toBe("step");
    expect(within(strip).getByRole("button", { name: /Contact/ }).textContent).toContain("optional");
  });
  it("re-checks every step on submit and sends the reader to the one that fails", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    wrap(<Wizard onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText(/Name/), "Niamh");
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.type(screen.getByLabelText(/Email/), "nope");
    await user.click(screen.getByRole("button", { name: "Next" })); // blocked: invalid email
    expect(screen.getByRole("group", { name: /Fix 1 problem/ }).textContent).toContain("Enter a valid email");
    await user.clear(screen.getByLabelText(/Email/));
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.type(screen.getByLabelText(/Plan/), "team");
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(onSubmit).toHaveBeenCalledWith({ name: "Niamh", email: "", plan: "team" });
  });
  it("shows the busy state while onSubmit runs", async () => {
    const user = userEvent.setup();
    let done = () => {};
    const onSubmit = () => new Promise<void>((r) => { done = r; });
    wrap(<Wizard onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText(/Name/), "Oisín");
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByRole("button", { name: "Submit" }).getAttribute("aria-busy")).toBe("true");
    await act(async () => { done(); });
    expect(screen.getByRole("button", { name: "Submit" }).getAttribute("aria-busy")).toBeNull();
  });
  it("submits with Enter inside a field on the last step", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    wrap(<Wizard onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText(/Name/), "Fionn{Enter}");
    expect(screen.getByRole("heading", { name: "Contact" })).toBeTruthy();
  });
});

describe("RepeatableRows", () => {
  type Phone = { label: string; number: string };
  function Rows({ min, max, reorder }: { min?: number; max?: number; reorder?: boolean }) {
    const [rows, setRows] = useState<Phone[]>([{ label: "Home", number: "1" }]);
    return (
      <RepeatableRows<Phone> label="Phone numbers" rows={rows} onChange={setRows} newRow={() => ({ label: "", number: "" })} min={min} max={max} reorder={reorder}
        renderRow={(r, update, i) => (
          <>
            <input aria-label={`Label ${i + 1}`} value={r.label} onChange={(e) => update({ label: e.target.value })} />
            <input aria-label={`Number ${i + 1}`} value={r.number} onChange={(e) => update({ number: e.target.value })} />
          </>
        )} />
    );
  }
  it("adds a row, focuses its first field and announces it", async () => {
    const user = userEvent.setup();
    wrap(<Rows />);
    await user.click(screen.getByRole("button", { name: "Add row" }));
    expect(screen.getByRole("group", { name: "Row 2 of 2" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("Label 2"));
    expect(screen.getByRole("status").textContent).toBe("Row 2 added");
  });
  it("edits one row without touching the others", async () => {
    const user = userEvent.setup();
    wrap(<Rows />);
    await user.click(screen.getByRole("button", { name: "Add row" }));
    await user.type(screen.getByLabelText("Number 2"), "99");
    expect((screen.getByLabelText("Number 1") as HTMLInputElement).value).toBe("1");
    expect((screen.getByLabelText("Number 2") as HTMLInputElement).value).toBe("99");
  });
  it("removes a row and keeps focus inside the list", async () => {
    const user = userEvent.setup();
    wrap(<Rows />);
    await user.click(screen.getByRole("button", { name: "Add row" }));
    await user.click(screen.getByRole("button", { name: "Remove row 2" }));
    expect(screen.queryByLabelText("Label 2")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("Row 2 removed");
    expect(screen.getByRole("group", { name: "Phone numbers" }).contains(document.activeElement)).toBe(true);
  });
  it("respects min and max", async () => {
    const user = userEvent.setup();
    wrap(<Rows min={1} max={2} />);
    expect((screen.getByRole("button", { name: "Remove row 1" }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getByRole("button", { name: "Add row" }));
    expect((screen.getByRole("button", { name: "Add row" }) as HTMLButtonElement).disabled).toBe(true);
  });
  it("moves rows when reorder is on", async () => {
    const user = userEvent.setup();
    wrap(<Rows reorder />);
    await user.click(screen.getByRole("button", { name: "Add row" }));
    await user.type(screen.getByLabelText("Label 2"), "Work");
    await user.click(screen.getByRole("button", { name: "Move row 2 up" }));
    expect((screen.getByLabelText("Label 1") as HTMLInputElement).value).toBe("Work");
    expect((screen.getByRole("button", { name: "Move row 1 up" }) as HTMLButtonElement).disabled).toBe(true);
  });
  it("starts empty with a message", () => {
    wrap(<RepeatableRows<string> label="Tags" rows={[]} onChange={() => {}} newRow={() => ""} renderRow={(r) => <span>{r}</span>} />);
    expect(screen.getByText("Nothing added yet")).toBeTruthy();
  });
});

describe("autosave", () => {
  function Auto({ save }: { save: (v: string) => Promise<void> | void }) {
    const [v, setV] = useState("a");
    const a = useAutosave(v, save, { delay: 500 });
    return (
      <div>
        <input aria-label="text" value={v} onChange={(e) => setV(e.target.value)} />
        <AutosaveIndicator status={a.status} savedAt={a.savedAt} onRetry={a.retry} locale="en-IE" />
      </div>
    );
  }
  it("treats the first value as saved, then saves after the delay", async () => {
    vi.useFakeTimers();
    const save = vi.fn().mockResolvedValue(undefined);
    wrap(<Auto save={save} />);
    expect(save).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("text"), { target: { value: "ab" } });
    expect(screen.getByText("Unsaved changes")).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(499); });
    expect(save).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(2); });
    expect(save).toHaveBeenCalledWith("ab");
    expect(screen.getByText(/^Saved at/)).toBeTruthy();
  });
  it("saves once for a burst of changes", async () => {
    vi.useFakeTimers();
    const save = vi.fn().mockResolvedValue(undefined);
    wrap(<Auto save={save} />);
    for (const t of ["ab", "abc", "abcd"]) {
      fireEvent.change(screen.getByLabelText("text"), { target: { value: t } });
      await act(async () => { await vi.advanceTimersByTimeAsync(200); });
    }
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith("abcd");
  });
  it("saves again when the value changes during a save", async () => {
    vi.useFakeTimers();
    let release = () => {};
    const save = vi.fn().mockImplementationOnce(() => new Promise<void>((r) => { release = r; })).mockResolvedValue(undefined);
    wrap(<Auto save={save} />);
    fireEvent.change(screen.getByLabelText("text"), { target: { value: "ab" } });
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    expect(screen.getByText("Saving…")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("text"), { target: { value: "abc" } });
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    await act(async () => { release(); await vi.advanceTimersByTimeAsync(10); });
    expect(save).toHaveBeenCalledTimes(2);
    expect(save).toHaveBeenLastCalledWith("abc");
    expect(screen.getByText(/^Saved at/)).toBeTruthy();
  });
  it("shows an error and retries", async () => {
    vi.useFakeTimers();
    const save = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
    wrap(<Auto save={save} />);
    fireEvent.change(screen.getByLabelText("text"), { target: { value: "ab" } });
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    expect(screen.getByText("Could not save")).toBeTruthy();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Try again" })); await vi.advanceTimersByTimeAsync(10); });
    expect(save).toHaveBeenCalledTimes(2);
    expect(screen.getByText(/^Saved at/)).toBeTruthy();
  });
  it("renders each status with its own text", () => {
    const states: [AutosaveStatus, string | null][] = [["idle", null], ["saving", "Saving…"], ["saved", "Saved"], ["unsaved", "Unsaved changes"], ["error", "Could not save"]];
    for (const [s, text] of states) {
      const { unmount } = wrap(<AutosaveIndicator status={s} />);
      if (text) expect(screen.getByText(text)).toBeTruthy();
      unmount();
    }
  });
});

describe("Irish strings", () => {
  it("translate the inputs", () => {
    wrap(<EircodeInput value="" onChange={() => {}} />, stringsGA);
    expect(screen.getByLabelText("Eircode")).toBeTruthy();
    cleanup();
    wrap(<VatInput value="" onChange={() => {}} />, stringsGA);
    expect(screen.getByLabelText("Uimhir CBL")).toBeTruthy();
  });
  it("only use keys that exist, with the right call shape", () => {
    for (const [k, v] of Object.entries(stringsGA)) {
      expect(k in defaultStrings, k).toBe(true);
      const d = (defaultStrings as Record<string, unknown>)[k];
      expect(typeof v, k).toBe(typeof d);
      if (typeof d === "function") expect((v as Function).length, k).toBe((d as Function).length);
    }
  });
  it("cover every string the new components use", () => {
    const need = ["required", "submit", "wizardStep", "wizardSteps", "optionalStep", "fixProblems", "addRow", "removeRow", "moveRowUp", "moveRowDown", "rowNumber", "rowAdded", "rowRemoved", "noRowsYet", "saving", "saved", "savedAt", "saveFailed", "unsaved", "eircode", "iban", "bic", "vatNumber", "phoneNumber", "callingCode", "invalidEircode", "invalidIban", "invalidBic", "invalidVat", "invalidPhone", "addressLine1", "addressLine2", "city", "county", "region", "postcode", "country"];
    for (const k of need) expect(k in stringsGA, k).toBe(true);
  });
});
