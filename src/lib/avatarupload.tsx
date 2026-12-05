import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { Avatar, Modal } from "./core";
import type { AvatarProps } from "./core";

/* ---------- Crop maths (no DOM, so it can be tested) ---------- */
export type CropView = { /** Size of the square crop window in px. */ size: number };
export type CropPos = { x: number; y: number };

/** How many px one image pixel covers on screen at `zoom` (1 = the image just fills the window). */
export const cropScale = (natW: number, natH: number, view: number, zoom: number) => (view / Math.min(natW, natH)) * zoom;

/** Keeps the image covering the whole window. `pos` is where the image's top-left corner sits in the window (0 or negative). */
export function clampCrop(natW: number, natH: number, view: number, zoom: number, pos: CropPos): CropPos {
  const s = cropScale(natW, natH, view, zoom);
  return { x: Math.min(0, Math.max(view - natW * s, pos.x)), y: Math.min(0, Math.max(view - natH * s, pos.y)) };
}

/** The window centred on the image. */
export const centreCrop = (natW: number, natH: number, view: number, zoom: number): CropPos => {
  const s = cropScale(natW, natH, view, zoom);
  return clampCrop(natW, natH, view, zoom, { x: (view - natW * s) / 2, y: (view - natH * s) / 2 });
};

/** Zooming about the window centre: the pixel under the centre stays there. */
export function zoomCrop(natW: number, natH: number, view: number, from: number, to: number, pos: CropPos): CropPos {
  const a = cropScale(natW, natH, view, from), b = cropScale(natW, natH, view, to);
  const cx = (view / 2 - pos.x) / a, cy = (view / 2 - pos.y) / a;
  return clampCrop(natW, natH, view, to, { x: view / 2 - cx * b, y: view / 2 - cy * b });
}

/** The part of the original image inside the window, in image pixels. */
export function cropSource(natW: number, natH: number, view: number, zoom: number, pos: CropPos) {
  const s = cropScale(natW, natH, view, zoom);
  return { sx: -pos.x / s, sy: -pos.y / s, size: view / s };
}

const FORMATS = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

/**
 * An avatar with a "Change photo" button. People choose an image, move and zoom it inside a square window, and get back a
 * cropped, resized copy as a Blob, ready to upload. Nothing leaves the browser until you send it.
 */
export function AvatarUpload({ name, value, onChange, onRemove, size = "xl", shape = "circle", outputSize = 256, format = "jpeg", quality = 0.9, maxBytes = 8 * 1024 * 1024, label = "Change photo", cropTitle = "Crop your photo" }: {
  name: string;
  /** URL of the current photo. */
  value?: string;
  /** Called with the cropped image. `url` is an object URL you can show straight away; revoke it when done. */
  onChange: (result: { blob: Blob; url: string; width: number; height: number }) => void;
  /** Adds a Remove button while there is a photo. */
  onRemove?: () => void;
  size?: AvatarProps["size"];
  shape?: "circle" | "square";
  /** Width and height of the saved image in px. Default 256. */
  outputSize?: number;
  format?: "jpeg" | "png" | "webp";
  /** 0 to 1, for jpeg and webp. */
  quality?: number;
  /** Largest file accepted. Default 8 MB. */
  maxBytes?: number;
  label?: string;
  cropTitle?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ url: string; w: number; h: number } | null>(null);
  const [error, setError] = useState("");
  const errId = useId();

  const choose = (f: File | undefined) => {
    setError("");
    if (!f) return;
    if (!f.type.startsWith("image/")) { setError("Choose an image file, such as a JPEG or PNG."); return; }
    if (f.size > maxBytes) { setError(`That image is too large. Choose one under ${Math.round(maxBytes / 1048576)} MB.`); return; }
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      if (Math.min(img.naturalWidth, img.naturalHeight) < 32) { URL.revokeObjectURL(url); setError("That image is too small. Choose one at least 32 px wide."); return; }
      setFile({ url, w: img.naturalWidth, h: img.naturalHeight });
    };
    img.onerror = () => { URL.revokeObjectURL(url); setError("That file could not be read as an image."); };
    img.src = url;
  };
  const close = () => { if (file) URL.revokeObjectURL(file.url); setFile(null); if (input.current) input.current.value = ""; };

  return (
    <div className="tw-avup">
      <Avatar name={name} src={value} size={size} shape={shape === "square" ? "square" : "circle"} />
      <div className="tw-avup__actions">
        <button type="button" className="tw-btn tw-btn--sm" onClick={() => input.current?.click()} aria-describedby={error ? errId : undefined}>{label}</button>
        {onRemove && value && <button type="button" className="tw-btn tw-btn--ghost tw-btn--sm" onClick={onRemove}>Remove</button>}
        <input ref={input} type="file" accept="image/*" className="tw-sr" tabIndex={-1} aria-hidden="true" onChange={(e) => choose(e.target.files?.[0])} />
        {error && <span id={errId} className="tw-hint tw-hint--error" role="alert">{error}</span>}
      </div>
      {file && <CropDialog file={file} shape={shape} title={cropTitle} onClose={close}
        onSave={(r) => { onChange(r); close(); }} outputSize={outputSize} format={format} quality={quality} />}
    </div>
  );
}

