/* Save an on-screen SVG (any of the kit's charts or maps) as a PNG, with no dependencies.
   The kit colours SVGs with CSS variables, which a standalone image can't see, so the
   resolved styles are copied onto a clone first. */

const PROPS = [
  "fill", "fill-opacity", "stroke", "stroke-width", "stroke-opacity", "stroke-dasharray", "stroke-linecap", "stroke-linejoin",
  "opacity", "font-family", "font-size", "font-weight", "letter-spacing", "text-anchor", "dominant-baseline", "paint-order",
  "stop-color", "stop-opacity", "visibility", "display", "vector-effect",
];

function inlineStyles(src: Element, dst: Element) {
  const cs = getComputedStyle(src);
  const style = PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";");
  dst.setAttribute("style", style);
  for (let i = 0; i < src.children.length; i++) if (dst.children[i]) inlineStyles(src.children[i], dst.children[i]);
}

/** A PNG of the SVG as it looks on screen. `scale` 2 suits high-density screens and slides. */
export async function svgToPng(svg: SVGSVGElement, { scale = 2, background }: { scale?: number; background?: string } = {}): Promise<Blob> {
  const box = svg.getBoundingClientRect();
  const w = Math.max(1, Math.round(box.width)), h = Math.max(1, Math.round(box.height));
  const clone = svg.cloneNode(true) as SVGSVGElement;
  inlineStyles(svg, clone);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(w));
  clone.setAttribute("height", String(h));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    await new Promise<void>((ok, fail) => { img.onload = () => ok(); img.onerror = () => fail(new Error("Could not draw the chart")); img.src = url; });
    const canvas = document.createElement("canvas");
    canvas.width = w * scale; canvas.height = h * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available");
    const bg = background ?? getComputedStyle(svg.closest(".tw-root") ?? document.body).getPropertyValue("--surface").trim();
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, w, h);
    return await new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("Could not encode the PNG"))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Saves a Blob as a file. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Finds the largest SVG inside an element (a card, a widget) and saves it as a PNG. Returns false when there is none. */
export async function downloadElementPng(el: Element, filename: string, opts?: { scale?: number; background?: string }) {
  const svgs = [...el.querySelectorAll("svg")].filter((s) => !s.closest("button"));
  const svg = svgs.sort((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height)[0];
  if (!svg) return false;
  downloadBlob(await svgToPng(svg as SVGSVGElement, opts), filename.endsWith(".png") ? filename : `${filename}.png`);
  return true;
}
