import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Button, COUNTRY_CODES, Menu, ThemeProvider, WorldMap, countryName, countryOptions, flagEmoji, monthNames, regionOptions,
  timeZoneOffset, timeZoneOptions, weekdayNames,
} from "../src/lib";

describe("data sets", () => {
  it("lists every country with a localised name and flag", () => {
    expect(COUNTRY_CODES.length).toBeGreaterThan(240);
    expect(flagEmoji("IE")).toBe("🇮🇪");
    expect(countryName("IE", "en")).toBe("Ireland");
    expect(countryName("DE", "de")).toBe("Deutschland");
    const opts = countryOptions({ locale: "en", flags: false });
    expect(opts.find((o) => o.value === "IE")?.label).toBe("Ireland");
    expect(opts[0].label.localeCompare(opts[1].label)).toBeLessThanOrEqual(0);
  });
  it("has the 26 Irish counties and returns [] for unknown countries", () => {
    expect(regionOptions("IE")).toHaveLength(26);
    expect(regionOptions("ie").find((r) => r.value === "D")?.label).toBe("Dublin");
    expect(regionOptions("ZZ")).toEqual([]);
  });
  it("gives time zones with offsets, sortable west to east", () => {
    const opts = timeZoneOptions({ sort: "offset" });
    expect(opts.length).toBeGreaterThan(20);
    expect(opts.find((o) => o.value === "Asia/Kolkata")?.description).toMatch(/^UTC\+05:30/);
    expect(timeZoneOffset("UTC")).toBe(0);
    expect(timeZoneOffset("Asia/Tokyo")).toBe(540);
  });
  it("names months and weekdays in any language", () => {
    expect(monthNames("en")[0]).toBe("January");
    expect(weekdayNames("en")[0]).toBe("Monday");
    expect(weekdayNames("en", "long", 0)[0]).toBe("Sunday");
  });
});

describe("WorldMap", () => {
  it("reads countries out with the keyboard, largest first, and picks with Enter", async () => {
    const onSelect = vi.fn();
    render(<ThemeProvider><WorldMap values={{ IE: 10, US: 50 }} onSelect={onSelect} locale="en" format={(v) => `${v} runs`} /></ThemeProvider>);
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("United States · 50 runs")).toBeTruthy();
    await user.keyboard("{ArrowRight}{Enter}");
    expect(onSelect).toHaveBeenCalledWith("IE");
    expect(screen.getByRole("table", { hidden: true }).textContent).toContain("Ireland");
  });
});

describe("Floating panels", () => {
  it("render outside the clipping container", async () => {
    render(
      <ThemeProvider>
        <div data-testid="clip" style={{ overflow: "hidden", height: 20 }}>
          <Menu trigger={(p) => <Button {...p}>Actions</Button>} items={[{ label: "Run now", onSelect: () => {} }]} />
        </div>
      </ThemeProvider>,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Actions" }));
    const menu = screen.getByRole("menu");
    expect(screen.getByTestId("clip").contains(menu)).toBe(false);
    expect(menu.style.position).toBe("fixed");
  });
});

describe("docs", () => {
  it("every usage page has an example function and code region", () => {
    const meta = { ...JSON.parse(readFileSync("src/docs/meta-a.json", "utf8")), ...JSON.parse(readFileSync("src/docs/meta-b.json", "utf8")), ...JSON.parse(readFileSync("src/docs/meta-c.json", "utf8")) };
    const missing = Object.entries(meta as Record<string, { file: string }>).filter(([name, m]) => {
      const src = readFileSync(`src/docs/examples/${m.file}.tsx`, "utf8");
      return !src.includes(`export function ${name}Example`) || !src.includes(`// #region ${name}\n`);
    }).map(([n]) => n);
    expect(missing).toEqual([]);
  });
});

import world from "../src/maps/world";
import ie from "../src/maps/IE";
import { CountryMap, projectPoint } from "../src/lib";

describe("WorldMap colouring and filled style", () => {
  it("colours by exact colour, then group, and draws outlines when filled", () => {
    const { container } = render(
      <ThemeProvider>
        <WorldMap variant="filled" shapes={world} colors={{ FR: "rgb(1, 2, 3)" }} locale="en"
          groups={[{ label: "Customers", countries: ["IE", "FR"], color: "rgb(9, 9, 9)" }, { label: "Trials", countries: ["ES"] }]} />
      </ThemeProvider>,
    );
    const paths = container.querySelectorAll("path.tw-map__shape");
    expect(paths.length).toBeGreaterThan(150);
    const fills = [...paths].map((p) => (p as SVGPathElement).style.fill).filter(Boolean);
    expect(fills).toContain("rgb(1, 2, 3)"); // FR: colors wins over its group
    expect(fills).toContain("rgb(9, 9, 9)"); // IE: group colour
    const legend = container.querySelector(".tw-map__legends")?.textContent ?? "";
    expect(legend).toContain("Customers");
    expect(legend).toContain("Trials");
  });
});

describe("CountryMap", () => {
  it("places Dublin inside Ireland's outline box", () => {
    const p = projectPoint(ie, 53.35, -6.26);
    expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(ie.width);
    expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(ie.height);
    expect(p.x / ie.width).toBeGreaterThan(0.6); // Dublin is on the east coast
  });
  it("names the map after the country and lists markers", () => {
    render(<ThemeProvider><CountryMap shape={ie} locale="en" markers={[{ lat: 53.35, lon: -6.26, label: "Dublin" }]} /></ThemeProvider>);
    expect(screen.getByRole("img", { name: "Ireland" })).toBeTruthy();
    expect(screen.getByText("Dublin")).toBeTruthy();
  });
});