function CropDialog({ file, shape, title, onClose, onSave, outputSize, format, quality }: {
  file: { url: string; w: number; h: number }; shape: "circle" | "square"; title: string; onClose: () => void;
  onSave: (r: { blob: Blob; url: string; width: number; height: number }) => void; outputSize: number; format: keyof typeof FORMATS; quality: number;
}) {
  const VIEW = 280;
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState<CropPos>(() => centreCrop(file.w, file.h, VIEW, 1));
  const [saving, setSaving] = useState(false);
  const [fail, setFail] = useState("");
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const s = cropScale(file.w, file.h, VIEW, zoom);

  const setZ = useCallback((z: number) => {
    const nz = Math.max(1, Math.min(4, z));
    setPos((p) => zoomCrop(file.w, file.h, VIEW, zoom, nz, p));
    setZoom(nz);
  }, [file.w, file.h, zoom]);
  const nudge = (dx: number, dy: number) => setPos((p) => clampCrop(file.w, file.h, VIEW, zoom, { x: p.x + dx, y: p.y + dy }));
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 30 : 10;
    const m: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (m[e.key]) { e.preventDefault(); nudge(...m[e.key]); }
    else if (e.key === "+" || e.key === "=") { e.preventDefault(); setZ(zoom + 0.2); }
    else if (e.key === "-") { e.preventDefault(); setZ(zoom - 0.2); }
  };
  const down = (e: PointerEvent) => { e.currentTarget.setPointerCapture?.(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y }; };
  const move = (e: PointerEvent) => { const d = drag.current; if (d) setPos(clampCrop(file.w, file.h, VIEW, zoom, { x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py })); };
  useEffect(() => () => { drag.current = null; }, []);

  const save = () => {
    const img = imgRef.current;
    if (!img) return;
    setSaving(true); setFail("");
    const { sx, sy, size } = cropSource(file.w, file.h, VIEW, zoom, pos);
    const c = document.createElement("canvas");
    c.width = c.height = outputSize;
    const ctx = c.getContext("2d");
    if (!ctx) { setFail("This browser cannot crop images."); setSaving(false); return; }
    if (format === "jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, outputSize, outputSize); }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, size, size, 0, 0, outputSize, outputSize);
    c.toBlob((blob) => {
      setSaving(false);
      if (!blob) { setFail("The image could not be saved."); return; }
      onSave({ blob, url: URL.createObjectURL(blob), width: outputSize, height: outputSize });
    }, FORMATS[format], quality);
  };

  return (
    <Modal open title={title} onClose={onClose} size="sm"
      actions={<><button type="button" className="tw-btn tw-btn--ghost" onClick={onClose}>Cancel</button><button type="button" className="tw-btn tw-btn--primary" disabled={saving} onClick={save}>{saving ? "Saving…" : "Save photo"}</button></>}>
      <div className="tw-crop">
        <div className={`tw-crop__win${shape === "circle" ? " is-round" : ""}`} style={{ width: VIEW, height: VIEW }} tabIndex={0} role="group"
          aria-label="Photo position. Arrow keys move the photo, plus and minus zoom." onKeyDown={onKey} onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current = null; }}>
          <img ref={imgRef} src={file.url} alt="" draggable={false} style={{ width: file.w * s, height: file.h * s, transform: `translate(${pos.x}px, ${pos.y}px)` }} />
        </div>
        <label className="tw-crop__zoom">
          <span className="tw-sub">Zoom</span>
          <input type="range" min={1} max={4} step={0.05} value={zoom} aria-label="Zoom" onChange={(e) => setZ(Number(e.target.value))} />
        </label>
        {fail && <span className="tw-hint tw-hint--error" role="alert">{fail}</span>}
      </div>
    </Modal>
  );
}
