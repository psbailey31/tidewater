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
  map: <path d="M2 4l4-1.5 4 1.5 4-1.5v9.5l-4 1.5-4-1.5-4 1.5zM6 2.5v9.5M10 4v9.5" />,
  compass: <><circle cx="8" cy="8" r="6.25" /><path d="M10.5 5.5L9 9 5.5 10.5 7 7z" /></>,
  home: <path d="M2.5 7.25L8 2.75l5.5 4.5v6H9.75V9.75h-3.5v3.5H2.5z" />,
  building: <><path d="M3 13.5V3.25a.75.75 0 0 1 .75-.75h5.5a.75.75 0 0 1 .75.75V13.5M10 6.5h2.25a.75.75 0 0 1 .75.75v6.25M2 13.5h12" /><path d="M5.5 5h1.5M5.5 7.75h1.5M5.5 10.5h1.5" /></>,

  /* More directions */
  "chevrons-left": <path d="M8 4L4 8l4 4M12.5 4l-4 4 4 4" />,
  "chevrons-right": <path d="M8 4l4 4-4 4M3.5 4l4 4-4 4" />,
  "arrow-up-right": <path d="M4.5 11.5l7-7M5.75 4.5h5.75v5.75" />,
  undo: <path d="M5.5 3L2.75 5.75 5.5 8.5M2.75 5.75h6.5a3.75 3.75 0 0 1 0 7.5H6" />,
  redo: <path d="M10.5 3l2.75 2.75L10.5 8.5M13.25 5.75h-6.5a3.75 3.75 0 0 0 0 7.5H10" />,
  sort: <path d="M4.75 2.75v10.5M2.5 11l2.25 2.25L7 11M11.25 13.25V2.75M9 5l2.25-2.25L13.5 5" />,

  /* Content and actions */
  send: <path d="M14 2L7 9M14 2l-4.25 12L7 9 2 6.25z" />,
  share: <><circle cx="11.75" cy="3.75" r="1.75" /><circle cx="4.25" cy="8" r="1.75" /><circle cx="11.75" cy="12.25" r="1.75" /><path d="M5.8 7.1l4.4-2.5M5.8 8.9l4.4 2.5" /></>,
  star: <path d="M8 2.25l1.75 3.6 3.95.55-2.85 2.75.7 3.9L8 11.2l-3.55 1.85.7-3.9L2.3 6.4l3.95-.55z" />,
  heart: <path d="M8 13.25S2.25 9.9 2.25 5.9A3.15 3.15 0 0 1 8 4.2a3.15 3.15 0 0 1 5.75 1.7c0 4-5.75 7.35-5.75 7.35z" />,
  bookmark: <path d="M4 2.75h8v10.5l-4-2.75-4 2.75z" />,
  flag: <path d="M3.5 14V2.75M3.5 3h8.25l-1.75 3 1.75 3H3.5" />,
  tag: <><path d="M2.5 2.5h5l6 6-5 5-6-6z" /><circle cx="5.25" cy="5.25" r=".75" fill="currentColor" /></>,
  paperclip: <path d="M13 7.5l-5.3 5.3a3 3 0 0 1-4.25-4.25l5.6-5.6a2 2 0 0 1 2.85 2.85L6.3 11.4a1 1 0 0 1-1.4-1.4l4.95-4.95" />,
  clipboard: <><rect x="3.25" y="3" width="9.5" height="11" rx="1.5" /><rect x="5.75" y="1.75" width="4.5" height="2.5" rx=".75" /></>,
  task: <><rect x="2.25" y="2.25" width="11.5" height="11.5" rx="1.75" /><path d="M5.25 8.25l1.75 1.75 3.75-4" /></>,
  list: <><path d="M6 4h7.5M6 8h7.5M6 12h7.5" /><circle cx="2.9" cy="4" r=".7" fill="currentColor" /><circle cx="2.9" cy="8" r=".7" fill="currentColor" /><circle cx="2.9" cy="12" r=".7" fill="currentColor" /></>,
  columns: <><rect x="2" y="2.5" width="12" height="11" rx="1.5" /><path d="M6 2.5v11M10 2.5v11" /></>,
  table: <><rect x="2" y="2.5" width="12" height="11" rx="1.5" /><path d="M2 6.25h12M2 9.75h12M6.5 6.25v7.25" /></>,
  hash: <path d="M3 6h10.5M2.5 10H13M6.5 2.5l-1.5 11M11 2.5l-1.5 11" />,
  archive: <><rect x="2" y="2.75" width="12" height="3" rx="1" /><path d="M3 5.75v6.75a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V5.75M6.5 8.5h3" /></>,
  print: <><path d="M4.5 5.75V2.5h7v3.25" /><rect x="2" y="5.75" width="12" height="5.75" rx="1.25" /><path d="M4.5 9.5h7v4h-7z" /></>,
  image: <><rect x="2" y="2.75" width="12" height="10.5" rx="1.5" /><circle cx="5.75" cy="6.25" r="1.25" /><path d="M2.5 12l3.75-3.75 2.5 2.5 1.75-1.75 3.25 3.25" /></>,
  camera: <><path d="M2 5.25A1.25 1.25 0 0 1 3.25 4h1.9l1.1-1.5h3.5l1.1 1.5h1.9A1.25 1.25 0 0 1 14 5.25v6.5A1.25 1.25 0 0 1 12.75 13h-9.5A1.25 1.25 0 0 1 2 11.75z" /><circle cx="8" cy="8.25" r="2.5" /></>,
  video: <><rect x="1.75" y="4" width="9" height="8" rx="1.5" /><path d="M10.75 7l3.5-2v6l-3.5-2" /></>,
  mic: <><rect x="5.75" y="1.75" width="4.5" height="7.75" rx="2.25" /><path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.25" /></>,
  "mic-off": <><path d="M10.25 6.5V4a2.25 2.25 0 0 0-4.4-.65M5.75 6.5v.75a2.25 2.25 0 0 0 3.6 1.8M3.5 7.5a4.5 4.5 0 0 0 7.2 3.6M12.5 7.5a4.5 4.5 0 0 1-.3 1.6M8 12v2.25" /><path d="M2.5 2.5l11 11" /></>,
  "eye-off": <><path d="M6.6 3.9A6.4 6.4 0 0 1 8 3.75C12 3.75 14.25 8 14.25 8a11 11 0 0 1-1.6 2.2M4.1 4.95C2.6 6.1 1.75 8 1.75 8S4 12.25 8 12.25a6 6 0 0 0 2.9-.75" /><path d="M2.5 2.5l11 11M6.6 6.6a2 2 0 0 0 2.8 2.8" /></>,

  /* People and communication */
  mail: <><rect x="2" y="3.5" width="12" height="9" rx="1.5" /><path d="M2.5 4.5L8 8.75l5.5-4.25" /></>,
  phone: <path d="M5.6 2.5H3.75A1.25 1.25 0 0 0 2.5 3.8c.3 5.4 4.3 9.4 9.7 9.7a1.25 1.25 0 0 0 1.3-1.25V10.4l-2.6-1-1.4 1.4a7 7 0 0 1-3-3l1.4-1.4z" />,
  message: <path d="M8 2.5c3.3 0 5.75 2.2 5.75 5s-2.45 5-5.75 5a6.6 6.6 0 0 1-2-.3L2.75 13.5l.9-2.6A4.7 4.7 0 0 1 2.25 7.5c0-2.8 2.45-5 5.75-5z" />,
  briefcase: <><rect x="2" y="5" width="12" height="8.25" rx="1.5" /><path d="M5.75 5V3.75a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1V5M2 8.75h12" /></>,
  award: <><circle cx="8" cy="6" r="3.75" /><path d="M5.75 9l-1 5.25L8 12.75l3.25 1.5-1-5.25" /></>,

  /* Security */
  lock: <><rect x="3" y="7" width="10" height="6.75" rx="1.5" /><path d="M5.25 7V5a2.75 2.75 0 0 1 5.5 0v2" /></>,
  unlock: <><rect x="3" y="7" width="10" height="6.75" rx="1.5" /><path d="M5.25 7V5a2.75 2.75 0 0 1 5.3-1" /></>,
  key: <><circle cx="5" cy="11" r="2.75" /><path d="M7 9l6-6M10.5 5.5l1.75 1.75M12 4l1.5 1.5" /></>,
  shield: <path d="M8 1.75l5.25 2v4c0 3.2-2.2 5.5-5.25 6.5-3.05-1-5.25-3.3-5.25-6.5v-4z" />,
  "shield-check": <><path d="M8 1.75l5.25 2v4c0 3.2-2.2 5.5-5.25 6.5-3.05-1-5.25-3.3-5.25-6.5v-4z" /><path d="M5.75 8l1.5 1.5 3.25-3.25" /></>,

  /* Systems and data */
  database: <><ellipse cx="8" cy="3.75" rx="5" ry="1.75" /><path d="M3 3.75v8.5c0 .97 2.24 1.75 5 1.75s5-.78 5-1.75v-8.5M3 8c0 .97 2.24 1.75 5 1.75S13 8.97 13 8" /></>,
  server: <><rect x="2.25" y="2.5" width="11.5" height="4.5" rx="1.25" /><rect x="2.25" y="9" width="11.5" height="4.5" rx="1.25" /><path d="M5 4.75h.01M5 11.25h.01" /></>,
  cloud: <path d="M4.5 12.5a3 3 0 0 1-.4-5.97 4 4 0 0 1 7.7-.9 3.5 3.5 0 0 1-.3 6.87z" />,
  code: <path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5M9 3l-2 10" />,
  terminal: <><rect x="1.75" y="2.75" width="12.5" height="10.5" rx="1.5" /><path d="M4.5 6.25L6.75 8 4.5 9.75M8.5 10h3" /></>,
  "git-branch": <><circle cx="4.5" cy="3.5" r="1.5" /><circle cx="4.5" cy="12.5" r="1.5" /><circle cx="11.5" cy="5" r="1.5" /><path d="M4.5 5v6M11.5 6.5c0 2.5-2 3.25-4.5 3.75-1.2.25-2 .8-2.5 1.25" /></>,
  bug: <><rect x="4.75" y="4.75" width="6.5" height="8.5" rx="3.25" /><path d="M6 4.75a2 2 0 0 1 4 0M8 7.5v5.75M4.75 8H2.5M13.5 8h-2.25M4.9 11H3M13 11h-1.9M4.9 5.75L3.25 4.5M11.1 5.75l1.65-1.25" /></>,
  cpu: <><rect x="4" y="4" width="8" height="8" rx="1.25" /><rect x="6.25" y="6.25" width="3.5" height="3.5" rx=".5" /><path d="M6 2v2M10 2v2M6 12v2M10 12v2M2 6h2M2 10h2M12 6h2M12 10h2" /></>,
  monitor: <><rect x="1.75" y="2.5" width="12.5" height="8.5" rx="1.25" /><path d="M5.5 13.75h5M8 11v2.75" /></>,
  smartphone: <><rect x="4.25" y="1.75" width="7.5" height="12.5" rx="1.5" /><path d="M7.25 12h1.5" /></>,
  wifi: <path d="M1.75 6.25a9 9 0 0 1 12.5 0M3.9 8.6a6 6 0 0 1 8.2 0M6.1 10.9a3 3 0 0 1 3.8 0M8 13.25h.01" />,
  power: <path d="M8 1.75v5.5M4.5 4a5.25 5.25 0 1 0 7 0" />,
  zap: <path d="M9 1.75L3.25 9H8l-1 5.25L12.75 7H8z" />,
  activity: <path d="M1.75 8h2.75l1.75-4.5 3.5 9 1.75-4.5h2.75" />,
  "chart-bar": <path d="M2.5 13.5h11M4.25 13.5v-5M8 13.5v-10M11.75 13.5v-7" />,
  "chart-line": <path d="M2.5 2.5v11h11M4.75 10l2.5-3 2 2 3.5-4.5" />,
  "chart-pie": <><path d="M8 2.25A5.75 5.75 0 1 0 13.75 8H8z" /><path d="M10 1.75A4.25 4.25 0 0 1 14.25 6H10z" /></>,
  "trending-up": <path d="M1.75 11.5L6 7.25 8.75 10l5.5-5.5M10 4.5h4.25v4.25" />,
  "trending-down": <path d="M1.75 4.5L6 8.75 8.75 6l5.5 5.5M10 11.5h4.25V7.25" />,
  target: <><circle cx="8" cy="8" r="6.25" /><circle cx="8" cy="8" r="3.25" /><circle cx="8" cy="8" r=".6" fill="currentColor" /></>,
  hourglass: <path d="M4 2h8M4 14h8M4.75 2v1.75L8 8l3.25-4.25V2M4.75 14v-1.75L8 8l3.25 4.25V14" />,

  /* Money and shipping */
  "credit-card": <><rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.5" /><path d="M1.75 6.5h12.5M4.25 10h2.5" /></>,
  wallet: <><path d="M12.5 5V3.75a1 1 0 0 0-1-1H3.25A1.25 1.25 0 0 0 2 4v8a1.25 1.25 0 0 0 1.25 1.25h9.5A1.25 1.25 0 0 0 14 12V6.25A1.25 1.25 0 0 0 12.75 5H3.25A1.25 1.25 0 0 1 2 3.75" /><circle cx="10.75" cy="9" r=".6" fill="currentColor" /></>,
  euro: <path d="M12 4.2a4.5 4.5 0 1 0 0 7.6M2.75 6.75h6.5M2.75 9.25h6.5" />,
  receipt: <path d="M3.5 1.75h9v12.5l-1.5-1-1.5 1-1.5-1-1.5 1-1.5-1-1.5 1zM5.75 5h4.5M5.75 7.75h4.5M5.75 10.5H8" />,
  cart: <><path d="M1.75 2.5h2l1.6 7.5h7l1.4-5.5H4.4" /><circle cx="6.25" cy="12.75" r="1" /><circle cx="11.5" cy="12.75" r="1" /></>,
  package: <><path d="M8 1.75l5.75 3v6.5L8 14.25l-5.75-3v-6.5z" /><path d="M2.25 4.75L8 7.75l5.75-3M8 7.75v6.5M5.1 3.25l5.75 3" /></>,
  truck: <><path d="M1.75 3.5h7.5v7h-7.5zM9.25 6h2.75l2.25 2.5v2h-5" /><circle cx="4.5" cy="11.75" r="1.25" /><circle cx="11.5" cy="11.75" r="1.25" /></>,

  /* Status and misc */
  help: <><circle cx="8" cy="8" r="6.25" /><path d="M6.25 6.25a1.75 1.75 0 1 1 2.5 1.6c-.5.25-.75.6-.75 1.15v.25M8 11.25v.1" /></>,
  "plus-circle": <><circle cx="8" cy="8" r="6.25" /><path d="M8 5v6M5 8h6" /></>,
  ban: <><circle cx="8" cy="8" r="6.25" /><path d="M3.6 3.6l8.8 8.8" /></>,
  lightbulb: <path d="M6 12.25h4M6.5 14.25h3M5.75 10.5c0-1.2-2.25-2.3-2.25-4.75a4.5 4.5 0 0 1 9 0c0 2.45-2.25 3.55-2.25 4.75z" />,
  thermometer: <><path d="M9.75 9.1V3.5a1.75 1.75 0 0 0-3.5 0v5.6a3 3 0 1 0 3.5 0z" /><path d="M8 6v5" /></>,
  droplet: <path d="M8 1.75s4.5 4.75 4.5 7.75a4.5 4.5 0 0 1-9 0C3.5 6.5 8 1.75 8 1.75z" />,

  /* Tones. Each shape differs so tone reads without colour. */
  info: <><circle cx="8" cy="8" r="6.25" /><path d="M8 7.3v3.9M8 4.9v.1" /></>,
  success: <><circle cx="8" cy="8" r="6.25" /><path d="M5.5 8.2l1.8 1.8 3.2-3.6" /></>,
  warning: <><path d="M8 2.2l6.2 11H1.8z" /><path d="M8 6.5v3M8 11.3v.1" /></>,
  error: <><path d="M5.4 1.75h5.2l3.65 3.65v5.2l-3.65 3.65H5.4L1.75 10.6V5.4z" /><path d="M8 4.9v3.6M8 10.9v.1" /></>,
} satisfies Record<string, ReactElement>;

