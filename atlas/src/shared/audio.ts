import manifestJson from "../data/generated/audio-manifest.json";
import { BASE } from "./urls";

export interface AudioCredit {
  file: string;
  source: "commons" | "tts";
  accent?: string;
  commonsFile?: string;
  descriptionurl?: string;
  license?: string;
  licenseUrl?: string;
  artist?: string;
  tts?: { engine: string; voice: string; rate: string };
}

const manifest = manifestJson as unknown as {
  version: number;
  counts: { terms: number; commons: number; tts: number };
  entries: Record<string, AudioCredit>;
};

export function audioForTerm(term: string): AudioCredit | undefined {
  return manifest.entries[term];
}

export function audioCoverage(): { terms: number; commons: number; tts: number } {
  return manifest.counts;
}

let current: HTMLAudioElement | null = null;

export function playTermAudio(term: string): void {
  const entry = audioForTerm(term);
  if (!entry) return;
  current?.pause();
  const base = BASE.endsWith("/") ? BASE : `${BASE}/`;
  const audio = new Audio(`${base}${entry.file}`);
  current = audio;
  void audio.play().catch(() => {
    /* autoplay policies or missing file; nothing to recover in-app */
  });
}

const SPEAKER_ICON =
  '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' +
  '<path fill="currentColor" d="M4 9.5v5h3.6L13 19V5L7.6 9.5H4z"/>' +
  '<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M16.2 9.2a4 4 0 0 1 0 5.6"/>' +
  '<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M18.6 6.8a7.4 7.4 0 0 1 0 10.4"/>' +
  "</svg>";

/** Speaker button that plays the bundled pronunciation for a headword. */
export function createAudioButton(term: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "audio-button";
  button.dataset.audioTerm = term;
  button.innerHTML = SPEAKER_ICON;
  button.setAttribute("aria-label", `Play pronunciation of ${term}`);
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    playTermAudio(term);
  });
  return button;
}
