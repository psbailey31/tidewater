import { MediaPlayer, MediaPlaylist } from "../../lib";

// #region MediaPlayer
export function MediaPlayerExample() {
  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 640 }}>
      <MediaPlayer src="/media/tide.mp4" title="Onboarding walkthrough"
        tracks={[{ src: "/media/tide.en.vtt", label: "English", srclang: "en" }]}
        chapters={[{ time: 0, title: "Intro" }, { time: 9.5, title: "Captions" }, { time: 15.5, title: "Chapters" }]} />
      <MediaPlayer kind="audio" src="/media/tide.mp3" title="Weekly ops call"
        chapters={[{ time: 0, title: "Incidents" }, { time: 12, title: "Releases" }]} />
    </div>
  );
}
// #endregion

// #region MediaPlaylist
export function MediaPlaylistExample() {
  return (
    <div style={{ maxWidth: 640 }}>
      <MediaPlaylist items={[
        { src: "/media/tide.mp4", title: "1. Connect a source", duration: "0:24", meta: "Workflows" },
        { src: "/media/tide.mp4?b", title: "2. Map the fields", duration: "0:24", meta: "Workflows" },
        { src: "/media/tide.mp4?c", title: "3. Schedule a run", duration: "0:24", meta: "Scheduling" },
      ]} />
    </div>
  );
}
// #endregion