export type IconName = keyof typeof P;
export const iconNames = Object.keys(P) as IconName[];

/** How an icon moves when it, or the button or link it sits in, is hovered or focused. */
export type IconAnimation = "spin" | "ring" | "pop" | "beat" | "wiggle" | "fly" | "nudge-right" | "nudge-left" | "nudge-up" | "nudge-down";

/* The motion each icon gets with animate={true}: one that fits what it means. Everything else pops. */
const MOTION: Partial<Record<IconName, IconAnimation>> = {
  refresh: "spin", retry: "spin", history: "spin", globe: "spin", settings: "wiggle", compass: "wiggle",
  bell: "ring", heart: "beat", zap: "beat", activity: "beat", send: "fly", share: "wiggle",
  trash: "wiggle", search: "wiggle", edit: "wiggle", key: "wiggle", bug: "wiggle", phone: "ring", mail: "wiggle", lock: "wiggle", unlock: "wiggle",
  "arrow-right": "nudge-right", "chevron-right": "nudge-right", "chevrons-right": "nudge-right", external: "nudge-right", "arrow-up-right": "nudge-right", logout: "nudge-right", redo: "nudge-right", truck: "nudge-right",
  "arrow-left": "nudge-left", "chevron-left": "nudge-left", "chevrons-left": "nudge-left", undo: "nudge-left",
  "arrow-up": "nudge-up", "chevron-up": "nudge-up", upload: "nudge-up", "trending-up": "nudge-up",
  "arrow-down": "nudge-down", "chevron-down": "nudge-down", download: "nudge-down", "trending-down": "nudge-down", inbox: "nudge-down", archive: "nudge-down",
};

