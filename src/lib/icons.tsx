import type { ReactElement, SVGProps } from "react";

/* Tidewater icons.
   Drawn on a 16px grid with a 1.5px stroke, round caps and joins, and 1.5px corner radii
   so they match the controls they sit in. The stroke stays 1.5px at any size.
   Meanings are literal: approvals are a tray, the assistant is a speech bubble, settings are sliders. */

const P = {
  /* Actions */
  check: <path d="M3.5 8.5l3 3 6-7" />,
  x: <path d="M4 4l8 8M12 4l-8 8" />,
  plus: <path d="M8 3v10M3 8h10" />,
  minus: <path d="M3 8h10" />,
  search: <><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5l3 3" /></>,
  refresh: <><path d="M13 8a5 5 0 1 1-1.46-3.54" /><path d="M13 2.75V5.5h-2.75" /></>,
  edit: <path d="M10.25 3.25l2.5 2.5-7 7H3.25v-2.5z" />,
  trash: <path d="M2.75 4.5h10.5M6.25 4.5V3h3.5v1.5M4.25 4.5l.6 8.5h6.3l.6-8.5" />,
  copy: <><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" /><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" /></>,
  link: <path d="M7 9a2.5 2.5 0 0 0 3.54 0l2-2A2.5 2.5 0 0 0 9 3.46l-.75.75M9 7a2.5 2.5 0 0 0-3.54 0l-2 2A2.5 2.5 0 0 0 7 12.54l.75-.75" />,
  external: <path d="M9 2.75h4.25V7M13.25 2.75L7.5 8.5M11 9.75v3.5H2.75V5h3.5" />,
  upload: <path d="M8 10V2.75M5 5.5l3-3 3 3M2.75 10.5v2.75h10.5V10.5" />,
  download: <path d="M8 2.75V10M5 7.25l3 3 3-3M2.75 10.5v2.75h10.5V10.5" />,
  filter: <path d="M2.5 4h11M4.5 8h7M6.5 12h3" />,
  more: <><circle cx="3.5" cy="8" r=".9" fill="currentColor" /><circle cx="8" cy="8" r=".9" fill="currentColor" /><circle cx="12.5" cy="8" r=".9" fill="currentColor" /></>,
  grip: <><circle cx="6" cy="4" r=".8" fill="currentColor" /><circle cx="10" cy="4" r=".8" fill="currentColor" /><circle cx="6" cy="8" r=".8" fill="currentColor" /><circle cx="10" cy="8" r=".8" fill="currentColor" /><circle cx="6" cy="12" r=".8" fill="currentColor" /><circle cx="10" cy="12" r=".8" fill="currentColor" /></>,

  /* Direction */
  "chevron-down": <path d="M4 6l4 4 4-4" />,
  "chevron-up": <path d="M4 10l4-4 4 4" />,
  "chevron-left": <path d="M10 4L6 8l4 4" />,
  "chevron-right": <path d="M6 4l4 4-4 4" />,
  "chevrons-up-down": <path d="M5 6l3-3 3 3M5 10l3 3 3-3" />,
  "arrow-up": <path d="M8 13V3M4 7l4-4 4 4" />,
  "arrow-down": <path d="M8 3v10M4 9l4 4 4-4" />,
  "arrow-right": <path d="M3 8h10M9 4l4 4-4 4" />,
  "arrow-left": <path d="M13 8H3M7 4L3 8l4 4" />,

  /* Playback and runs */
  play: <path d="M5 3.25v9.5L12.5 8z" />,
  pause: <path d="M5.5 3.5v9M10.5 3.5v9" />,
  stop: <rect x="4" y="4" width="8" height="8" rx="1.5" />,
  retry: <><path d="M3 8a5 5 0 0 0 8.54 3.54" /><path d="M13 8a5 5 0 0 0-8.54-3.54" /><path d="M4.5 2v2.5H7M11.5 14v-2.5H9" /></>,
  clock: <><circle cx="8" cy="8" r="6.25" /><path d="M8 4.75V8l2.25 1.5" /></>,
  history: <><path d="M2.75 8a5.25 5.25 0 1 0 1.54-3.71" /><path d="M2.75 2.75V5.5H5.5M8 5.25V8l2 1.25" /></>,
  calendar: <><rect x="2.75" y="3.5" width="10.5" height="10" rx="1.5" /><path d="M2.75 6.75h10.5M5.5 2v3M10.5 2v3" /></>,

  /* Objects */
  overview: <><rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1.25" /><rect x="9" y="2.5" width="4.5" height="4.5" rx="1.25" /><rect x="2.5" y="9" width="4.5" height="4.5" rx="1.25" /><rect x="9" y="9" width="4.5" height="4.5" rx="1.25" /></>,
  workflow: <><rect x="2" y="2.5" width="4.5" height="3.5" rx="1" /><rect x="9.5" y="10" width="4.5" height="3.5" rx="1" /><path d="M6.5 4.25h2a1.5 1.5 0 0 1 1.5 1.5V10" /></>,
  approvals: <><path d="M2.5 9.5h3.25l1 1.5h2.5l1-1.5h3.25" /><path d="M2.5 9.5l1.4-5.5h8.2l1.4 5.5v3.75h-11z" /></>,
  queue: <path d="M2.5 5.5L8 3l5.5 2.5L8 8zM2.5 8.5L8 11l5.5-2.5M2.5 11.25L8 13.75l5.5-2.5" />,
  folder: <path d="M2.5 4.5A1.5 1.5 0 0 1 4 3h2.5l1.5 1.5h4A1.5 1.5 0 0 1 13.5 6v5.5A1.5 1.5 0 0 1 12 13H4a1.5 1.5 0 0 1-1.5-1.5z" />,
  file: <path d="M4 2.5h5l3 3v8H4zM9 2.5v3h3" />,
  integrations: <path d="M6 2.5v3M10 2.5v3M4.5 5.5h7v2a3.5 3.5 0 0 1-7 0zM8 11v2.5" />,
  assistant: <path d="M3 3.25h10A1.25 1.25 0 0 1 14.25 4.5v6A1.25 1.25 0 0 1 13 11.75H7.5L4.5 14v-2.25H3A1.25 1.25 0 0 1 1.75 10.5v-6A1.25 1.25 0 0 1 3 3.25zM5 7.5h6" />,
  settings: <><path d="M2.5 5h6M12 5h1.5M2.5 11h1.5M7.5 11h6" /><circle cx="10.25" cy="5" r="1.75" /><circle cx="5.75" cy="11" r="1.75" /></>,
  user: <><circle cx="8" cy="5.5" r="2.5" /><path d="M3 13.5c.8-2.4 2.7-3.5 5-3.5s4.2 1.1 5 3.5" /></>,
  users: <><circle cx="6" cy="5.5" r="2.25" /><path d="M1.75 13c.7-2.1 2.3-3 4.25-3s3.55.9 4.25 3M10.5 3.6a2.25 2.25 0 0 1 0 4.3M12 10.3c1 .4 1.8 1.3 2.25 2.7" /></>,
  bell: <path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3zM6.5 14h3" />,
  eye: <><path d="M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8z" /><circle cx="8" cy="8" r="2" /></>,
  sidebar: <><rect x="2" y="3" width="12" height="10" rx="1.5" /><path d="M6 3v10" /></>,
  logout: <path d="M6 13.25H3.25V2.75H6M10 5l3 3-3 3M13 8H6.5" />,
  sun: <><circle cx="8" cy="8" r="2.75" /><path d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1 1M11.4 11.4l1 1M3.6 12.4l1-1M11.4 4.6l1-1" /></>,
  moon: <path d="M13 9.5A5.5 5.5 0 1 1 6.5 3a4.5 4.5 0 0 0 6.5 6.5z" />,

  /* Media */
  volume: <><path d="M2.75 6h2.5L8.5 3.25v9.5L5.25 10h-2.5z" /><path d="M10.75 5.75a3 3 0 0 1 0 4.5M12.5 4a5.5 5.5 0 0 1 0 8" /></>,
  "volume-off": <><path d="M2.75 6h2.5L8.5 3.25v9.5L5.25 10h-2.5z" /><path d="M11 6l3 4M14 6l-3 4" /></>,
  maximize: <path d="M2.75 6V2.75H6M10 2.75h3.25V6M13.25 10v3.25H10M6 13.25H2.75V10" />,
  minimize: <path d="M6 2.75V6H2.75M13.25 6H10V2.75M10 13.25V10h3.25M2.75 10H6v3.25" />,
  captions: <><rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.5" /><path d="M7 6.6a1.8 1.8 0 1 0 0 2.8M11.5 6.6a1.8 1.8 0 1 0 0 2.8" /></>,
  pip: <><rect x="1.75" y="3" width="12.5" height="10" rx="1.5" /><rect x="8" y="8" width="4.5" height="3.25" rx=".75" /></>,
  "skip-back": <><path d="M3 8a5 5 0 1 0 1.46-3.54" /><path d="M3 2.75V5.5h2.75" /><path d="M7 6.5v3.5M9 6.5h1.5v3.5" /></>,
  "skip-forward": <><path d="M13 8a5 5 0 1 1-1.46-3.54" /><path d="M13 2.75V5.5h-2.75" /><path d="M6 6.5v3.5M8 6.5h1.5v3.5" /></>,
  speed: <><path d="M2.5 11a5.5 5.5 0 1 1 11 0" /><path d="M8 11l2.5-3.5" /></>,
  /* Maps */
  pin: <><path d="M8 14.25s4.75-4.2 4.75-7.75a4.75 4.75 0 0 0-9.5 0C3.25 10.05 8 14.25 8 14.25z" /><circle cx="8" cy="6.5" r="1.75" /></>,
  route: <><circle cx="3.75" cy="12.25" r="1.5" /><circle cx="12.25" cy="3.75" r="1.5" /><path d="M5.25 12.25h4.5a2.25 2.25 0 0 0 0-4.5h-3.5a2.25 2.25 0 0 1 0-4.5h4.5" /></>,
  globe: <><circle cx="8" cy="8" r="6.25" /><path d="M1.75 8h12.5M8 1.75c1.9 2 2.75 4 2.75 6.25S9.9 12.25 8 14.25C6.1 12.25 5.25 10.25 5.25 8S6.1 3.75 8 1.75z" /></>,
  "zoom-in": <><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5l3 3M5 7h4M7 5v4" /></>,
  "zoom-out": <><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5l3 3M5 7h4" /></>,
  menu: <path d="M2.5 4h11M2.5 8h11M2.5 12h11" />,
  inbox: <><path d="M2.5 9.5h3.25l1 1.5h2.5l1-1.5h3.25" /><path d="M2.5 9.5l1.4-5.5h8.2l1.4 5.5v3.75h-11z" /></>,

  /* Tones. Each shape differs so tone reads without colour. */
  info: <><circle cx="8" cy="8" r="6.25" /><path d="M8 7.3v3.9M8 4.9v.1" /></>,
  success: <><circle cx="8" cy="8" r="6.25" /><path d="M5.5 8.2l1.8 1.8 3.2-3.6" /></>,
  warning: <><path d="M8 2.2l6.2 11H1.8z" /><path d="M8 6.5v3M8 11.3v.1" /></>,
  error: <><path d="M5.4 1.75h5.2l3.65 3.65v5.2l-3.65 3.65H5.4L1.75 10.6V5.4z" /><path d="M8 4.9v3.6M8 10.9v.1" /></>,
} satisfies Record<string, ReactElement>;

export type IconName = keyof typeof P;
export const iconNames = Object.keys(P) as IconName[];

export type IconProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
  /** Give a label when the icon is the only content of a control; otherwise it is hidden from screen readers. */
  label?: string;
};

export function Icon({ name, size = 16, label, className, ...p }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor"
      strokeWidth={1.5 * (16 / size) > 2 ? 2 : (1.5 * 16) / size} strokeLinecap="round" strokeLinejoin="round"
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      className={className ? `tw-icon ${className}` : "tw-icon"} {...p}>
      {P[name]}
    </svg>
  );
}
