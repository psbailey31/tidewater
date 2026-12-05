import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { Icon } from "./icons";
import { Menu } from "./overlays";
import { formatDuration } from "./format";

export type MediaTrack = { src: string; label: string; srclang: string; kind?: "subtitles" | "captions"; default?: boolean };
export type MediaChapter = { time: number; title: string };

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

/**
 * Video or audio with the kit's own controls. Keyboard, when the player has focus:
 * Space or K play/pause · J and L back/forward 10 s · ← → 5 s · ↑ ↓ volume · M mute · F fullscreen · C captions · 0–9 jump to 0–90%.
 */
export function MediaPlayer({ src, kind = "video", poster, title, tracks = [], chapters = [], autoPlay, loop, muted: startMuted, onEnded, onTimeUpdate, aspect = "16 / 9" }: {
  src: string;
  kind?: "video" | "audio";
  poster?: string;
  /** Accessible name, and the title shown on the audio player. */
  title: string;
  /** WebVTT caption files. */
  tracks?: MediaTrack[];
  /** Marks on the timeline. */
  chapters?: MediaChapter[];
  autoPlay?: boolean; loop?: boolean; muted?: boolean;
  onEnded?: () => void;
  onTimeUpdate?: (seconds: number) => void;
  /** CSS aspect-ratio for video. */
  aspect?: string;
}) {
  const id = useId();
  const media = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(!!startMuted);
  const [rate, setRate] = useState(1);
  const [captions, setCaptions] = useState(tracks.some((t) => t.default));
  const [full, setFull] = useState(false);
  const [hoverAt, setHoverAt] = useState<number | null>(null);
  const [idle, setIdle] = useState(false);
  const [announce, setAnnounce] = useState("");
  const idleTimer = useRef<number>();

  const m = () => media.current;
  const toggle = useCallback(() => { const el = m(); if (!el) return; if (el.paused) void el.play()?.catch(() => {}); else el.pause(); }, []);
  const seek = (t: number) => { const el = m(); if (el && Number.isFinite(t)) { el.currentTime = Math.max(0, Math.min(duration || el.duration || 0, t)); setTime(el.currentTime); } };
  const setVol = (v: number) => { const el = m(); const nv = Math.max(0, Math.min(1, v)); if (el) { el.volume = nv; el.muted = nv === 0; } setVolume(nv); setMuted(nv === 0); };
  const toggleMute = () => { const el = m(); if (!el) return; el.muted = !el.muted; setMuted(el.muted); };
  const toggleFull = async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await box.current?.requestFullscreen(); } catch { /* blocked */ }
  };
  const pip = async () => {
    const el = media.current as (HTMLVideoElement & { requestPictureInPicture?: () => Promise<unknown> }) | null;
    try { if (document.pictureInPictureElement) await document.exitPictureInPicture(); else await el?.requestPictureInPicture?.(); } catch { /* not supported */ }
  };

  useEffect(() => {
    const el = m(); if (!el) return;
    el.muted = muted;
    const tt = el.textTracks;
    for (let i = 0; i < tt.length; i++) tt[i].mode = captions && i === 0 ? "showing" : "hidden";
  }, [captions, muted]);
  useEffect(() => {
    const h = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);
  const wake = () => { setIdle(false); window.clearTimeout(idleTimer.current); if (playing) idleTimer.current = window.setTimeout(() => setIdle(true), 2500); };
  useEffect(() => () => window.clearTimeout(idleTimer.current), []);

  const fromPointer = (e: PointerEvent) => {
    const r = bar.current!.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * duration;
  };
  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('[role="menu"], input')) return;
    const k = e.key.toLowerCase();
    const map: Record<string, () => void> = {
      " ": toggle, k: toggle, j: () => seek(time - 10), l: () => seek(time + 10),
      arrowleft: () => seek(time - 5), arrowright: () => seek(time + 5),
      arrowup: () => setVol(volume + 0.1), arrowdown: () => setVol(volume - 0.1),
      m: toggleMute, f: () => void toggleFull(), c: () => tracks.length && setCaptions((c) => !c),
    };
    if (/^[0-9]$/.test(k)) { e.preventDefault(); seek((Number(k) / 10) * duration); return; }
    if (map[k] && !(k === " " && (e.target as HTMLElement).tagName === "BUTTON")) { e.preventDefault(); map[k](); wake(); }
  };

  const chapterAt = (t: number) => [...chapters].reverse().find((c) => c.time <= t)?.title;
  const pct = duration ? (time / duration) * 100 : 0;
  const isVideo = kind === "video";

  return (
    <div ref={box} className={`tw-player tw-player--${kind}${playing ? " is-playing" : ""}${idle && isVideo ? " is-idle" : ""}${full ? " is-full" : ""}`}
      tabIndex={0} role="region" aria-label={title} onKeyDown={onKey} onPointerMove={wake} style={isVideo ? { aspectRatio: full ? undefined : aspect } : undefined}>
      {isVideo ? (
        <video ref={media} className="tw-player__media" src={src} poster={poster} autoPlay={autoPlay} loop={loop} playsInline preload="metadata"
          onClick={toggle} onDoubleClick={() => void toggleFull()} crossOrigin={tracks.length ? "anonymous" : undefined}
          onPlay={() => { setPlaying(true); wake(); }} onPause={() => { setPlaying(false); setIdle(false); }} onEnded={onEnded}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)} onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => { setTime(e.currentTarget.currentTime); onTimeUpdate?.(e.currentTarget.currentTime); }}
          onProgress={(e) => { const b = e.currentTarget.buffered; if (b.length) setBuffered(b.end(b.length - 1)); }}
          onRateChange={(e) => setRate(e.currentTarget.playbackRate)}>
          {tracks.map((t) => <track key={t.src} src={t.src} label={t.label} srcLang={t.srclang} kind={t.kind ?? "subtitles"} default={t.default} />)}
        </video>
      ) : (
        <audio ref={media} src={src} autoPlay={autoPlay} loop={loop} preload="metadata"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={onEnded}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)} onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => { setTime(e.currentTarget.currentTime); onTimeUpdate?.(e.currentTarget.currentTime); }}
          onProgress={(e) => { const b = e.currentTarget.buffered; if (b.length) setBuffered(b.end(b.length - 1)); }}
          onRateChange={(e) => setRate(e.currentTarget.playbackRate)} />
      )}
      {isVideo && !playing && (
        <button type="button" className="tw-player__big" aria-label="Play" onClick={toggle}><Icon name="play" size={28} /></button>
      )}
      <div className="tw-player__controls">
        {!isVideo && <div className="tw-player__title">{title}{chapterAt(time) && <span className="tw-sub"> · {chapterAt(time)}</span>}</div>}
        <div ref={bar} className="tw-player__bar" role="slider" tabIndex={-1} aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={Math.round(time)}
          aria-valuetext={`${formatDuration(time * 1000, { style: "clock" })} of ${formatDuration(duration * 1000, { style: "clock" })}`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seek(fromPointer(e)); }}
          onPointerMove={(e) => { setHoverAt(fromPointer(e)); if (e.buttons === 1) seek(fromPointer(e)); }} onPointerLeave={() => setHoverAt(null)}>
          <span className="tw-player__buffer" style={{ width: `${duration ? (buffered / duration) * 100 : 0}%` }} />
          <span className="tw-player__fill" style={{ width: `${pct}%` }} />
          {chapters.map((c) => <i key={c.time} className="tw-player__chapter" style={{ left: `${duration ? (c.time / duration) * 100 : 0}%` }} />)}
          <span className="tw-player__knob" style={{ left: `${pct}%` }} />
          {hoverAt !== null && duration > 0 && (
            <span className="tw-player__hover" style={{ left: `${(hoverAt / duration) * 100}%` }}>
              {formatDuration(hoverAt * 1000, { style: "clock" })}{chapterAt(hoverAt) ? ` · ${chapterAt(hoverAt)}` : ""}
            </span>
          )}
        </div>
        <div className="tw-player__row">
          <button type="button" className="tw-player__btn" aria-label={playing ? "Pause" : "Play"} onClick={toggle}><Icon name={playing ? "pause" : "play"} /></button>
          <button type="button" className="tw-player__btn" aria-label="Back 10 seconds" onClick={() => seek(time - 10)}><Icon name="skip-back" /></button>
          <button type="button" className="tw-player__btn" aria-label="Forward 10 seconds" onClick={() => seek(time + 10)}><Icon name="skip-forward" /></button>
          <span className="tw-player__vol">
            <button type="button" className="tw-player__btn" aria-label={muted ? "Unmute" : "Mute"} onClick={toggleMute}><Icon name={muted || volume === 0 ? "volume-off" : "volume"} /></button>
            <input type="range" min={0} max={1} step={0.05} value={muted ? 0 : volume} aria-label="Volume" className="tw-player__volrange"
              style={{ ["--pct" as string]: `${(muted ? 0 : volume) * 100}%` }} onChange={(e) => setVol(Number(e.target.value))} />
          </span>
          <span className="tw-player__time tw-num" aria-hidden="true">{formatDuration(time * 1000, { style: "clock" })} / {formatDuration((duration || 0) * 1000, { style: "clock" })}</span>
          <span className="tw-player__spacer" />
          <Menu align="end" trigger={(p) => <button {...p} type="button" className="tw-player__btn tw-player__rate" aria-label={`Speed ${rate}×`}>{rate}×</button>}
            items={RATES.map((r) => ({ label: r === 1 ? "Normal" : `${r}×`, onSelect: () => { const el = m(); if (el) el.playbackRate = r; setRate(r); setAnnounce(`Speed ${r}×`); } }))} />
          {tracks.length > 0 && (
            <button type="button" className="tw-player__btn" aria-label="Captions" aria-pressed={captions} onClick={() => setCaptions((c) => !c)}><Icon name="captions" /></button>
          )}
          {isVideo && "pictureInPictureEnabled" in document && (
            <button type="button" className="tw-player__btn" aria-label="Picture in picture" onClick={() => void pip()}><Icon name="pip" /></button>
          )}
          {isVideo && (
            <button type="button" className="tw-player__btn" aria-label={full ? "Exit full screen" : "Full screen"} onClick={() => void toggleFull()}><Icon name={full ? "minimize" : "maximize"} /></button>
          )}
        </div>
      </div>
      <span id={`${id}-sr`} className="tw-sr" aria-live="polite">{announce}</span>
    </div>
  );
}

/** A list of media with the player above it, for playlists, lessons or recordings. */
export function MediaPlaylist({ items, kind = "video" }: { items: { src: string; title: string; poster?: string; duration?: string; meta?: ReactNode }[]; kind?: "video" | "audio" }) {
  const [i, setI] = useState(0);
  const cur = items[i];
  return (
    <div className="tw-playlist">
      <MediaPlayer key={cur.src} src={cur.src} poster={cur.poster} title={cur.title} kind={kind} autoPlay={i > 0} onEnded={() => setI((n) => Math.min(items.length - 1, n + 1))} />
      <ol className="tw-playlist__list">
        {items.map((it, n) => (
          <li key={it.src}>
            <button type="button" aria-current={n === i ? "true" : undefined} onClick={() => setI(n)}>
              <span className="tw-playlist__n tw-num">{n === i ? <Icon name="play" size={12} /> : n + 1}</span>
              <span className="tw-playlist__title">{it.title}{it.meta && <span className="tw-sub">{it.meta}</span>}</span>
              {it.duration && <span className="tw-sub tw-num">{it.duration}</span>}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