/** Colour names that follow the theme. Any CSS colour also works. */
export type IconColor = "accent" | "ok" | "warn" | "bad" | "info" | "muted" | "text" | (string & {});
const TONE_VAR: Record<string, string> = {
  accent: "var(--accent)", ok: "var(--ok)", warn: "var(--warn)", bad: "var(--bad)", info: "var(--info)", muted: "var(--muted)", text: "var(--text)",
};

export type IconProps = Omit<SVGProps<SVGSVGElement>, "name" | "color"> & {
  name: IconName;
  size?: number;
  /** Give a label when the icon is the only content of a control; otherwise it is hidden from screen readers. */
  label?: string;
  /** accent, ok, warn, bad, info, muted, text (these follow the theme), or any CSS colour. Defaults to the text colour around it. */
  color?: IconColor;
  /** Fills the shape in the icon's colour, e.g. a selected star. A colour string fills in that colour instead. */
  filled?: boolean | string;
  /**
   * Moves when the icon, or the button, link or menu item it sits in, is hovered or focused.
   * true picks a motion that suits the icon (refresh spins, bell rings, arrows nudge); or name one.
   * Turned off when the system asks for reduced motion.
   */
  animate?: boolean | IconAnimation;
  /** Repeats the animation all the time instead of on hover, e.g. a spinning refresh while loading. */
  loop?: boolean;
};

export function Icon({ name, size = 16, label, className, color, filled, animate, loop, style, ...p }: IconProps) {
  const motion = animate === true || (loop && !animate) ? MOTION[name] ?? "pop" : animate || undefined;
  const cls = ["tw-icon", motion && "tw-icon--anim", motion && loop && "tw-icon--loop", className].filter(Boolean).join(" ");
  const c = color ? TONE_VAR[color] ?? color : undefined;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" stroke="currentColor"
      fill={filled ? (typeof filled === "string" ? TONE_VAR[filled] ?? filled : "currentColor") : "none"}
      strokeWidth={1.5 * (16 / size) > 2 ? 2 : (1.5 * 16) / size} strokeLinecap="round" strokeLinejoin="round"
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      data-anim={motion} className={cls} style={c ? { color: c, ...style } : style} {...p}>
      {P[name]}
    </svg>
  );
}
