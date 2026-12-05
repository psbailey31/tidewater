import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Avatar, AvatarGroup, Icon, ThemeProvider, iconNames, initialsOf } from "../src/lib";

const wrap = (ui: React.ReactNode) => render(<ThemeProvider>{ui}</ThemeProvider>);

describe("Avatar", () => {
  it("makes initials from names in any script", () => {
    expect(initialsOf("Aoife Byrne")).toBe("AB");
    expect(initialsOf("Ó Súilleabháin")).toBe("ÓS");
    expect(initialsOf("cian")).toBe("C");
    expect(initialsOf("Mary Ann Kelly")).toBe("MK");
    expect(initialsOf("  ")).toBe("?");
  });
  it("adds presence to the accessible name and draws the dot", () => {
    const { container } = wrap(<Avatar name="Niamh Kelly" status="busy" statusLabel="in a meeting until 15:00" />);
    expect(screen.getByRole("img", { name: "Niamh Kelly, in a meeting until 15:00" })).toBeTruthy();
    expect(container.querySelector(".tw-avatar__status--busy")).toBeTruthy();
  });
  it("keeps the initials until the photo loads, and if it fails", () => {
    const { container } = wrap(<Avatar name="Saoirse Doyle" src="/nope.jpg" />);
    const img = container.querySelector("img")!;
    expect(container.querySelector(".tw-avatar__initials")?.textContent).toBe("SD");
    fireEvent.error(img);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector(".tw-avatar__initials")?.textContent).toBe("SD");
  });
  it("hides the initials once the photo has loaded", () => {
    const { container } = wrap(<Avatar name="Saoirse Doyle" src="/ok.jpg" />);
    fireEvent.load(container.querySelector("img")!);
    expect(container.querySelector(".tw-avatar__initials")).toBeNull();
    expect(container.querySelector("img")?.className).toBe("is-loaded");
  });
  it("supports square and sizes", () => {
    const { container } = wrap(<Avatar name="Harbour Logistics" shape="square" size="xl" />);
    expect(container.querySelector(".tw-avatar")?.className).toContain("tw-avatar--square");
    expect(container.querySelector(".tw-avatar")?.className).toContain("tw-avatar--xl");
  });
  it("AvatarGroup names the hidden people", () => {
    wrap(<AvatarGroup max={2} people={[{ name: "A One" }, { name: "B Two" }, { name: "C Three" }, { name: "D Four" }]} />);
    expect(screen.getByRole("group", { name: "4 people" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "2 more: C Three, D Four" })).toBeTruthy();
  });
});

describe("Icon", () => {
  it("renders every icon with a path", () => {
    expect(iconNames.length).toBeGreaterThan(130);
    const { container } = render(<>{iconNames.map((n) => <Icon key={n} name={n} />)}</>);
    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(iconNames.length);
    svgs.forEach((s) => expect(s.children.length).toBeGreaterThan(0));
  });
});

describe("Icon colour and motion", () => {
  it("maps theme colour names and fills", () => {
    const { container } = render(<><Icon name="star" color="warn" filled /><Icon name="heart" color="#e0567a" filled="bad" /></>);
    const [a, b] = container.querySelectorAll("svg");
    expect(a.getAttribute("style")).toContain("var(--warn)");
    expect(a.getAttribute("fill")).toBe("currentColor");
    expect(b.getAttribute("style")).toContain("rgb(224, 86, 122)");
    expect(b.getAttribute("fill")).toBe("var(--bad)");
  });
  it("picks a fitting motion, or the one asked for, and can loop", () => {
    const { container } = render(<><Icon name="bell" animate /><Icon name="file" animate /><Icon name="file" animate="spin" /><Icon name="refresh" loop /><Icon name="bell" /></>);
    const s = [...container.querySelectorAll("svg")];
    expect(s.map((x) => x.getAttribute("data-anim"))).toEqual(["ring", "pop", "spin", "spin", null]);
    expect(s[3].getAttribute("class")).toContain("tw-icon--loop");
  });
});
